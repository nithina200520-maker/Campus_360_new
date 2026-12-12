"""
Registration & Cryptographic Email OTP Password Recovery Service for Smart Campus 360.

Implements:
- Direct Student & Faculty Registration with strict email syntax/typo validation,
  institutional ID & email uniqueness checks, optional phone number, and bcrypt hashing.
- Free Real Email OTP Password Recovery ('password_reset') via SMTP:
  - CSPRNG 6-digit OTP generation (secrets.randbelow)
  - Per-challenge 16-byte random salt + PBKDF2-HMAC-SHA256 bound to server secret
  - Constant-time hash verification (hmac.compare_digest)
  - Strict maximum 120-second validity enforced server-side
  - Maximum 5 incorrect attempts before immediate invalidation
  - Configurable 30-60 second resend cooldown (45s default) + IP/email rate limiting
  - Immediate invalidation of any prior active OTP on resend/re-issue
  - Single-use verified reset grant required before password update
  - Zero plaintext OTP exposure in API responses, DB rows, or logs
"""
from __future__ import annotations

from datetime import datetime, timedelta
import re
import secrets
from typing import Any

from flask import current_app
from sqlalchemy import func, or_
from sqlalchemy.exc import IntegrityError

from app.database import db
from app.models import AuditLog, OtpVerification, User, hash_otp_secret
from app.utils.email_otp_service import (
    EmailGatewayError,
    EmailNotConfiguredError,
    mask_email_address,
    send_otp_email,
    validate_email_address,
)


PURPOSE_PASSWORD_RESET = 'password_reset'

DEPARTMENT_CHOICES = (
    'Computer Science & Engineering',
    'Information Science & Engineering',
    'Electronics & Communication Engineering',
    'Electrical & Electronics Engineering',
    'Mechanical Engineering',
    'Civil Engineering',
    'Other',
)
SEMESTER_CHOICES = tuple(
    f'{number} Semester' for number in ('1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th')
)
DESIGNATION_CHOICES = (
    'Assistant Professor',
    'Associate Professor',
    'Professor',
    'Head of Department (HOD)',
    'Lecturer',
    'Senior Assistant Professor',
    'Visiting Faculty',
    'Other',
)


def _otp_expiry_seconds() -> int:
    val = int(current_app.config.get('OTP_EXPIRY_SECONDS', 120))
    return min(120, max(30, val))


def _resend_cooldown_seconds() -> int:
    val = int(current_app.config.get('OTP_RESEND_COOLDOWN_SECONDS', 45))
    return min(60, max(30, val))


def _max_attempts() -> int:
    val = int(current_app.config.get('OTP_MAX_ATTEMPTS', 5))
    return max(1, min(5, val))


def _app_secret() -> str:
    return str(
        current_app.config.get('SECRET_KEY')
        or current_app.config.get('AUTH_JWT_SECRET')
        or ''
    )


def validate_password_strength(password: str) -> tuple[bool, str]:
    """Enforces minimum 8 characters (<= 72 UTF-8 bytes), with letters and numbers."""
    if len(password.encode('utf-8')) > 72:
        return False, 'Password must be no more than 72 UTF-8 bytes.'
    if len(password) < 8:
        return False, 'Password must be at least 8 characters long.'
    if not re.search(r'[A-Za-z]', password):
        return False, 'Password must contain at least one alphabetical letter.'
    if not re.search(r'\d', password):
        return False, 'Password must contain at least one numeric digit.'
    return True, ''


def generate_secure_otp() -> str:
    """Cryptographically secure uniform random 6-digit OTP ('100000'..'999999')."""
    return f'{secrets.randbelow(900000) + 100000}'


def _result(status: int, **payload) -> tuple[dict[str, Any], int]:
    return payload, status


def _error(status: int, message: str, **extra) -> tuple[dict[str, Any], int]:
    body: dict[str, Any] = {'success': False, 'message': message}
    body.update(extra)
    return body, status


