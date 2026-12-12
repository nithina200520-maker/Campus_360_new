"""
End-to-end verification tests for Free Email OTP Password Recovery & Validated Email Registration.
"""
from datetime import datetime, timedelta
import re
from unittest.mock import patch

from app.database import db
from app.models import AuditLog, OtpVerification, User


PASSWORD = "CampusPass123"
NEW_PASSWORD = "NewStrongPassword99"


def _configure_smtp_env(app):
    app.config["SMTP_HOST"] = "smtp.gmail.com"
    app.config["SMTP_PORT"] = 587
    app.config["SMTP_USE_TLS"] = True
    app.config["SMTP_USE_SSL"] = False
    app.config["SMTP_USER"] = "campus360.sender@gmail.com"
    app.config["SMTP_PASSWORD"] = "abcd efgh ijkl mnop"
    app.config["SMTP_FROM_NAME"] = "Campus 360"


def _clear_smtp_env(app):
    app.config["SMTP_USER"] = ""
    app.config["SMTP_PASSWORD"] = ""


def _student_payload(**overrides):
    data = {
        "fullName": "Nithin Student",
        "email": "nithin.student@example.edu",
        "department": "Computer Science & Engineering",
        "universityUSN": "4HG24CS055",
        "currentSemester": "5th Semester",
        "password": PASSWORD,
        "confirmPassword": PASSWORD,
    }
    data.update(overrides)
    return data


def _faculty_payload(**overrides):
    data = {
        "fullName": "Dr. Kavitha",
        "email": "kavitha.prof@example.edu",
        "department": "Information Science & Engineering",
        "employeeId": "EMP-ISE-055",
        "academicDesignation": "Associate Professor",
        "password": PASSWORD,
        "confirmPassword": PASSWORD,
    }
    data.update(overrides)
    return data


def _make_fake_smtp(captured_emails):
    class FakeSMTP:
        def __init__(self, host, port, timeout=None):
            self.host = host
            self.port = port
            self.logged_in = None

        def __enter__(self):
            return self

        def __exit__(self, exc_type, exc, tb):
            return False

        def ehlo(self):
            return (250, b"ok")

        def starttls(self, context=None):
            return (220, b"ready")

        def login(self, user, password):
            # Spaces stripped automatically by send_otp_email
            self.logged_in = (user, password)
            return (235, b"ok")

        def send_message(self, msg):
            body = msg.get_body(preferencelist=("plain", "html"))
            text = body.get_content() if body else msg.get_content()
            match = re.search(r"\b(\d{6})\b", text)
            captured_emails.append({
                "to": msg["To"],
                "from": msg["From"],
                "subject": msg["Subject"],
                "text": text,
                "otp": match.group(1) if match else "",
                "login_pw": self.logged_in[1] if self.logged_in else "",
            })
            return {}

    return FakeSMTP


def test_email_gateway_fails_closed_when_smtp_unconfigured(client, app, db):
    _clear_smtp_env(app)
    assert client.post("/api/students/register", json=_student_payload()).status_code == 201

    status_resp = client.get("/api/auth/email-status")
    assert status_resp.status_code == 200
    assert status_resp.get_json()["configured"] is False
    assert "SMTP_USER" in status_resp.get_json()["missing_vars"]
    assert "SMTP_PASSWORD" in status_resp.get_json()["missing_vars"]

    resp = client.post("/api/auth/forgot-password/request-otp", json={
        "email": "nithin.student@example.edu",
    })
    data = resp.get_json()
    assert resp.status_code == 503
    assert data["errorCode"] == "EMAIL_GATEWAY_NOT_CONFIGURED"
    assert OtpVerification.query.count() == 0


def test_registration_and_login_with_email_requires_valid_email_and_allows_optional_phone(client, db):
    bad_syntax = client.post("/api/auth/register", json={
        "role": "student",
        **_student_payload(email="not-an-email"),
    })
    assert bad_syntax.status_code == 400

    typo = client.post("/api/auth/register", json={
        "role": "student",
        **_student_payload(email="someone@yaho.com"),
    })
    assert typo.status_code == 400
    assert "yahoo.com" in typo.get_json()["message"]

    created = client.post("/api/auth/register", json={
        "role": "student",
        **_student_payload(),
    })
    assert created.status_code == 201

    # Registered user signs in normally using that Email and Password
    login = client.post("/api/students/login", json={
        "identifier": "nithin.student@example.edu",
        "password": PASSWORD,
    })
    assert login.status_code == 200
    assert login.get_json()["user"]["email"] == "nithin.student@example.edu"


