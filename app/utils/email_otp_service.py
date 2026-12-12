"""
Real Free Email OTP Delivery Service (Gmail / Standard SMTP) for Smart Campus 360.

Uses Python's built-in smtplib + TLS/SSL so students and faculty receive real
6-digit OTPs directly in their email inbox at zero cost (no DLT or SMS fees).

Security guarantees:
- Strict fail-closed behavior: never simulates email delivery or exposes static OTPs.
- Never stores, returns, or logs plaintext OTP values or SMTP credentials.
- Dynamically reads .env updates in non-testing runs so saving credentials applies immediately.
"""
from __future__ import annotations

from email.message import EmailMessage
from email.utils import formataddr
import html
import re
import smtplib
import ssl
from typing import Any

from dotenv import dotenv_values
from flask import current_app


EMAIL_REGEX = re.compile(
    r"^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?"
    r"(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$"
)

COMMON_EMAIL_DOMAIN_TYPOS = {
    'gmial.com': 'gmail.com',
    'gmal.com': 'gmail.com',
    'gamil.com': 'gmail.com',
    'gnail.com': 'gmail.com',
    'gmaill.com': 'gmail.com',
    'gmail.co': 'gmail.com',
    'gmail.cm': 'gmail.com',
    'yaho.com': 'yahoo.com',
    'yahooo.com': 'yahoo.com',
    'yhoo.com': 'yahoo.com',
    'outlok.com': 'outlook.com',
    'outloo.com': 'outlook.com',
    'hotmial.com': 'hotmail.com',
    'hotmal.com': 'hotmail.com',
}


class EmailGatewayError(Exception):
    """Base error for Email SMTP configuration or delivery failures."""

    def __init__(
        self,
        message: str,
        *,
        error_code: str = 'EMAIL_DELIVERY_FAILED',
        status_code: int = 502,
        missing_vars: list[str] | None = None,
    ):
        super().__init__(message)
        self.message = message
        self.error_code = error_code
        self.status_code = status_code
        self.missing_vars = missing_vars or []


class EmailNotConfiguredError(EmailGatewayError):
    """Raised when SMTP sender credentials are absent or incomplete."""

    def __init__(self, message: str, *, missing_vars: list[str] | None = None):
        super().__init__(
            message,
            error_code='EMAIL_GATEWAY_NOT_CONFIGURED',
            status_code=503,
            missing_vars=missing_vars,
        )


def validate_email_address(raw_email: str | None) -> tuple[str | None, str]:
    """
    Validate and normalize an email address strictly (format, TLD, and common typos).
    Returns (normalized_email, '') on success or (None, error_message) on failure.
    """
    if raw_email is None:
        return None, 'Email address is required.'
    cleaned = str(raw_email).strip().lower()
    if not cleaned:
        return None, 'Email address is required.'
    if len(cleaned) > 120:
        return None, 'Email address must be 120 characters or fewer.'
    if any(ch.isspace() for ch in cleaned):
        return None, 'Email address cannot contain spaces.'
    if '..' in cleaned or cleaned.startswith('.') or '@.' in cleaned or '.@' in cleaned:
        return None, 'Please enter a valid email address.'
    if not EMAIL_REGEX.fullmatch(cleaned):
        return None, 'Please enter a valid email address (e.g. name@gmail.com).'

    _, domain = cleaned.rsplit('@', 1)
    if domain in COMMON_EMAIL_DOMAIN_TYPOS:
        suggested = COMMON_EMAIL_DOMAIN_TYPOS[domain]
        return None, f"Invalid email domain '@{domain}'. Did you mean '@{suggested}'?"

    tld = domain.rsplit('.', 1)[-1]
    if not re.fullmatch(r'[a-z]{2,24}', tld):
        return None, 'Please enter an email address with a valid domain extension (e.g. .com, .edu, .in).'

    return cleaned, ''


def mask_email_address(email: str | None) -> str:
    """Return a privacy-preserving masked email string, e.g. 'ni•••••0@gmail.com'."""
    if not email or '@' not in email:
        return '••••@•••'
    local, domain = email.split('@', 1)
    if len(local) <= 2:
        masked_local = local[0] + '•'
    else:
        masked_local = f'{local[:2]}{"•" * min(6, max(2, len(local) - 3))}{local[-1]}'
    return f'{masked_local}@{domain}'


def _cfg(key: str, default: str = '') -> str:
    try:
        is_testing = bool(current_app.config.get('TESTING', False))
        if not is_testing:
            base_dir = current_app.config.get('BASE_DIR')
            if base_dir:
                env_path = base_dir / '.env'
                if env_path.is_file():
                    live_val = dotenv_values(env_path).get(key)
                    if live_val is not None and str(live_val).strip():
                        return str(live_val).strip()
        val = current_app.config.get(key, default)
    except RuntimeError:
        val = default
    return str(val or '').strip()


def _cfg_bool(key: str, default: bool) -> bool:
    raw = _cfg(key, 'True' if default else 'False').lower()
    return raw in ('true', '1', 'yes', 't')


def _cfg_int(key: str, default: int) -> int:
    try:
        return int(_cfg(key, str(default)))
    except ValueError:
        return default