def _clean_optional_phone(raw_phone: Any) -> tuple[str | None, str]:
    text = str(raw_phone or '').strip()
    if not text:
        return None, ''
    if len(text) > 25:
        return None, 'Phone number must be 25 characters or fewer.'
    if not re.fullmatch(r'[\d+\-\s().]+', text):
        return None, 'Phone number may only contain digits, spaces, parentheses, +, or hyphens.'
    digits = re.sub(r'\D', '', text)
    if len(digits) < 7 or len(digits) > 15:
        return None, 'If providing a phone number, enter between 7 and 15 digits.'
    return text, ''


def _check_rate_limits(email: str, request_ip: str | None) -> tuple[bool, tuple[dict[str, Any], int] | None]:
    now = datetime.utcnow()
    email_limit_15m = int(current_app.config.get('OTP_EMAIL_MAX_REQUESTS_15M', 5))
    email_limit_24h = int(current_app.config.get('OTP_EMAIL_MAX_REQUESTS_24H', 15))
    ip_limit_15m = int(current_app.config.get('OTP_IP_MAX_REQUESTS_15M', 15))
    norm_email = email.strip().lower()

    recent_email_15m = OtpVerification.query.filter(
        func.lower(OtpVerification.email) == norm_email,
        OtpVerification.created_at >= now - timedelta(minutes=15),
    ).count()
    if recent_email_15m >= email_limit_15m:
        return False, _error(
            429,
            'Too many OTP requests sent to this email address. Please wait 15 minutes before trying again.',
            errorCode='OTP_RATE_LIMITED',
        )

    recent_email_24h = OtpVerification.query.filter(
        func.lower(OtpVerification.email) == norm_email,
        OtpVerification.created_at >= now - timedelta(hours=24),
    ).count()
    if recent_email_24h >= email_limit_24h:
        return False, _error(
            429,
            'Daily OTP limit reached for this email address. Please try again tomorrow.',
            errorCode='OTP_DAILY_LIMIT',
        )

    if request_ip:
        recent_ip_15m = OtpVerification.query.filter(
            OtpVerification.request_ip == request_ip,
            OtpVerification.created_at >= now - timedelta(minutes=15),
        ).count()
        if recent_ip_15m >= ip_limit_15m:
            return False, _error(
                429,
                'Too many OTP requests from this network address. Please wait before trying again.',
                errorCode='IP_RATE_LIMITED',
            )

    return True, None


def _invalidate_previous_otps(
    *,
    purpose: str,
    email: str | None = None,
    user_id: int | None = None,
):
    now = datetime.utcnow()
    query = OtpVerification.query.filter(
        OtpVerification.purpose == purpose,
        OtpVerification.consumed_at.is_(None),
        OtpVerification.invalidated_at.is_(None),
    )
    filters = []
    if user_id is not None:
        filters.append(OtpVerification.user_id == user_id)
    if email:
        filters.append(func.lower(OtpVerification.email) == email.strip().lower())
    if not filters:
        return

    for row in query.filter(or_(*filters)).all():
        row.invalidated_at = now


# =========================================================================
# DIRECT STUDENT & FACULTY REGISTRATION (VALID EMAIL REQUIRED)
# =========================================================================

