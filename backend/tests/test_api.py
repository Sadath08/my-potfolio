import io
import pytest
from PIL import Image
from app import create_app
from app.extensions import db
from app.models import AdminUser
from app.services.seed import ensure_default_data


@pytest.fixture
def app_ctx(tmp_path):
    from app.utils.security import _RATE_BUCKETS
    _RATE_BUCKETS.clear()

    class TestConfig:
        TESTING = True
        SECRET_KEY = 'test-secret-key-not-for-prod'
        SQLALCHEMY_DATABASE_URI = f"sqlite:///{(tmp_path / 'test.db').as_posix()}"
        SQLALCHEMY_TRACK_MODIFICATIONS = False
        UPLOAD_FOLDER = str(tmp_path / 'uploads')
        MAX_UPLOAD_MB = 5
        MAX_CONTENT_LENGTH = 5 * 1024 * 1024
        SESSION_COOKIE_HTTPONLY = True
        SESSION_COOKIE_SAMESITE = 'Lax'
        SESSION_COOKIE_SECURE = False
        CORS_ORIGINS = ['http://localhost:5173']
        PUBLIC_SITE_URL = 'http://localhost:5173'
        SKIP_DB_BOOTSTRAP = True

    app = create_app(TestConfig)
    with app.app_context():
        db.create_all()
        ensure_default_data()
        admin = AdminUser(email='owner@example.com', name='Owner')
        admin.set_password('StrongPass!2025')
        db.session.add(admin)
        db.session.commit()
        yield app
        db.session.remove()
        db.drop_all()


@pytest.fixture
def client(app_ctx):
    return app_ctx.test_client()


def login_admin(client):
    res = client.post('/api/auth/login', json={'email': 'owner@example.com', 'password': 'StrongPass!2025'})
    assert res.status_code == 200
    data = res.get_json()
    return {'X-CSRF-Token': data['csrf_token']}


def test_public_portfolio_and_health(client):
    assert client.get('/api/health').status_code == 200
    res = client.get('/api/portfolio')
    assert res.status_code == 200
    body = res.get_json()
    assert body['profile'] is not None
    assert len(body['sections']) >= 8
    assert len(body['projects']) >= 1


def test_admin_auth_and_csrf_protection(client):
    # Unauthenticated access rejected
    assert client.get('/api/admin/overview').status_code == 401
    # Wrong password rejected
    assert client.post('/api/auth/login', json={'email': 'owner@example.com', 'password': 'wrong'}).status_code == 401
    headers = login_admin(client)
    # Missing CSRF rejected on mutating request
    assert client.post('/api/admin/skills', json={'name': 'Rust', 'category': 'Programming Languages'}).status_code == 403
    # With CSRF succeeds
    r = client.post('/api/admin/skills', json={'name': 'Rust', 'category': 'Programming Languages'}, headers=headers)
    assert r.status_code == 201


def test_project_crud_and_public_detail(client):
    headers = login_admin(client)
    created = client.post('/api/admin/projects', json={
        'title': 'Neural Search Engine',
        'short_description': 'Hybrid semantic retrieval system.',
        'category': 'Artificial Intelligence',
        'technologies': ['Python', 'FAISS', 'FastAPI'],
        'problem_statement': 'Keyword search misses conceptual similarity.',
        'is_featured': True,
        'is_published': True,
    }, headers=headers)
    assert created.status_code == 201
    proj = created.get_json()['project']
    slug = proj['slug']
    pid = proj['id']

    detail = client.get(f'/api/projects/{slug}')
    assert detail.status_code == 200
    assert detail.get_json()['project']['title'] == 'Neural Search Engine'

    updated = client.put(f'/api/admin/projects/{pid}', json={'status': 'In Production'}, headers=headers)
    assert updated.status_code == 200
    assert updated.get_json()['project']['status'] == 'In Production'

    deleted = client.delete(f'/api/admin/projects/{pid}', headers=headers)
    assert deleted.status_code == 200
    assert client.get(f'/api/projects/{slug}').status_code == 404


def test_image_upload_and_resume_privacy(client):
    headers = login_admin(client)

    # Valid image upload
    img = Image.new('RGB', (16, 16), color=(59, 130, 246))
    buf = io.BytesIO()
    img.save(buf, format='PNG')
    buf.seek(0)
    up = client.post('/api/admin/upload', data={'folder': 'images', 'file': (buf, 'cover.png')}, headers=headers)
    assert up.status_code == 201
    url = up.get_json()['asset']['url']
    assert client.get(url).status_code == 200

    # Invalid fake image rejected
    fake = io.BytesIO(b'not an image')
    bad = client.post('/api/admin/upload', data={'folder': 'images', 'file': (fake, 'fake.png')}, headers=headers)
    assert bad.status_code == 400

    # Resume versioning & privacy
    pdf1 = io.BytesIO(b'%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF')
    r1 = client.post('/api/admin/resumes', data={'file': (pdf1, 'resume_v1.pdf'), 'is_published': 'true'}, headers=headers)
    assert r1.status_code == 201
    r1_stored = r1.get_json()['resume']['stored_filename']

    # Direct access via generic uploads endpoint MUST be denied for resumes
    assert client.get(f'/api/uploads/resumes/{r1_stored}').status_code == 403
    # Public download endpoint serves the published resume
    dl = client.get('/api/resume/download')
    assert dl.status_code == 200
    assert dl.mimetype == 'application/pdf'

    # Uploading a second published resume hides the first privately
    pdf2 = io.BytesIO(b'%PDF-1.4\n2 0 obj<<>>endobj\ntrailer<<>>\n%%EOF')
    r2 = client.post('/api/admin/resumes', data={'file': (pdf2, 'resume_v2.pdf'), 'is_published': 'true'}, headers=headers)
    assert r2.status_code == 201
    resumes = client.get('/api/admin/resumes').get_json()['resumes']
    published = [x for x in resumes if x['is_published']]
    assert len(published) == 1
    assert published[0]['original_filename'] == 'resume_v2.pdf'


