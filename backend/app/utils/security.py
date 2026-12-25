import hashlib
import hmac
import secrets
import time
from collections import defaultdict, deque
from functools import wraps
from flask import session, request, jsonify, g, current_app
from app.extensions import db
from app.models import AdminUser


CSRF_SESSION_KEY = 'csrf_token'
ADMIN_SESSION_KEY = 'admin_user_id'

# In-memory sliding-window rate limiter with pruning (use Redis in multi-worker production)
_RATE_BUCKETS: dict[str, deque] = defaultdict(deque)
_MAX_BUCKETS = 2048


def generate_csrf_token() -> str:
    token = session.get(CSRF_SESSION_KEY)
    if not token:
        token = secrets.token_urlsafe(32)
        session[CSRF_SESSION_KEY] = token
    return token


def hash_ip(ip_address: str) -> str:
    """Compute a keyed HMAC-SHA256 digest of an IP address to avoid reversible storage."""
    if not ip_address:
        return ''
    key = current_app.config['SECRET_KEY'].encode('utf-8')
    return hmac.new(key, ip_address.encode('utf-8'), hashlib.sha256).hexdigest()


def check_rate_limit(key: str, max_requests: int, window_seconds: int) -> bool:
    """Return True if allowed, False if rate limit exceeded."""
    now = time.monotonic()
    cutoff = now - window_seconds

    if len(_RATE_BUCKETS) > _MAX_BUCKETS:
        stale_keys = [k for k, dq in _RATE_BUCKETS.items() if not dq or dq[-1] < cutoff]
        for k in stale_keys:
            _RATE_BUCKETS.pop(k, None)

    bucket = _RATE_BUCKETS[key]
    while bucket and bucket[0] < cutoff:
        bucket.popleft()
    if len(bucket) >= max_requests:
        return False
    bucket.append(now)
    return True


def get_current_admin() -> AdminUser | None:
    admin_id = session.get(ADMIN_SESSION_KEY)
    if not admin_id:
        return None
    return db.session.get(AdminUser, admin_id)


def require_admin(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        admin = get_current_admin()
        if not admin:
            return jsonify({'error': 'Authentication required.'}), 401
        if request.method in ('POST', 'PUT', 'PATCH', 'DELETE'):
            expected = session.get(CSRF_SESSION_KEY)
            provided = request.headers.get('X-CSRF-Token', '')
            if not expected or not provided or not secrets.compare_digest(expected, provided):
                return jsonify({'error': 'Invalid or missing CSRF token.'}), 403
        g.current_admin = admin
        return fn(*args, **kwargs)

    return wrapper
