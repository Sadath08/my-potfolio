from pathlib import Path
from xml.sax.saxutils import escape
from flask import Blueprint, jsonify, request, send_from_directory, current_app, Response
from sqlalchemy import String, cast, or_
from app.extensions import db
from app.models import (
    Profile,
    SiteSection,
    Skill,
    Project,
    Experience,
    Education,
    Certification,
    Publication,
    Resume,
    ContactMessage,
)
from app.utils.validators import is_valid_email, clean_str
from app.utils.security import check_rate_limit, hash_ip
from app.utils.uploads import ALLOWED_EXTENSIONS
from app.services.mailer import send_contact_notification

public_bp = Blueprint('public', __name__)


@public_bp.get('/api/health')
def health_check():
    return jsonify({'status': 'ok'})


@public_bp.get('/api/portfolio')
def get_portfolio():
    """Return all public portfolio data in one request."""
    profile = Profile.query.first()
    sections = SiteSection.query.order_by(SiteSection.display_order.asc(), SiteSection.id.asc()).all()
    skills = (
        Skill.query.filter_by(is_published=True)
        .order_by(Skill.category.asc(), Skill.display_order.asc(), Skill.id.asc())
        .all()
    )
    projects = (
        Project.query.filter_by(is_published=True)
        .order_by(Project.is_featured.desc(), Project.display_order.asc(), Project.created_at.desc())
        .all()
    )
    experiences = (
        Experience.query.filter_by(is_published=True)
        .order_by(Experience.display_order.asc(), Experience.id.desc())
        .all()
    )
    education = (
        Education.query.filter_by(is_published=True)
        .order_by(Education.display_order.asc(), Education.id.desc())
        .all()
    )
    certifications = (
        Certification.query.filter_by(is_published=True)
        .order_by(Certification.display_order.asc(), Certification.id.desc())
        .all()
    )
    publications = (
        Publication.query.filter_by(is_published=True)
        .order_by(Publication.display_order.asc(), Publication.id.desc())
        .all()
    )
    resume = Resume.query.filter_by(is_published=True).order_by(Resume.uploaded_at.desc()).first()
    resume_payload = resume.to_dict(include_private=False) if resume else None
    if not resume_payload:
        bundled = Path(current_app.config.get('BUNDLED_RESUME_PATH', ''))
        if bundled.is_file():
            resume_payload = {
                'id': 0,
                'original_filename': 'Syed_Sadath_Khadri_CV.pdf',
                'file_size': bundled.stat().st_size,
                'notes': '',
                'is_published': True,
                'uploaded_at': None,
            }

    return jsonify({
        'profile': profile.to_dict() if profile else None,
        'sections': [s.to_dict() for s in sections],
        'skills': [s.to_dict() for s in skills],
        'projects': [p.to_dict(include_details=False) for p in projects],
        'experiences': [e.to_dict() for e in experiences],
        'education': [e.to_dict() for e in education],
        'certifications': [c.to_dict() for c in certifications],
        'publications': [p.to_dict() for p in publications],
        'resume': resume_payload,
    })


@public_bp.get('/api/projects')
def list_projects():
    category = request.args.get('category', '').strip()
    search = request.args.get('q', '').strip()
    featured = request.args.get('featured', '').strip().lower()

    query = Project.query.filter_by(is_published=True)
    if category and category.lower() not in ('all', 'all projects'):
        query = query.filter(Project.category == category)
    if featured in ('1', 'true', 'yes'):
        query = query.filter_by(is_featured=True)
    if search:
        like = f'%{search}%'
        query = query.filter(
            or_(
                Project.title.ilike(like),
                Project.short_description.ilike(like),
                Project.category.ilike(like),
                cast(Project.technologies, String).ilike(like),
            )
        )

    projects = query.order_by(
        Project.is_featured.desc(), Project.display_order.asc(), Project.created_at.desc()
    ).all()
    return jsonify({'projects': [p.to_dict(include_details=False) for p in projects]})


@public_bp.get('/api/projects/<slug>')
def get_project_detail(slug: str):
    project = Project.query.filter_by(slug=slug, is_published=True).first()
    if not project:
        return jsonify({'error': 'Project not found.'}), 404
    project.views_count = (project.views_count or 0) + 1
    db.session.commit()
    return jsonify({'project': project.to_dict(include_details=True)})


@public_bp.get('/api/resume')
def get_public_resume():
    resume = Resume.query.filter_by(is_published=True).order_by(Resume.uploaded_at.desc()).first()
    if resume:
        return jsonify({'resume': resume.to_dict(include_private=False)})
    bundled = Path(current_app.config.get('BUNDLED_RESUME_PATH', ''))
    if bundled.is_file():
        return jsonify({
            'resume': {
                'id': 0,
                'original_filename': 'Syed_Sadath_Khadri_CV.pdf',
                'file_size': bundled.stat().st_size,
                'notes': '',
                'is_published': True,
                'uploaded_at': None,
            }
        })
    return jsonify({'resume': None})