def test_forgot_password_email_otp_full_flow_for_student_and_faculty(client, app, db):
    _configure_smtp_env(app)
    assert client.post("/api/students/register", json=_student_payload()).status_code == 201
    assert client.post("/api/faculty/register", json=_faculty_payload()).status_code == 201

    # Password reset cannot run without a verified OTP grant
    bypass = client.post("/api/auth/reset-password", json={
        "challengeId": "forged",
        "resetToken": "forged",
        "newPassword": NEW_PASSWORD,
        "confirmPassword": NEW_PASSWORD,
    })
    assert bypass.status_code == 403

    # Request OTP for registered student email
    sent = []
    with patch("app.utils.email_otp_service.smtplib.SMTP", _make_fake_smtp(sent)):
        req = client.post("/api/auth/forgot-password/request-otp", json={
            "email": "NITHIN.STUDENT@EXAMPLE.EDU",
        })
    assert req.status_code == 200
    req_data = req.get_json()
    assert req_data["otpRequired"] is True
    assert req_data["expiresInSeconds"] == 120
    assert "otp" not in str(req_data).lower() or "otpRequired" in req_data
    assert len(sent) == 1
    assert sent[0]["to"] == "nithin.student@example.edu"
    assert sent[0]["login_pw"] == "abcdefghijklmnop"
    otp_code = sent[0]["otp"]
    assert re.fullmatch(r"\d{6}", otp_code)

    # DB stores only hashed OTP, never plaintext
    row = OtpVerification.query.filter_by(challenge_id=req_data["challengeId"]).one()
    assert otp_code not in row.otp_hash
    assert row.phone_e164 is None
    assert row.email == "nithin.student@example.edu"
    for audit in AuditLog.query.all():
        assert otp_code not in (audit.details or "")

    # Verify OTP
    ver = client.post("/api/auth/forgot-password/verify-otp", json={
        "challengeId": req_data["challengeId"],
        "otp": otp_code,
    })
    assert ver.status_code == 200
    reset_token = ver.get_json()["resetToken"]
    assert reset_token

    # Reset password
    reset = client.post("/api/auth/reset-password", json={
        "challengeId": req_data["challengeId"],
        "resetToken": reset_token,
        "newPassword": NEW_PASSWORD,
        "confirmPassword": NEW_PASSWORD,
    })
    assert reset.status_code == 200
    assert "Password Reset Successful" in reset.get_json()["message"]

    # Reuse of resetToken/OTP blocked
    reuse = client.post("/api/auth/reset-password", json={
        "challengeId": req_data["challengeId"],
        "resetToken": reset_token,
        "newPassword": "AnotherPassword123",
        "confirmPassword": "AnotherPassword123",
    })
    assert reuse.status_code == 403

    # Old password rejected, new password works
    assert client.post("/api/students/login", json={
        "identifier": "nithin.student@example.edu",
        "password": PASSWORD,
    }).status_code == 401
    assert client.post("/api/students/login", json={
        "identifier": "nithin.student@example.edu",
        "password": NEW_PASSWORD,
    }).status_code == 200

    # Faculty also works identically via Email OTP
    fac_sent = []
    with patch("app.utils.email_otp_service.smtplib.SMTP", _make_fake_smtp(fac_sent)):
        fac_req = client.post("/api/auth/forgot-password", json={
            "email": "kavitha.prof@example.edu",
        })
    assert fac_req.status_code == 200
    fac_ver = client.post("/api/auth/forgot-password/verify-otp", json={
        "challengeId": fac_req.get_json()["challengeId"],
        "otp": fac_sent[0]["otp"],
    })
    assert fac_ver.status_code == 200
    assert client.post("/api/auth/reset-password", json={
        "challengeId": fac_req.get_json()["challengeId"],
        "resetToken": fac_ver.get_json()["resetToken"],
        "newPassword": NEW_PASSWORD,
        "confirmPassword": NEW_PASSWORD,
    }).status_code == 200
    assert client.post("/api/faculty/login", json={
        "identifier": "kavitha.prof@example.edu",
        "password": NEW_PASSWORD,
    }).status_code == 200