def get_email_gateway_status() -> dict[str, Any]:
    """
    Inspect backend SMTP credentials for real Email OTP delivery.
    Never exposes passwords or sensitive values.
    """
    host = _cfg('SMTP_HOST', 'smtp.gmail.com')
    port = _cfg_int('SMTP_PORT', 587)
    user = _cfg('SMTP_USER', '')
    password = _cfg('SMTP_PASSWORD', '')

    missing: list[str] = []
    if not host:
        missing.append('SMTP_HOST')
    if not user:
        missing.append('SMTP_USER')
    if not password:
        missing.append('SMTP_PASSWORD')

    if missing:
        return {
            'configured': False,
            'provider': 'smtp',
            'host': host,
            'port': port,
            'missing_vars': missing,
            'message': (
                'Free Email OTP service is not configured yet. Add your sender Gmail '
                'and 16-character Google App Password (SMTP_USER and SMTP_PASSWORD) in the backend .env file.'
            ),
        }

    return {
        'configured': True,
        'provider': 'smtp',
        'host': host,
        'port': port,
        'missing_vars': [],
        'message': f'Email OTP service configured via {host}:{port}.',
    }


def build_otp_email_content(otp: str, recipient_name: str | None = None) -> tuple[str, str, str]:
    """Build subject, plain-text body, and styled HTML body for the 2-minute OTP email."""
    subject = 'Campus 360: Your Password Reset Verification OTP'
    greeting_name = (recipient_name or 'Campus Member').strip()
    text_body = (
        f'Hello {greeting_name},\n\n'
        f'CAMPUS 360: Your verification OTP is {otp}. '
        'Valid for 2 minutes. Do not share this OTP with anyone.\n\n'
        'If you did not request a password reset, please ignore this email.\n'
        '— Smart Campus 360'
    )
    safe_name = html.escape(greeting_name)
    html_body = (
        '<div style="font-family:Segoe UI,Arial,sans-serif;max-width:520px;margin:0 auto;'
        'padding:24px;border:1px solid #d5c6e7;border-radius:16px;background:#faf7ff;color:#241938;">'
        '<h2 style="margin:0 0 8px;color:#56318c;">Smart Campus 360</h2>'
        '<p style="margin:0 0 16px;font-size:13px;color:#5e5273;">Password Reset Verification</p>'
        f'<p style="font-size:14px;line-height:1.5;">Hello <strong>{safe_name}</strong>,</p>'
        '<p style="font-size:14px;line-height:1.5;">Use the 6-digit OTP below to reset your Campus 360 password:</p>'
        f'<div style="margin:20px 0;padding:16px;text-align:center;border-radius:12px;'
        'background:#ffffff;border:2px dashed #6336a5;font-size:28px;font-weight:800;'
        f'letter-spacing:8px;color:#391c68;font-family:monospace;">{otp}</div>'
        '<p style="font-size:13px;color:#4a3d61;">This OTP is valid for <strong>2 minutes (120 seconds)</strong>. '
        'Do not share this OTP with anyone.</p>'
        '<p style="margin-top:18px;font-size:11px;color:#776b84;">'
        'If you did not initiate this request, you can safely ignore this email.</p>'
        '</div>'
    )
    return subject, text_body, html_body


def send_otp_email(to_email: str, otp: str, recipient_name: str | None = None) -> dict[str, Any]:
    """
    Send a real OTP email over SMTP (TLS or SSL).
    Raises EmailNotConfiguredError (503) if credentials are missing or EmailGatewayError (502) on failure.
    """
    status = get_email_gateway_status()
    if not status['configured']:
        raise EmailNotConfiguredError(status['message'], missing_vars=status['missing_vars'])

    host = status['host']
    port = status['port']
    smtp_user = _cfg('SMTP_USER')
    # Strip spaces automatically in case user pasted Gmail App Password in 'abcd efgh ijkl mnop' format
    smtp_password = _cfg('SMTP_PASSWORD').replace(' ', '')
    from_name = _cfg('SMTP_FROM_NAME', 'Campus 360') or 'Campus 360'
    use_ssl = _cfg_bool('SMTP_USE_SSL', port == 465)
    use_tls = _cfg_bool('SMTP_USE_TLS', port != 465)
    timeout = _cfg_int('SMTP_TIMEOUT_SECS', 15)

    subject, text_body, html_body = build_otp_email_content(otp, recipient_name=recipient_name)
    msg = EmailMessage()
    msg['Subject'] = subject
    msg['From'] = formataddr((from_name, smtp_user))
    msg['To'] = to_email
    msg.set_content(text_body)
    msg.add_alternative(html_body, subtype='html')

    try:
        context = ssl.create_default_context()
        if use_ssl:
            with smtplib.SMTP_SSL(host, port, timeout=timeout, context=context) as server:
                server.login(smtp_user, smtp_password)
                refused = server.send_message(msg)
        else:
            with smtplib.SMTP(host, port, timeout=timeout) as server:
                server.ehlo()
                if use_tls:
                    server.starttls(context=context)
                    server.ehlo()
                server.login(smtp_user, smtp_password)
                refused = server.send_message(msg)
    except smtplib.SMTPAuthenticationError as exc:
        raise EmailGatewayError(
            'Email server rejected SMTP credentials. Check SMTP_USER and your 16-character Google App Password in .env.',
            status_code=502,
        ) from exc
    except smtplib.SMTPRecipientsRefused as exc:
        raise EmailGatewayError(
            'Email server rejected the recipient email address. Verify your registered email is valid.',
            status_code=400,
        ) from exc
    except (smtplib.SMTPException, OSError) as exc:
        raise EmailGatewayError(
            f'Unable to send OTP email via {host}:{port} ({exc.__class__.__name__}). Check network and SMTP settings.',
            status_code=502,
        ) from exc

    if refused:
        raise EmailGatewayError('Recipient email address was refused by the mail server.', status_code=400)

    return {
        'provider': 'smtp',
        'provider_message_id': f'{host}:{port}',
        'delivery_status': 'sent',
        'delivery_detail': f'OTP email dispatched via {host} to {mask_email_address(to_email)}.',
    }