def register_account(
    role: str,
    data: dict[str, Any],
    request_ip: str | None,
    user_serializer,
):
    """Validate Student/Faculty registration payload and create an active account directly."""
    if not isinstance(data, dict):
        return _error(400, 'A JSON registration request is required.')
    if role not in ('student', 'faculty'):
        return _error(403, 'Only Student and Faculty accounts can register publicly.')

    full_name = str(data.get('fullName', '')).strip()
    raw_email = data.get('email', '')
    department = str(data.get('department', '')).strip()
    raw_phone = data.get('phoneNumber', data.get('phone', ''))
    password = data.get('password', '')
    confirm_password = data.get('confirmPassword', '')

    identifier = str(
        data.get('universityUSN', data.get('usn', '')) if role == 'student'
        else data.get('employeeId', data.get('facultyId', ''))
    ).strip().upper()
    semester = str(data.get('currentSemester', data.get('semester', ''))).strip()
    designation = str(data.get('academicDesignation', data.get('designation', ''))).strip()

    if not isinstance(password, str) or not isinstance(confirm_password, str):
        return _error(400, 'Password and confirmation must be text values.')
    if not full_name or not department or not identifier or not password or not confirm_password:
        return _error(400, 'Please complete all required registration fields.')
    if len(full_name) > 120 or len(identifier) > 50:
        return _error(400, 'One or more fields exceed the allowed length.')

    email, email_err = validate_email_address(raw_email)
    if not email:
        return _error(400, email_err)

    clean_phone, phone_err = _clean_optional_phone(raw_phone)
    if phone_err:
        return _error(400, phone_err)

    if department not in DEPARTMENT_CHOICES:
        return _error(400, 'Please select a valid department or branch.')
    if role == 'student' and semester not in SEMESTER_CHOICES:
        return _error(400, 'Please select a valid current semester.')
    if role == 'faculty' and designation not in DESIGNATION_CHOICES:
        return _error(400, 'Please select a valid academic designation.')

    if password != confirm_password:
        return _error(400, 'Password and Confirm Password must match.')
    is_valid, pw_msg = validate_password_strength(password)
    if not is_valid:
        return _error(400, pw_msg)

    account_role = 'student' if role == 'student' else 'teacher'
    if User.query.filter(func.lower(User.email) == email).first():
        return _error(409, 'An account with this email address is already registered.')
    if User.query.filter(
        User.role == account_role,
        func.lower(User.usn_or_emp_id) == identifier.lower(),
    ).first():
        label = 'University USN' if role == 'student' else 'Employee ID'
        return _error(409, f'This {label} is already registered.')

    user = User(
        full_name=full_name,
        email=email,
        role=account_role,
        department=department,
        phone=clean_phone,
        phone_verified=False,
        phone_verified_at=None,
        usn_or_emp_id=identifier,
        semester=semester if role == 'student' else None,
        designation=designation if role == 'faculty' else None,
        is_verified=(role == 'student'),
        is_active=True,
    )
    user.set_password(password)
    db.session.add(user)

    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return _error(409, 'An account with this email or institutional ID is already registered.')

    AuditLog.log(
        action='USER_REGISTERED' if role == 'student' else 'TEACHER_REGISTERED_PENDING_VERIFICATION',
        module='AUTH',
        user_id=user.id,
        details=f'New {role.upper()} registered with email {email}: {full_name} ({identifier})',
        ip_address=request_ip,
    )

    msg = (
        'Registration complete! Please sign in with your registered email address and password.'
        if role == 'student'
        else 'Faculty account created and submitted for Main Admin verification. Please sign in with your registered email address and password.'
    )
    return _result(
        201,
        success=True,
        message=msg,
        user=user_serializer(user, role),
    )


# =========================================================================
# FORGOT PASSWORD REAL EMAIL OTP WORKFLOW
# =========================================================================

def _dispatch_email_or_error(
    to_email: str,
    otp: str,
    recipient_name: str | None,
    action_label: str,
    request_ip: str | None,
    user_id: int | None = None,
):
    try:
        return send_otp_email(to_email, otp, recipient_name=recipient_name), None
    except EmailNotConfiguredError as exc:
        AuditLog.log(
            action='EMAIL_OTP_GATEWAY_UNCONFIGURED',
            module='AUTH',
            user_id=user_id,
            details=f"{action_label}: SMTP email gateway not configured ({', '.join(exc.missing_vars)})",
            ip_address=request_ip,
        )
        return None, _error(
            exc.status_code,
            exc.message,
            errorCode=exc.error_code,
            missingVars=exc.missing_vars,
        )
    except EmailGatewayError as exc:
        AuditLog.log(
            action='EMAIL_OTP_DELIVERY_FAILED',
            module='AUTH',
            user_id=user_id,
            details=f"{action_label}: SMTP rejected delivery ({exc.message[:140]})",
            ip_address=request_ip,
        )
        return None, _error(exc.status_code, exc.message, errorCode=exc.error_code)


