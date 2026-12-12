import os
from datetime import timedelta
from pathlib import Path
from dotenv import load_dotenv

# Base directory of the project
BASE_DIR = Path(__file__).resolve().parent.parent

# Load .env file
load_dotenv(BASE_DIR / ".env")

class Config:
    """Base application configuration for Smart Campus 360."""
    BASE_DIR = BASE_DIR
    SECRET_KEY = os.getenv("SECRET_KEY", "smart-campus-360-default-dev-secret-key-gec-hassan")
    AUTH_JWT_SECRET = os.getenv("JWT_SECRET") or SECRET_KEY
    MAIN_ADMIN_SETUP_TOKEN = os.getenv("MAIN_ADMIN_SETUP_TOKEN", "")
    
    # Campus Information
    COLLEGE_NAME = os.getenv("COLLEGE_NAME", "Government Engineering College, Mosalehosahalli")
    COLLEGE_LOCATION = os.getenv("COLLEGE_LOCATION", "Hassan, Karnataka, India")
    # Exact campus pin on Google Maps. Uses the standard www.google.com/maps URL
    # form (coords 12.8844628, 76.1664906 - GEC Mosalehosahalli, NH373) because the
    # short maps.app.goo.gl link is blocked/unreachable on some campus networks.
    COLLEGE_MAPS_URL = os.getenv(
        "COLLEGE_MAPS_URL",
        "https://www.google.com/maps/search/?api=1&query=12.8844628,76.1664906",
    )
    APP_NAME = os.getenv("APP_NAME", "Smart Campus 360")
    
    # Upload Directories
    UPLOAD_FOLDER = BASE_DIR / os.getenv("UPLOAD_FOLDER", "app/static/uploads")
    MAX_CONTENT_LENGTH = int(os.getenv("MAX_CONTENT_LENGTH", 16 * 1024 * 1024)) # 16 MB
    
    # Sub-upload directories
    UPLOAD_NAV_DIR = UPLOAD_FOLDER / "navigation"
    UPLOAD_LF_DIR = UPLOAD_FOLDER / "lost_found"
    UPLOAD_EXAM_DIR = UPLOAD_FOLDER / "exam"
    
    # Database Settings
    USE_SQLITE = os.getenv("USE_SQLITE", "False").lower() in ("true", "1", "t")
    DB_HOST = os.getenv("DB_HOST", "localhost")
    DB_PORT = os.getenv("DB_PORT", "3306")
    DB_USER = os.getenv("DB_USER", "root")
    DB_PASSWORD = os.getenv("DB_PASSWORD", "root")
    DB_NAME = os.getenv("DB_NAME", "smart_campus_360")

    # Construct Database URI
    if USE_SQLITE:
        # SQLITE_DB_PATH env allows tests to isolate on a throwaway file
        SQLITE_PATH = BASE_DIR / os.getenv("SQLITE_DB_PATH", "instance/smart_campus_360.db")
        SQLALCHEMY_DATABASE_URI = f"sqlite:///{SQLITE_PATH.as_posix()}"
    else:
        # Default to MySQL with PyMySQL
        SQLALCHEMY_DATABASE_URI = (
            f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}?charset=utf8mb4"
        )
        
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {
        "pool_recycle": 280,
        "pool_pre_ping": True,
    }

    # --- Phase 2 Security: Session Management Hardening ---
    PERMANENT_SESSION_LIFETIME = timedelta(
        minutes=int(os.getenv("SESSION_LIFETIME_MINUTES", 120))  # Default: 2 hours
    )
    SESSION_COOKIE_HTTPONLY = True                 # Block JavaScript access to session cookie
    SESSION_COOKIE_SAMESITE = os.getenv("SESSION_COOKIE_SAMESITE", "Lax")  # CSRF mitigation
    SESSION_COOKIE_SECURE = os.getenv("SESSION_COOKIE_SECURE", "False").lower() in ("true", "1", "t")

    # Developer 1-click "Switch Role" testing tool: DISABLED outside development
    # (privilege-escalation surface if left exposed in production)
    ALLOW_QUICK_SWITCH = False

    # --- Phase 5: Lost & Found AI matcher thresholds (tunable, measurable) ---
    # Minimum composite score for the engine to surface a suggested match at all
    LF_MATCH_MIN_COMPOSITE = float(os.getenv("LF_MATCH_MIN_COMPOSITE", 0.35))
    # Composite at/above which a suggestion is labelled a HIGH-confidence match
    LF_STRONG_MATCH_SCORE = float(os.getenv("LF_STRONG_MATCH_SCORE", 0.70))
    # Mid band boundary between 'medium' and 'possible' confidence
    LF_MEDIUM_MATCH_SCORE = float(os.getenv("LF_MEDIUM_MATCH_SCORE", 0.50))
    # Combined duplicate-report score at/above which a second report is flagged
    LF_DUPLICATE_SCORE = float(os.getenv("LF_DUPLICATE_SCORE", 0.65))
    # Number of ranked suggestions stored per new report
    LF_MATCH_LIMIT = int(os.getenv("LF_MATCH_LIMIT", 10))

    # --- Free Email OTP Configuration (Gmail SMTP / Standard SMTP) ---
    # Leave SMTP_USER / SMTP_PASSWORD empty to fail closed until configured in .env.
    SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com").strip() or "smtp.gmail.com"
    SMTP_PORT = int(os.getenv("SMTP_PORT", 587))
    SMTP_USE_TLS = os.getenv("SMTP_USE_TLS", "True").lower() in ("true", "1", "t")
    SMTP_USE_SSL = os.getenv("SMTP_USE_SSL", "False").lower() in ("true", "1", "t")
    SMTP_USER = os.getenv("SMTP_USER", "").strip()
    SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "").strip()
    SMTP_FROM_NAME = os.getenv("SMTP_FROM_NAME", "Campus 360").strip() or "Campus 360"
    SMTP_TIMEOUT_SECS = int(os.getenv("SMTP_TIMEOUT_SECS", 15))

    # OTP security timings and rate limits
    OTP_EXPIRY_SECONDS = min(120, max(30, int(os.getenv("OTP_EXPIRY_SECONDS", 120))))
    OTP_RESEND_COOLDOWN_SECONDS = min(60, max(30, int(os.getenv("OTP_RESEND_COOLDOWN_SECONDS", 45))))
    OTP_MAX_ATTEMPTS = int(os.getenv("OTP_MAX_ATTEMPTS", 5))
    OTP_EMAIL_MAX_REQUESTS_15M = int(os.getenv("OTP_EMAIL_MAX_REQUESTS_15M", 5))
    OTP_EMAIL_MAX_REQUESTS_24H = int(os.getenv("OTP_EMAIL_MAX_REQUESTS_24H", 15))
    OTP_IP_MAX_REQUESTS_15M = int(os.getenv("OTP_IP_MAX_REQUESTS_15M", 15))

class DevelopmentConfig(Config):
    DEBUG = True
    ALLOW_QUICK_SWITCH = os.getenv("ENABLE_QUICK_SWITCH", "True").lower() in ("true", "1", "t")

class ProductionConfig(Config):
    DEBUG = False
    SESSION_COOKIE_SECURE = True

class TestingConfig(ProductionConfig):
    """Isolated configuration for the automated pytest suite."""
    TESTING = True
    WTF_CSRF_ENABLED = False

config_by_name = {
    "development": DevelopmentConfig,
    "production": ProductionConfig,
    "testing": TestingConfig,
    "default": DevelopmentConfig,
}
