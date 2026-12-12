import logging
import sqlite3
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import create_engine, event, inspect, text
from sqlalchemy.engine import Engine

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

db = SQLAlchemy()


@event.listens_for(Engine, "connect")
def _enable_sqlite_foreign_keys(dbapi_connection, connection_record):
    """Phase 10: SQLite switches OFF foreign key enforcement per connection by
    default, which silently disables every ondelete=CASCADE constraint in the
    models. Enable it on any SQLite connection so referential integrity and
    cascades behave exactly as declared (no-op on MySQL)."""
    if isinstance(dbapi_connection, sqlite3.Connection):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

def init_db_connection(app):
    """
    Initializes SQLAlchemy with the Flask application.
    Tests MySQL connection prior to binding and seamlessly falls back
    to local SQLite if MySQL credentials are not yet configured or database is missing.
    """
    db_uri = app.config.get('SQLALCHEMY_DATABASE_URI', '')
    
    if 'sqlite' not in db_uri:
        try:
            # Test engine connection with 3-second timeout
            test_engine = create_engine(db_uri, pool_pre_ping=True, connect_args={"connect_timeout": 3})
            with test_engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            test_engine.dispose()
            logger.info("Connected to MySQL database successfully.")
        except Exception as e:
            sqlite_path = app.config['BASE_DIR'] / "instance" / "smart_campus_360.db"
            logger.warning(
                f"\n{'='*70}\n"
                f"[DATABASE NOTICE] MySQL connection attempt returned: {e}\n"
                f"[DATABASE NOTICE] Falling back to local SQLite at: {sqlite_path}\n"
                f"[DATABASE NOTICE] To use MySQL, set DB_PASSWORD in .env and run init_db.py\n"
                f"{'='*70}\n"
            )
            app.config['SQLALCHEMY_DATABASE_URI'] = f"sqlite:///{sqlite_path.as_posix()}"

    db.init_app(app)


def ensure_sms_otp_schema(app):
    """
    Idempotently add phone/OTP verification columns and tables when connecting
    to an existing SQLite or MySQL database, and relax phone_e164 nullability
    for Email OTP challenges.
    """
    with app.app_context():
        inspector = inspect(db.engine)
        if not inspector.has_table('users'):
            return

        user_cols = {col['name'] for col in inspector.get_columns('users')}
        added_phone_verified = False
        with db.engine.begin() as conn:
            if 'phone_verified' not in user_cols:
                conn.execute(text("ALTER TABLE users ADD COLUMN phone_verified BOOLEAN NOT NULL DEFAULT 0"))
                added_phone_verified = True
            if 'phone_verified_at' not in user_cols:
                conn.execute(text("ALTER TABLE users ADD COLUMN phone_verified_at DATETIME NULL"))
            if added_phone_verified:
                conn.execute(text(
                    "UPDATE users SET phone_verified = 1 "
                    "WHERE phone IS NOT NULL AND TRIM(phone) != ''"
                ))

        from app.models import PendingRegistration, OtpVerification
        PendingRegistration.__table__.create(bind=db.engine, checkfirst=True)
        OtpVerification.__table__.create(bind=db.engine, checkfirst=True)

        # Relax phone_e164 to nullable for email-based Forgot Password OTPs.
        inspector = inspect(db.engine)
        if inspector.has_table('otp_verifications'):
            otp_cols = {col['name']: col for col in inspector.get_columns('otp_verifications')}
            phone_col = otp_cols.get('phone_e164')
            if phone_col and phone_col.get('nullable') is False:
                dialect = db.engine.dialect.name
                if dialect == 'sqlite':
                    with db.engine.begin() as conn:
                        row_count = conn.execute(text("SELECT COUNT(*) FROM otp_verifications")).scalar() or 0
                        if row_count == 0:
                            conn.execute(text("DROP TABLE otp_verifications"))
                    OtpVerification.__table__.create(bind=db.engine, checkfirst=True)
                else:
                    with db.engine.begin() as conn:
                        conn.execute(text("ALTER TABLE otp_verifications MODIFY COLUMN phone_e164 VARCHAR(20) NULL"))


ensure_otp_schema = ensure_sms_otp_schema
