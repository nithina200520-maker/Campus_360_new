"""Idempotent schema migration for Real SMS OTP verification tables and columns."""
from app import create_app
from app.database import ensure_sms_otp_schema


def main():
    app = create_app()
    ensure_sms_otp_schema(app)
    print("SMS OTP database schema is up to date.")


if __name__ == "__main__":
    main()