def _create_email_otp_challenge(
    *,
    purpose: str,
    email: str,
    otp: str,
    email_receipt: dict[str, Any],
    request_ip: str | None,
    user_id: int,
) -> OtpVerification:
    now = datetime.utcnow()
    ttl = _otp_expiry_seconds()
    cooldown = _resend_cooldown_seconds()
    salt = secrets.token_hex(16)
    otp_hash = hash_otp_secret(otp, salt, _app_secret())

    challenge = OtpVerification(
        challenge_id=secrets.token_urlsafe(32),
        purpose=purpose,
        user_id=user_id,
        pending_registration_id=None,
        phone_e164=None,
        email=email,
        otp_hash=otp_hash,
        otp_salt=salt,
        expires_at=now + timedelta(seconds=ttl),
        resend_available_at=now + timedelta(seconds=cooldown),
        max_attempts=_max_attempts(),
        provider_name=email_receipt.get('provider'),
        provider_message_id=email_receipt.get('provider_message_id'),
        delivery_status=email_receipt.get('delivery_status', 'sent'),
        delivery_detail=email_receipt.get('delivery_detail'),
        request_ip=request_ip,
    )
    db.session.add(challenge)
    return challenge


def _verify_challenge_code(
    *,
    challenge_id: str,
    candidate_otp: str,
    allowed_purposes: tuple[str, ...],
    require_unverified: bool = True,
) -> tuple[OtpVerification | None, tuple[dict[str, Any], int] | None]:
    clean_id = str(challenge_id or '').strip()
    clean_otp = re.sub(r'\s+', '', str(candidate_otp or ''))
    if not clean_id or not re.fullmatch(r'\d{6}', clean_otp):
        return None, _error(400, 'Please enter a valid 6-digit OTP code.')

    challenge = OtpVerification.query.filter_by(challenge_id=clean_id).first()
    if not challenge or challenge.purpose not in allowed_purposes:
        return None, _error(404, 'Verification session not found or does not match this process.')

    if challenge.consumed_at is not None:
        return None, _error(400, 'This OTP has already been used. Please request a new OTP.', errorCode='OTP_ALREADY_USED')
    if require_unverified and challenge.verified_at is not None:
        return None, _error(400, 'This OTP has already been verified and cannot be reused.', errorCode='OTP_ALREADY_VERIFIED')
    if challenge.invalidated_at is not None:
        return None, _error(
            400,
            'This OTP is no longer active because a newer OTP was issued or attempts were exceeded. Request a new OTP.',
            errorCode='OTP_INVALIDATED',
        )

    now = datetime.utcnow()
    if now > challenge.expires_at:
        challenge.invalidated_at = now
        db.session.commit()
        return None, _error(
            400,
            'OTP has expired after 120 seconds. Please click Resend OTP to receive a new code.',
            errorCode='OTP_EXPIRED',
        )

    if challenge.attempt_count >= challenge.max_attempts:
        challenge.invalidated_at = now
        db.session.commit()
        return None, _error(
            429,
            'Maximum incorrect OTP attempts reached. Please request a new OTP.',
            errorCode='OTP_MAX_ATTEMPTS',
        )

    if not challenge.verify_otp_code(clean_otp, _app_secret()):
        challenge.attempt_count += 1
        remaining = max(0, challenge.max_attempts - challenge.attempt_count)
        if remaining == 0:
            challenge.invalidated_at = now
            db.session.commit()
            return None, _error(
                429,
                'Incorrect OTP entered 5 times. This OTP has been invalidated; please request a new OTP.',
                errorCode='OTP_MAX_ATTEMPTS',
                attemptsRemaining=0,
            )
        db.session.commit()
        return None, _error(
            400,
            f'Invalid OTP code. {remaining} attempt(s) remaining.',
            errorCode='OTP_INVALID',
            attemptsRemaining=remaining,
        )

    return challenge, None