@public_bp.get('/api/resume/download')
def download_public_resume():
    as_inline = request.args.get('view', '').lower() in ('1', 'true', 'inline')
    resume = Resume.query.filter_by(is_published=True).order_by(Resume.uploaded_at.desc()).first()
    if resume:
        resumes_dir = Path(current_app.config['UPLOAD_FOLDER']) / 'resumes'
        if (resumes_dir / resume.stored_filename).is_file():
            resp = send_from_directory(
                str(resumes_dir),
                resume.stored_filename,
                mimetype='application/pdf',
                as_attachment=not as_inline,
                download_name=resume.original_filename or 'resume.pdf',
            )
            resp.headers['Cache-Control'] = 'private, no-store'
            return resp
    bundled = Path(current_app.config.get('BUNDLED_RESUME_PATH', ''))
    if bundled.is_file():
        resp = send_from_directory(
            str(bundled.parent),
            bundled.name,
            mimetype='application/pdf',
            as_attachment=not as_inline,
            download_name='Syed_Sadath_Khadri_CV.pdf',
        )
        resp.headers['Cache-Control'] = 'private, no-store'
        return resp
    return jsonify({'error': 'No published resume available.'}), 404


@public_bp.get('/api/uploads/<folder>/<filename>')
def serve_public_upload(folder: str, filename: str):
    if folder not in ALLOWED_EXTENSIONS or folder == 'resumes':
        return jsonify({'error': 'Access denied.'}), 403
    if '/' in filename or '\\' in filename or '..' in filename:
        return jsonify({'error': 'Invalid filename.'}), 400
    for root in (
        current_app.config['UPLOAD_FOLDER'],
        current_app.config.get('STATIC_UPLOAD_FOLDER'),
    ):
        if not root:
            continue
        target_dir = Path(root) / folder
        if (target_dir / filename).is_file():
            resp = send_from_directory(str(target_dir), filename)
            resp.headers['Cache-Control'] = 'public, max-age=604800, immutable'
            return resp
    return jsonify({'error': 'File not found.'}), 404


@public_bp.post('/api/contact')
def submit_contact():
    data = request.get_json(silent=True) or {}

    if data.get('website_hp'):
        return jsonify({'message': 'Message received. Thank you for reaching out.'}), 201

    client_ip = request.headers.get('X-Forwarded-For', request.remote_addr or '').split(',')[0].strip()
    if not check_rate_limit(f'contact:{hash_ip(client_ip)}', max_requests=5, window_seconds=600):
        return jsonify({'error': 'Too many messages sent recently. Please try again later.'}), 429

    name = clean_str(data.get('name'), 120)
    email = clean_str(data.get('email'), 180)
    subject = clean_str(data.get('subject'), 200)
    message = clean_str(data.get('message'), 5000)

    errors = {}
    if len(name) < 2:
        errors['name'] = 'Please enter your name (at least 2 characters).'
    if not is_valid_email(email):
        errors['email'] = 'Please enter a valid email address.'
    if len(subject) < 3:
        errors['subject'] = 'Please enter a subject (at least 3 characters).'
    if len(message) < 10:
        errors['message'] = 'Please enter a message (at least 10 characters).'
    if errors:
        return jsonify({'error': 'Please fix the highlighted fields.', 'fields': errors}), 400

    entry = ContactMessage(
        name=name,
        email=email,
        subject=subject,
        message=message,
        status='unread',
        ip_hash=hash_ip(client_ip),
        user_agent=clean_str(request.headers.get('User-Agent'), 250),
    )
    db.session.add(entry)
    db.session.commit()

    profile = Profile.query.first()
    owner_email = profile.email if profile and profile.email else ''
    notified = send_contact_notification(entry, owner_email)
    if notified:
        entry.email_notified = True
        db.session.commit()

    return jsonify({'message': 'Thank you — your message has been sent successfully.'}), 201


@public_bp.get('/sitemap.xml')
def sitemap_xml():
    base = current_app.config.get('PUBLIC_SITE_URL', 'http://localhost:5173')
    projects = Project.query.filter_by(is_published=True).order_by(Project.updated_at.desc()).all()
    urls = [f'{base}/', f'{base}/projects'] + [f'{base}/projects/{p.slug}' for p in projects]
    xml_entries = '\n'.join(f'  <url><loc>{escape(u)}</loc></url>' for u in urls)
    xml = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f'{xml_entries}\n'
        '</urlset>'
    )
    return Response(xml, mimetype='application/xml')
