from datetime import datetime, timezone
from flask import Blueprint, jsonify, request, session
from app.extensions import db
from app.models import AdminUser
from app.utils.security import (
    ADMIN_SESSION_KEY,
    CSRF_SESSION_KEY,
    generate_csrf_token,
    get_current_admin,
    require_admin,
    check_rate_limit,
    hash_ip,
)
from app.utils.validators import is_valid_email

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')


@auth_bp.get('/csrf')
def get_csrf():
    return jsonify({'csrf_token': generate_csrf_token()})


@auth_bp.get('/me')
def get_me():
    admin = get_current_admin()
    if not admin:
        return jsonify({'authenticated': False, 'admin': None})
    return jsonify({
        'authenticated': True,
        'admin': admin.to_dict(),
        'csrf_token': generate_csrf_token(),
    })


@auth_bp.get('/status')
def setup_status():
    has_admin = AdminUser.query.count() > 0
    pin_required = AdminUser.query.filter(AdminUser.pin_hash.isnot(None)).count() > 0
    return jsonify({'has_admin': has_admin, 'pin_required': pin_required})


@auth_bp.post('/login')
def login():
    client_ip = request.headers.get('X-Forwarded-For', request.remote_addr or '').split(',')[0].strip()
    if not check_rate_limit(f'login:{hash_ip(client_ip)}', max_requests=10, window_seconds=300):
        return jsonify({'error': 'Too many login attempts. Please wait a few minutes.'}), 429

    data = request.get_json(silent=True) or {}
    email = (data.get('email') or '').strip().lower()
    password = data.get('password') or ''
    pin = str(data.get('pin') or '').strip()

    if not is_valid_email(email) or not password:
        return jsonify({'error': 'Valid email and password are required.'}), 400

    admin = AdminUser.query.filter_by(email=email).first()
    if not admin or not admin.check_password(password):
        return jsonify({'error': 'Invalid email or password.'}), 401

    if admin.pin_hash:
        if not pin:
            return jsonify({'error': 'Login PIN is required.', 'pin_required': True}), 401
        if not admin.check_pin(pin):
            return jsonify({'error': 'Invalid login PIN.', 'pin_required': True}), 401

    session.clear()
    session.permanent = True
    session[ADMIN_SESSION_KEY] = admin.id
    csrf_token = generate_csrf_token()
    session[CSRF_SESSION_KEY] = csrf_token

    admin.last_login_at = datetime.now(timezone.utc)
    db.session.commit()

    return jsonify({
        'message': 'Signed in successfully.',
        'admin': admin.to_dict(),
        'csrf_token': csrf_token,
    })


@auth_bp.post('/logout')
@require_admin
def logout():
    session.clear()
    return jsonify({'message': 'Signed out.'})


@auth_bp.post('/change-password')
@require_admin
def change_password():
    admin = get_current_admin()
    data = request.get_json(silent=True) or {}
    current_password = data.get('current_password') or ''
    new_password = data.get('new_password') or ''

    if not admin.check_password(current_password):
        return jsonify({'error': 'Current password is incorrect.'}), 400
    if len(new_password) < 8:
        return jsonify({'error': 'New password must be at least 8 characters long.'}), 400

    admin.set_password(new_password)
    db.session.commit()
    return jsonify({'message': 'Password updated successfully.'})


@auth_bp.post('/pin')
@require_admin
def set_or_update_pin():
    admin = get_current_admin()
    data = request.get_json(silent=True) or {}
    current_password = data.get('current_password') or ''
    new_pin = str(data.get('pin') or '').strip()

    if not admin.check_password(current_password):
        return jsonify({'error': 'Current password is incorrect.'}), 400
    if not new_pin.isdigit() or not (4 <= len(new_pin) <= 8):
        return jsonify({'error': 'PIN must be 4 to 8 digits.'}), 400

    admin.set_pin(new_pin)
    db.session.commit()
    return jsonify({
        'message': 'Portal login PIN enabled. Use it on your next sign-in.',
        'admin': admin.to_dict(),
    })


@auth_bp.delete('/pin')
@require_admin
def remove_pin():
    admin = get_current_admin()
    data = request.get_json(silent=True) or {}
    current_password = data.get('current_password') or ''

    if not admin.check_password(current_password):
        return jsonify({'error': 'Current password is incorrect.'}), 400

    admin.set_pin(None)
    db.session.commit()
    return jsonify({'message': 'Portal login PIN removed.', 'admin': admin.to_dict()})