def request_forgot_password_otp(email_raw: str, request_ip: str | None):
    email, email_err = validate_email_address(email_raw)
    if not email:
        return _error(400, email_err)

    ok, rl_err = _check_rate_limits(email, request_ip)
    if not ok:
        return rl_err

    user = User.query.filter(func.lower(User.email) == email).first()
    if not user or user.role not in ('student', 'teacher') or not user.is_active:
        AuditLog.log(
            action='PASSWORD_RESET_OTP_DENIED',
            module='AUTH',
            user_id=user.id if user else None,
            details='Password reset OTP denied: no active Student or Faculty account matches this email.',
            ip_address=request_ip,
        )
        return _error(
            404,
            'No active Student or Faculty account is registered with that email address.',
        )

    otp = generate_secure_otp()
    email_receipt, email_err = _dispatch_email_or_error(
        user.email, otp, user.full_name, 'Password reset Email OTP', request_ip, user_id=user.id
    )
    if email_err:
        return email_err

    _invalidate_previous_otps(
        purpose=PURPOSE_PASSWORD_RESET,
        user_id=user.id,
        email=user.email,
    )

    challenge = _create_email_otp_challenge(
        purpose=PURPOSE_PASSWORD_RESET,
        email=user.email,
        otp=otp,
        email_receipt=email_receipt,
        request_ip=request_ip,
        user_id=user.id,
    )
    db.session.commit()

    masked_email = mask_email_address(user.email)
    AuditLog.log(
        action='PASSWORD_RESET_OTP_SENT',
        module='AUTH',
        user_id=user.id,
        details=f'Password reset Email OTP dispatched to {masked_email}',
        ip_address=request_ip,
    )

    return _result(
        200,
        success=True,
        otpRequired=True,
        purpose=PURPOSE_PASSWORD_RESET,
        challengeId=challenge.challenge_id,
        maskedEmail=masked_email,
        expiresInSeconds=_otp_expiry_seconds(),
        resendCooldownSeconds=_resend_cooldown_seconds(),
        maxAttempts=_max_attempts(),
        providerName=email_receipt.get('provider'),
        deliveryStatus=email_receipt.get('delivery_status'),
        deliveryDetail=email_receipt.get('delivery_detail'),
        message=f'Verification OTP sent to your email {masked_email}. Valid for 2 minutes.',
    )


def resend_forgot_password_otp(challenge_id: str, request_ip: str | None):
    clean_id = str(challenge_id or '').strip()
    if not clean_id:
        return _error(400, 'Password recovery challenge ID is required.')

    challenge = OtpVerification.query.filter_by(challenge_id=clean_id, purpose=PURPOSE_PASSWORD_RESET).first()
    if not challenge or not challenge.user_id or challenge.consumed_at is not None:
        return _error(404, 'Active password recovery session not found.')

    now = datetime.utcnow()
    if now < challenge.resend_available_at:
        wait_secs = max(1, int((challenge.resend_available_at - now).total_seconds()) + 1)
        return _error(
            429,
            f'Please wait {wait_secs} seconds before requesting a new OTP.',
            errorCode='OTP_RESEND_COOLDOWN',
            retryAfterSeconds=wait_secs,
        )

    user = db.session.get(User, challenge.user_id)
    if not user or not user.is_active or user.role not in ('student', 'teacher') or not user.email:
        return _error(403, 'This account is not eligible for email password recovery.')

    ok, rl_err = _check_rate_limits(user.email, request_ip)
    if not ok:
        return rl_err

    otp = generate_secure_otp()
    email_receipt, email_err = _dispatch_email_or_error(
        user.email, otp, user.full_name, 'Password reset resend Email OTP', request_ip, user_id=user.id
    )
    if email_err:
        return email_err

    _invalidate_previous_otps(
        purpose=PURPOSE_PASSWORD_RESET,
        user_id=user.id,
        email=user.email,
    )

    new_challenge = _create_email_otp_challenge(
        purpose=PURPOSE_PASSWORD_RESET,
        email=user.email,
        otp=otp,
        email_receipt=email_receipt,
        request_ip=request_ip,
        user_id=user.id,
    )
    db.session.commit()

    masked_email = mask_email_address(user.email)
    AuditLog.log(
        action='PASSWORD_RESET_OTP_RESENT',
        module='AUTH',
        user_id=user.id,
        details=f'Fresh password reset Email OTP sent to {masked_email}',
        ip_address=request_ip,
    )

    return _result(
        200,
        success=True,
        otpRequired=True,
        purpose=PURPOSE_PASSWORD_RESET,
        challengeId=new_challenge.challenge_id,
        maskedEmail=masked_email,
        expiresInSeconds=_otp_expiry_seconds(),
        resendCooldownSeconds=_resend_cooldown_seconds(),
        maxAttempts=_max_attempts(),
        providerName=email_receipt.get('provider'),
        deliveryStatus=email_receipt.get('delivery_status'),
        deliveryDetail=email_receipt.get('delivery_detail'),
        message=f'A new OTP has been sent to {masked_email}. Previous OTPs are invalidated.',
    )


