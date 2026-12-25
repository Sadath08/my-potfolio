import os
from datetime import timedelta
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / '.env')


def _normalize_db_url(raw_url: str) -> str:
    if not raw_url:
        return f"sqlite:///{(BASE_DIR / 'instance' / 'portfolio.db').as_posix()}"
    # Render/Heroku sometimes provide postgres:// which SQLAlchemy 2 rejects
    if raw_url.startswith('postgres://'):
        return raw_url.replace('postgres://', 'postgresql+psycopg2://', 1)
    if raw_url.startswith('sqlite:///') and not raw_url.startswith('sqlite:////'):
        rel = raw_url[len('sqlite:///'):]
        if not os.path.isabs(rel):
            return f"sqlite:///{(BASE_DIR / 'instance' / rel).as_posix()}"
    return raw_url


class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or os.urandom(32).hex()
    SQLALCHEMY_DATABASE_URI = _normalize_db_url(os.environ.get('DATABASE_URL', ''))
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {
        'pool_pre_ping': True,
    }

    # Upload configuration
    UPLOAD_FOLDER = str(BASE_DIR / 'uploads')
    MAX_UPLOAD_MB = int(os.environ.get('MAX_UPLOAD_MB', '15'))
    MAX_CONTENT_LENGTH = MAX_UPLOAD_MB * 1024 * 1024

    # Session & cookie security
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = 'Lax'
    SESSION_COOKIE_SECURE = os.environ.get('COOKIE_SECURE', 'false').lower() == 'true'
    SESSION_COOKIE_NAME = 'portfolio_session'
    PERMANENT_SESSION_LIFETIME = timedelta(hours=12)

    # CORS
    CORS_ORIGINS = [
        origin.strip()
        for origin in os.environ.get(
            'CORS_ORIGINS',
            'http://localhost:5173,http://127.0.0.1:5173',
        ).split(',')
        if origin.strip()
    ]

    PUBLIC_SITE_URL = os.environ.get('PUBLIC_SITE_URL', 'http://localhost:5173').rstrip('/')
    FLASK_ENV = os.environ.get('FLASK_ENV', 'development')
