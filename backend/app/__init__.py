import getpass
import logging
from pathlib import Path
import click
from flask import Flask, jsonify
from flask_cors import CORS
from sqlalchemy import inspect, text
from app.config import Config
from app.extensions import db, migrate
from app.routes.public import public_bp
from app.routes.auth import auth_bp
from app.routes.admin import admin_bp
from app.models import AdminUser
from app.services.seed import ensure_default_data, ensure_env_admin


def create_app(config_class=Config) -> Flask:
    import os
    import tempfile
    if os.environ.get('VERCEL'):
        instance_dir = Path(tempfile.gettempdir()) / 'portfolio_instance'
        instance_dir.mkdir(parents=True, exist_ok=True)
        app = Flask(__name__, instance_path=str(instance_dir), instance_relative_config=True)
    else:
        app = Flask(__name__, instance_relative_config=True)
    app.config.from_object(config_class)

    # Ensure instance and upload directories exist
    Path(app.instance_path).mkdir(parents=True, exist_ok=True)
    for sub in ('images', 'diagrams', 'documents', 'resumes', 'profiles', 'certificates'):
        (Path(app.config['UPLOAD_FOLDER']) / sub).mkdir(parents=True, exist_ok=True)

    # Logging
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s [%(levelname)s] %(name)s: %(message)s',
    )

    # Extensions
    db.init_app(app)
    migrate.init_app(app, db)
    CORS(
        app,
        origins=app.config['CORS_ORIGINS'],
        supports_credentials=True,
        allow_headers=['Content-Type', 'X-CSRF-Token', 'Authorization'],
        methods=['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    )

    # Blueprints
    app.register_blueprint(public_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(admin_bp)

    # Security headers
    @app.after_request
    def apply_security_headers(response):
        response.headers.setdefault('X-Content-Type-Options', 'nosniff')
        response.headers.setdefault('X-Frame-Options', 'SAMEORIGIN')
        response.headers.setdefault('Referrer-Policy', 'strict-origin-when-cross-origin')
        return response

    # Error handlers
    @app.errorhandler(404)
    def not_found(_):
        return jsonify({'error': 'Resource not found.'}), 404

    @app.errorhandler(413)
    def file_too_large(_):
        mb = app.config.get('MAX_UPLOAD_MB', 15)
        return jsonify({'error': f'Uploaded file exceeds the {mb} MB limit.'}), 413

    @app.errorhandler(500)
    def internal_error(_):
        db.session.rollback()
        return jsonify({'error': 'An unexpected server error occurred.'}), 500

    # Initialize schema and safe defaults on first boot (skipped in testing via config)
    if not app.config.get('SKIP_DB_BOOTSTRAP'):
        with app.app_context():
            db.create_all()
            _ensure_sqlite_columns()
            ensure_default_data()
            ensure_env_admin()

    # CLI commands
    @app.cli.command('create-admin')
    @click.option('--email', prompt=True, help='Admin email address')
    @click.option('--name', default='Portfolio Owner', help='Admin display name')
    @click.option('--password', default=None, help='Admin password (omit to prompt securely)')
    def create_admin_cmd(email: str, name: str, password: str | None):
        email = email.strip().lower()
        if not password:
            password = getpass.getpass('Password: ')
            confirm = getpass.getpass('Confirm Password: ')
            if password != confirm:
                raise click.ClickException('Passwords do not match.')
        if len(password) < 8:
            raise click.ClickException('Password must be at least 8 characters long.')
        existing = AdminUser.query.filter_by(email=email).first()
        if existing:
            existing.name = name
            existing.set_password(password)
            db.session.commit()
            click.echo(f'Updated admin user: {email}')
        else:
            admin = AdminUser(email=email, name=name)
            admin.set_password(password)
            db.session.add(admin)
            db.session.commit()
            click.echo(f'Created admin user: {email}')

    @app.cli.command('seed-defaults')
    def seed_defaults_cmd():
        ensure_default_data()
        click.echo('Default portfolio placeholders ensured.')

    return app


def _ensure_sqlite_columns() -> None:
    """Safely add newly introduced optional columns to existing SQLite databases."""
    inspector = inspect(db.engine)
    tables = set(inspector.get_table_names())
    if 'profiles' in tables:
        cols = {c['name'] for c in inspector.get_columns('profiles')}
        if 'phone' not in cols:
            db.session.execute(text("ALTER TABLE profiles ADD COLUMN phone VARCHAR(40) NOT NULL DEFAULT ''"))
            db.session.commit()
    if 'admin_users' in tables:
        cols = {c['name'] for c in inspector.get_columns('admin_users')}
        if 'pin_hash' not in cols:
            db.session.execute(text("ALTER TABLE admin_users ADD COLUMN pin_hash VARCHAR(256)"))
            db.session.commit()
    if 'contact_messages' in tables:
        cols = {c['name'] for c in inspector.get_columns('contact_messages')}
        if 'email_notified' not in cols:
            db.session.execute(text("ALTER TABLE contact_messages ADD COLUMN email_notified BOOLEAN NOT NULL DEFAULT 0"))
        if 'reply_text' not in cols:
            db.session.execute(text("ALTER TABLE contact_messages ADD COLUMN reply_text TEXT"))
        if 'replied_at' not in cols:
            db.session.execute(text("ALTER TABLE contact_messages ADD COLUMN replied_at DATETIME"))
        db.session.commit()