def verify_forgot_password_otp(challenge_id: str, candidate_otp: str, request_ip: str | None):
    challenge, err = _verify_challenge_code(
        challenge_id=challenge_id,
        candidate_otp=candidate_otp,
        allowed_purposes=(PURPOSE_PASSWORD_RESET,),
        require_unverified=True,
    )
    if err:
        return err

    now = datetime.utcnow()
    reset_token = secrets.token_urlsafe(32)
    challenge.verified_at = now
    challenge.reset_grant_hash = hash_otp_secret(reset_token, challenge.otp_salt, _app_secret())
    challenge.reset_grant_expires_at = now + timedelta(minutes=5)
    db.session.commit()

    AuditLog.log(
        action='PASSWORD_RESET_OTP_VERIFIED',
        module='AUTH',
        user_id=challenge.user_id,
        details='Email OTP verified for password recovery.',
        ip_address=request_ip,
    )

    return _result(
        200,
        success=True,
        verified=True,
        challengeId=challenge.challenge_id,
        resetToken=reset_token,
        expiresInSeconds=300,
        message='OTP verified! Please enter your New Password and Confirm New Password below.',
    )


def complete_password_reset(
    challenge_id: str,
    reset_token: str,
    new_password: str,
    confirm_password: str,
    request_ip: str | None,
):
    clean_id = str(challenge_id or '').strip()
    clean_grant = str(reset_token or '').strip()

    if not clean_id or not clean_grant:
        return _error(403, 'Verified OTP authorization is required before resetting your password.')
    if not isinstance(new_password, str) or not isinstance(confirm_password, str) or not new_password or not confirm_password:
        return _error(400, 'Please enter and confirm your new password.')
    if new_password != confirm_password:
        return _error(400, 'New Password and Confirm New Password must match.')

    ok_pw, pw_msg = validate_password_strength(new_password)
    if not ok_pw:
        return _error(400, pw_msg)

    challenge = OtpVerification.query.filter_by(challenge_id=clean_id, purpose=PURPOSE_PASSWORD_RESET).first()
    if (
        not challenge
        or not challenge.verified_at
        or challenge.consumed_at is not None
        or challenge.invalidated_at is not None
    ):
        return _error(403, 'Password reset authorization is invalid or has already been used.')

    now = datetime.utcnow()
    if not challenge.reset_grant_expires_at or now > challenge.reset_grant_expires_at:
        challenge.invalidated_at = now
        challenge.reset_grant_hash = None
        db.session.commit()
        return _error(403, 'Password reset authorization expired. Please verify a fresh OTP.')

    if not challenge.verify_reset_grant(clean_grant, _app_secret()):
        return _error(403, 'Invalid password reset authorization token.')

    user = db.session.get(User, challenge.user_id) if challenge.user_id else None
    if not user or not user.is_active:
        return _error(404, 'Account not found or inactive.')

    user.set_password(new_password)
    user.clear_reset_token()

    challenge.consumed_at = now
    challenge.invalidated_at = now
    challenge.reset_grant_hash = None
    challenge.reset_grant_expires_at = None
    db.session.commit()

    AuditLog.log(
        action='PASSWORD_RESET_COMPLETED',
        module='AUTH',
        user_id=user.id,
        details=f'Password Reset Successful via Email OTP for {user.email}',
        ip_address=request_ip,
    )

    return _result(
        200,
        success=True,
        message='Password Reset Successful! You can now sign in with your new password.',
    )