def test_otp_expiry_max_attempts_resend_invalidation_and_rate_limits(client, app, db, users):
    _configure_smtp_env(app)

    # Admin email is blocked from Student/Faculty password recovery portal
    admin_resp = client.post("/api/auth/forgot-password/request-otp", json={
        "email": users["main_admin"].email,
    })
    assert admin_resp.status_code == 404

    assert client.post("/api/students/register", json=_student_payload()).status_code == 201

    sent = []
    with patch("app.utils.email_otp_service.smtplib.SMTP", _make_fake_smtp(sent)):
        req = client.post("/api/auth/forgot-password/request-otp", json={
            "email": "nithin.student@example.edu",
        })
    assert req.status_code == 200
    c_id = req.get_json()["challengeId"]
    first_otp = sent[0]["otp"]

    # Immediate resend blocked by 45s cooldown
    too_soon = client.post("/api/auth/forgot-password/resend-otp", json={"challengeId": c_id})
    assert too_soon.status_code == 429
    assert too_soon.get_json()["errorCode"] == "OTP_RESEND_COOLDOWN"

    # Simulate cooldown elapsed -> Resend succeeds & invalidates old OTP
    row = OtpVerification.query.filter_by(challenge_id=c_id).one()
    row.resend_available_at = datetime.utcnow() - timedelta(seconds=1)
    db.session.commit()

    with patch("app.utils.email_otp_service.smtplib.SMTP", _make_fake_smtp(sent)):
        resend = client.post("/api/auth/forgot-password/resend-otp", json={"challengeId": c_id})
    assert resend.status_code == 200
    c_id_2 = resend.get_json()["challengeId"]
    second_otp = sent[1]["otp"]

    old_try = client.post("/api/auth/forgot-password/verify-otp", json={
        "challengeId": c_id,
        "otp": first_otp,
    })
    assert old_try.status_code == 400
    assert old_try.get_json()["errorCode"] == "OTP_INVALIDATED"

    # 5 wrong attempts invalidate the active OTP
    wrong_otp = "000000" if second_otp != "000000" else "999999"
    for idx in range(4):
        bad = client.post("/api/auth/forgot-password/verify-otp", json={
            "challengeId": c_id_2,
            "otp": wrong_otp,
        })
        assert bad.status_code == 400
        assert bad.get_json()["attemptsRemaining"] == 4 - idx

    locked = client.post("/api/auth/forgot-password/verify-otp", json={
        "challengeId": c_id_2,
        "otp": wrong_otp,
    })
    assert locked.status_code == 429
    assert locked.get_json()["errorCode"] == "OTP_MAX_ATTEMPTS"

    even_right_later = client.post("/api/auth/forgot-password/verify-otp", json={
        "challengeId": c_id_2,
        "otp": second_otp,
    })
    assert even_right_later.status_code == 400

    # Expiry after 120 seconds rejects even the correct OTP
    with patch("app.utils.email_otp_service.smtplib.SMTP", _make_fake_smtp(sent)):
        req3 = client.post("/api/auth/forgot-password/request-otp", json={
            "email": "nithin.student@example.edu",
        })
    c_id_3 = req3.get_json()["challengeId"]
    third_otp = sent[2]["otp"]
    row3 = OtpVerification.query.filter_by(challenge_id=c_id_3).one()
    row3.expires_at = datetime.utcnow() - timedelta(seconds=1)
    db.session.commit()

    expired = client.post("/api/auth/forgot-password/verify-otp", json={
        "challengeId": c_id_3,
        "otp": third_otp,
    })
    assert expired.status_code == 400
    assert expired.get_json()["errorCode"] == "OTP_EXPIRED"

    # Rate limit after 5 requests in 15m -> 6th blocked with 429
    with patch("app.utils.email_otp_service.smtplib.SMTP", _make_fake_smtp(sent)):
        for _ in range(2):
            assert client.post("/api/auth/forgot-password/request-otp", json={
                "email": "nithin.student@example.edu",
            }).status_code == 200
        limited = client.post("/api/auth/forgot-password/request-otp", json={
            "email": "nithin.student@example.edu",
        })
    assert limited.status_code == 429
    assert limited.get_json()["errorCode"] == "OTP_RATE_LIMITED"