def test_contact_submission_and_admin_management(client):
    bad = client.post('/api/contact', json={'name': 'A', 'email': 'bad', 'subject': 'Hi', 'message': 'short'})
    assert bad.status_code == 400

    good = client.post('/api/contact', json={
        'name': 'Jane Recruiter',
        'email': 'jane@company.com',
        'subject': 'Engineering Role',
        'message': 'We would love to discuss an engineering opportunity with you.',
    })
    assert good.status_code == 201

    headers = login_admin(client)
    msgs = client.get('/api/admin/messages').get_json()['messages']
    assert len(msgs) == 1
    mid = msgs[0]['id']
    upd = client.put(f'/api/admin/messages/{mid}', json={'status': 'read'}, headers=headers)
    assert upd.status_code == 200
    assert upd.get_json()['message_item']['status'] == 'read'
    assert client.delete(f'/api/admin/messages/{mid}', headers=headers).status_code == 200


def test_sitemap_xml(client):
    r = client.get('/sitemap.xml')
    assert r.status_code == 200
    assert '<urlset' in r.get_data(as_text=True)


def test_comma_preservation_and_safe_int(client):
    headers = login_admin(client)
    res = client.post('/api/admin/experience', json={
        'organization': 'Acme Labs',
        'job_title': 'Software Engineer',
        'start_date': '2024',
        'responsibilities': 'Built REST APIs, improving p95 latency by 40%',
        'technologies': 'Python, Flask, PostgreSQL',
        'display_order': 'not-a-number',
    }, headers=headers)
    assert res.status_code == 201
    exp = res.get_json()['experience']
    # Single bullet containing a comma must NOT be split
    assert exp['responsibilities'] == ['Built REST APIs, improving p95 latency by 40%']
    # Comma-separated technologies MUST be split
    assert exp['technologies'] == ['Python', 'Flask', 'PostgreSQL']
    assert exp['display_order'] == 0


def test_admin_portal_pin_flow(client):
    headers = login_admin(client)
    # Initially no PIN required
    assert client.get('/api/auth/status').get_json()['pin_required'] is False

    # Create a 6-digit PIN inside admin portal
    res = client.post('/api/auth/pin', json={
        'current_password': 'StrongPass!2025',
        'pin': '482910',
    }, headers=headers)
    assert res.status_code == 200
    assert res.get_json()['admin']['has_pin'] is True
    assert client.get('/api/auth/status').get_json()['pin_required'] is True

    # Logout and confirm login fails without PIN or with wrong PIN
    assert client.post('/api/auth/logout', headers=headers).status_code == 200
    assert client.post('/api/auth/login', json={'email': 'owner@example.com', 'password': 'StrongPass!2025'}).status_code == 401
    assert client.post('/api/auth/login', json={'email': 'owner@example.com', 'password': 'StrongPass!2025', 'pin': '000000'}).status_code == 401

    # Login succeeds with correct email + password + PIN
    ok = client.post('/api/auth/login', json={'email': 'owner@example.com', 'password': 'StrongPass!2025', 'pin': '482910'})
    assert ok.status_code == 200
    new_headers = {'X-CSRF-Token': ok.get_json()['csrf_token']}

    # Remove PIN cleanly
    rm = client.delete('/api/auth/pin', json={'current_password': 'StrongPass!2025'}, headers=new_headers)
    assert rm.status_code == 200
    assert client.get('/api/auth/status').get_json()['pin_required'] is False


def test_contact_reply_persists_message(client):
    good = client.post('/api/contact', json={
        'name': 'Alex Hiring',
        'email': 'alex@company.com',
        'subject': 'AI Engineer Role',
        'message': 'Interested in discussing our AI engineering team with you.',
    })
    assert good.status_code == 201

    headers = login_admin(client)
    msgs = client.get('/api/admin/messages').get_json()['messages']
    assert len(msgs) == 1
    mid = msgs[0]['id']

    rep = client.post(
        f'/api/admin/messages/{mid}/reply',
        json={'reply_text': 'Thanks Alex! Happy to connect this week.'},
        headers=headers,
    )
    assert rep.status_code == 200
    item = rep.get_json()['message_item']
    assert item['status'] == 'replied'
    assert item['reply_text'] == 'Thanks Alex! Happy to connect this week.'
    assert item['replied_at'] is not None

    # Original message MUST remain present in both All and Replied views
    all_msgs = client.get('/api/admin/messages').get_json()['messages']
    replied_msgs = client.get('/api/admin/messages?status=replied').get_json()['messages']
    assert len(all_msgs) == 1
    assert len(replied_msgs) == 1
    assert replied_msgs[0]['message'] == 'Interested in discussing our AI engineering team with you.'
