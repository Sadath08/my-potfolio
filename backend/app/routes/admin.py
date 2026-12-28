from datetime import datetime, timezone
from pathlib import Path
from flask import Blueprint, jsonify, request, send_from_directory, current_app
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
from app.utils.security import require_admin
from app.utils.validators import (
    slugify,
    clean_str,
    clean_str_list,
    clean_url_list,
    is_safe_url,
    safe_int,
)
from app.utils.uploads import save_uploaded_file, remove_uploaded_file
from app.services.mailer import send_admin_reply_email, smtp_configured

admin_bp = Blueprint('admin', __name__, url_prefix='/api/admin')


def _apply_text_fields(obj, data: dict, field_limits: dict[str, int]) -> None:
    for field, limit in field_limits.items():
        if field in data:
            setattr(obj, field, clean_str(data[field], limit))


def _apply_url_fields(obj, data: dict, fields: tuple[str, ...]) -> str | None:
    for field in fields:
        if field in data:
            val = clean_str(data[field], 500)
            if not is_safe_url(val, allow_empty=True, allow_relative=True):
                return f'Invalid URL for {field}.'
            setattr(obj, field, val)
    return None


def _unique_slug(base_text: str, exclude_id: int | None = None) -> str:
    base = slugify(base_text)
    slug = base
    counter = 2
    while True:
        q = Project.query.filter_by(slug=slug)
        if exclude_id is not None:
            q = q.filter(Project.id != exclude_id)
        if q.first() is None:
            return slug
        slug = f'{base}-{counter}'
        counter += 1


# ──────────────────── Overview / Analytics ────────────────────
@admin_bp.get('/overview')
@require_admin
def overview():
    total_views = db.session.query(db.func.coalesce(db.func.sum(Project.views_count), 0)).scalar()
    published_resume = Resume.query.filter_by(is_published=True).first()
    recent_messages = ContactMessage.query.order_by(ContactMessage.created_at.desc()).limit(5).all()
    recent_projects = Project.query.order_by(Project.updated_at.desc()).limit(5).all()

    return jsonify({
        'stats': {
            'total_projects': Project.query.count(),
            'published_projects': Project.query.filter_by(is_published=True).count(),
            'featured_projects': Project.query.filter_by(is_featured=True).count(),
            'total_skills': Skill.query.count(),
            'total_experience': Experience.query.count(),
            'total_education': Education.query.count(),
            'total_certifications': Certification.query.count(),
            'total_publications': Publication.query.count(),
            'total_messages': ContactMessage.query.count(),
            'unread_messages': ContactMessage.query.filter_by(status='unread').count(),
            'total_views': int(total_views or 0),
            'has_published_resume': published_resume is not None,
        },
        'recent_messages': [m.to_dict() for m in recent_messages],
        'recent_projects': [p.to_dict(include_details=False) for p in recent_projects],
    })


# ──────────────────── Generic File Upload ────────────────────
@admin_bp.post('/upload')
@require_admin
def upload_asset():
    folder = (request.form.get('folder') or 'images').strip().lower()
    if folder == 'resumes':
        return jsonify({'error': 'Use /api/admin/resumes to upload resumes.'}), 400
    meta, error = save_uploaded_file(request.files.get('file'), folder)
    if error:
        return jsonify({'error': error}), 400
    return jsonify({'asset': meta}), 201


# ──────────────────── Profile ────────────────────
PROFILE_TEXT_FIELDS = {
    'name': 120, 'title': 180, 'headline': 280, 'supporting_text': 2000,
    'short_statement': 1000, 'availability_text': 120, 'about_intro': 3000,
    'background': 4000, 'career_goals': 2000, 'philosophy': 2000,
    'stat_projects': 40, 'stat_technologies': 40, 'stat_experience': 40,
    'stat_certifications': 40, 'email': 180, 'phone': 40, 'location': 160,
    'seo_title': 180, 'seo_description': 320,
}
PROFILE_URL_FIELDS = (
    'github_url', 'linkedin_url', 'twitter_url', 'website_url', 'profile_image_url', 'og_image_url',
)


@admin_bp.get('/profile')
@require_admin
def get_profile():
    profile = Profile.query.first()
    return jsonify({'profile': profile.to_dict() if profile else None})


@admin_bp.put('/profile')
@require_admin
def update_profile():
    profile = Profile.query.first()
    if not profile:
        profile = Profile()
        db.session.add(profile)
    data = request.get_json(silent=True) or {}

    _apply_text_fields(profile, data, PROFILE_TEXT_FIELDS)
    err = _apply_url_fields(profile, data, PROFILE_URL_FIELDS)
    if err:
        return jsonify({'error': err}), 400

    if 'technical_interests' in data:
        profile.technical_interests = clean_str_list(data['technical_interests'], max_items=30)
    if 'specializations' in data:
        profile.specializations = clean_str_list(data['specializations'], max_items=30)

    db.session.commit()
    return jsonify({'profile': profile.to_dict(), 'message': 'Profile updated successfully.'})


# ──────────────────── Site Sections Visibility ────────────────────
@admin_bp.get('/sections')
@require_admin
def list_sections():
    sections = SiteSection.query.order_by(SiteSection.display_order.asc(), SiteSection.id.asc()).all()
    return jsonify({'sections': [s.to_dict() for s in sections]})


@admin_bp.put('/sections')
@require_admin
def update_sections():
    items = (request.get_json(silent=True) or {}).get('sections')
    if not isinstance(items, list):
        return jsonify({'error': 'sections array is required.'}), 400
    for idx, item in enumerate(items):
        sec = db.session.get(SiteSection, item.get('id'))
        if not sec:
            continue
        if 'is_visible' in item:
            sec.is_visible = bool(item['is_visible'])
        if 'label' in item and clean_str(item['label'], 100):
            sec.label = clean_str(item['label'], 100)
        sec.display_order = safe_int(item.get('display_order'), idx + 1)
    db.session.commit()
    sections = SiteSection.query.order_by(SiteSection.display_order.asc(), SiteSection.id.asc()).all()
    return jsonify({'sections': [s.to_dict() for s in sections], 'message': 'Sections updated.'})


# ──────────────────── Projects ────────────────────
PROJECT_TEXT_FIELDS = {
    'short_description': 400, 'detailed_explanation': 12000, 'category': 80,
    'problem_statement': 5000, 'objectives': 5000, 'methodology': 5000,
    'proposed_solution': 5000, 'implementation_details': 8000,
    'results_outcomes': 5000, 'status': 60, 'project_date': 40,
}


def _apply_project_data(project: Project, data: dict, is_new: bool = False) -> str | None:
    title = clean_str(data.get('title'), 180) if 'title' in data or is_new else project.title
    if not title:
        return 'Project title is required.'
    project.title = title

    if is_new or (data.get('slug') and data['slug'] != project.slug):
        project.slug = _unique_slug(data.get('slug') or title, exclude_id=None if is_new else project.id)

    _apply_text_fields(project, data, PROJECT_TEXT_FIELDS)
    err = _apply_url_fields(project, data, ('cover_image', 'document_url', 'github_url', 'live_url'))
    if err:
        return err

    if 'technologies' in data:
        project.technologies = clean_str_list(data['technologies'], max_items=40, max_len=60, split_on_comma=True)
    if 'key_features' in data:
        project.key_features = clean_str_list(data['key_features'], max_items=40, max_len=240)
    if 'architecture_images' in data:
        project.architecture_images = clean_url_list(data['architecture_images'], max_items=15)
    if 'screenshots' in data:
        project.screenshots = clean_url_list(data['screenshots'], max_items=20)
    if 'is_featured' in data:
        project.is_featured = bool(data['is_featured'])
    if 'is_published' in data:
        project.is_published = bool(data['is_published'])
    if 'display_order' in data:
        project.display_order = safe_int(data['display_order'], project.display_order or 0)
    return None


@admin_bp.get('/projects')
@require_admin
def list_admin_projects():
    projects = Project.query.order_by(Project.display_order.asc(), Project.created_at.desc()).all()
    return jsonify({'projects': [p.to_dict(include_details=True) for p in projects]})


@admin_bp.post('/projects')
@require_admin
def create_project():
    data = request.get_json(silent=True) or {}
    project = Project()
    err = _apply_project_data(project, data, is_new=True)
    if err:
        return jsonify({'error': err}), 400
    if 'display_order' not in data:
        max_order = db.session.query(db.func.coalesce(db.func.max(Project.display_order), 0)).scalar()
        project.display_order = int(max_order) + 1
    db.session.add(project)
    db.session.commit()
    return jsonify({'project': project.to_dict(include_details=True), 'message': 'Project created.'}), 201


@admin_bp.put('/projects/<int:project_id>')
@require_admin
def update_project(project_id: int):
    project = db.get_or_404(Project, project_id)
    err = _apply_project_data(project, request.get_json(silent=True) or {}, is_new=False)
    if err:
        return jsonify({'error': err}), 400
    db.session.commit()
    return jsonify({'project': project.to_dict(include_details=True), 'message': 'Project updated.'})


@admin_bp.delete('/projects/<int:project_id>')
@require_admin
def delete_project(project_id: int):
    project = db.get_or_404(Project, project_id)
    db.session.delete(project)
    db.session.commit()
    return jsonify({'message': 'Project deleted.'})


@admin_bp.put('/projects/reorder')
@require_admin
def reorder_projects():
    ids = (request.get_json(silent=True) or {}).get('order')
    if not isinstance(ids, list):
        return jsonify({'error': 'order array is required.'}), 400
    for idx, pid in enumerate(ids):
        proj = db.session.get(Project, pid)
        if proj:
            proj.display_order = idx + 1
    db.session.commit()
    return jsonify({'message': 'Project order saved.'})


# ──────────────────── Skills ────────────────────
@admin_bp.get('/skills')
@require_admin
def list_admin_skills():
    skills = Skill.query.order_by(Skill.category.asc(), Skill.display_order.asc(), Skill.id.asc()).all()
    return jsonify({'skills': [s.to_dict() for s in skills]})


@admin_bp.post('/skills')
@require_admin
def create_skill():
    data = request.get_json(silent=True) or {}
    name, category = clean_str(data.get('name'), 100), clean_str(data.get('category'), 80)
    if not name or not category:
        return jsonify({'error': 'Skill name and category are required.'}), 400
    skill = Skill(
        name=name,
        category=category,
        icon=clean_str(data.get('icon'), 80) or 'Code2',
        proficiency=clean_str(data.get('proficiency'), 40),
        display_order=safe_int(data.get('display_order'), 0),
        is_published=bool(data.get('is_published', True)),
    )
    db.session.add(skill)
    db.session.commit()
    return jsonify({'skill': skill.to_dict(), 'message': 'Skill added.'}), 201


@admin_bp.put('/skills/<int:skill_id>')
@require_admin
def update_skill(skill_id: int):
    skill = db.get_or_404(Skill, skill_id)
    data = request.get_json(silent=True) or {}
    if 'name' in data:
        val = clean_str(data['name'], 100)
        if not val:
            return jsonify({'error': 'Skill name cannot be empty.'}), 400
        skill.name = val
    if 'category' in data:
        val = clean_str(data['category'], 80)
        if not val:
            return jsonify({'error': 'Category cannot be empty.'}), 400
        skill.category = val
    if 'icon' in data:
        skill.icon = clean_str(data['icon'], 80) or 'Code2'
    if 'proficiency' in data:
        skill.proficiency = clean_str(data['proficiency'], 40)
    if 'display_order' in data:
        skill.display_order = safe_int(data['display_order'], skill.display_order)
    if 'is_published' in data:
        skill.is_published = bool(data['is_published'])
    db.session.commit()
    return jsonify({'skill': skill.to_dict(), 'message': 'Skill updated.'})


@admin_bp.delete('/skills/<int:skill_id>')
@require_admin
def delete_skill(skill_id: int):
    db.session.delete(db.get_or_404(Skill, skill_id))
    db.session.commit()
    return jsonify({'message': 'Skill deleted.'})


# ──────────────────── Experience ────────────────────
EXPERIENCE_FIELDS = {
    'organization': 160, 'job_title': 160, 'employment_type': 60,
    'location': 120, 'start_date': 40, 'end_date': 40, 'description': 3000,
}


@admin_bp.get('/experience')
@require_admin
def list_admin_experience():
    rows = Experience.query.order_by(Experience.display_order.asc(), Experience.id.desc()).all()
    return jsonify({'experiences': [r.to_dict() for r in rows]})


@admin_bp.post('/experience')
@require_admin
def create_experience():
    data = request.get_json(silent=True) or {}
    if not clean_str(data.get('organization'), 160) or not clean_str(data.get('job_title'), 160) or not clean_str(data.get('start_date'), 40):
        return jsonify({'error': 'Organization, job title, and start date are required.'}), 400
    exp = Experience(
        employment_type=clean_str(data.get('employment_type'), 60) or 'Full-time',
        is_current=bool(data.get('is_current', False)),
        responsibilities=clean_str_list(data.get('responsibilities'), max_items=30, max_len=300),
        technologies=clean_str_list(data.get('technologies'), max_items=30, max_len=60, split_on_comma=True),
        display_order=safe_int(data.get('display_order'), 0),
        is_published=bool(data.get('is_published', True)),
    )
    _apply_text_fields(exp, data, EXPERIENCE_FIELDS)
    db.session.add(exp)
    db.session.commit()
    return jsonify({'experience': exp.to_dict(), 'message': 'Experience added.'}), 201


@admin_bp.put('/experience/<int:exp_id>')
@require_admin
def update_experience(exp_id: int):
    exp = db.get_or_404(Experience, exp_id)
    data = request.get_json(silent=True) or {}
    _apply_text_fields(exp, data, EXPERIENCE_FIELDS)
    if not exp.organization or not exp.job_title or not exp.start_date:
        return jsonify({'error': 'Organization, job title, and start date cannot be empty.'}), 400
    if 'is_current' in data:
        exp.is_current = bool(data['is_current'])
    if 'responsibilities' in data:
        exp.responsibilities = clean_str_list(data['responsibilities'], max_items=30, max_len=300)
    if 'technologies' in data:
        exp.technologies = clean_str_list(data['technologies'], max_items=30, max_len=60, split_on_comma=True)
    if 'display_order' in data:
        exp.display_order = safe_int(data['display_order'], exp.display_order)
    if 'is_published' in data:
        exp.is_published = bool(data['is_published'])
    db.session.commit()
    return jsonify({'experience': exp.to_dict(), 'message': 'Experience updated.'})


@admin_bp.delete('/experience/<int:exp_id>')
@require_admin
def delete_experience(exp_id: int):
    db.session.delete(db.get_or_404(Experience, exp_id))
    db.session.commit()
    return jsonify({'message': 'Experience deleted.'})


# ──────────────────── Education ────────────────────
EDUCATION_FIELDS = {
    'institution': 180, 'degree': 160, 'field_of_study': 160,
    'start_year': 20, 'graduation_year': 20, 'description': 2000,
}


@admin_bp.get('/education')
@require_admin
def list_admin_education():
    rows = Education.query.order_by(Education.display_order.asc(), Education.id.desc()).all()
    return jsonify({'education': [r.to_dict() for r in rows]})


@admin_bp.post('/education')
@require_admin
def create_education():
    data = request.get_json(silent=True) or {}
    if not clean_str(data.get('institution'), 180) or not clean_str(data.get('degree'), 160) or not clean_str(data.get('start_year'), 20):
        return jsonify({'error': 'Institution, degree, and start year are required.'}), 400
    edu = Education(
        achievements=clean_str_list(data.get('achievements'), max_items=20, max_len=240),
        display_order=safe_int(data.get('display_order'), 0),
        is_published=bool(data.get('is_published', True)),
    )
    _apply_text_fields(edu, data, EDUCATION_FIELDS)
    db.session.add(edu)
    db.session.commit()
    return jsonify({'education': edu.to_dict(), 'message': 'Education added.'}), 201


@admin_bp.put('/education/<int:edu_id>')
@require_admin
def update_education(edu_id: int):
    edu = db.get_or_404(Education, edu_id)
    data = request.get_json(silent=True) or {}
    _apply_text_fields(edu, data, EDUCATION_FIELDS)
    if not edu.institution or not edu.degree or not edu.start_year:
        return jsonify({'error': 'Institution, degree, and start year cannot be empty.'}), 400
    if 'achievements' in data:
        edu.achievements = clean_str_list(data['achievements'], max_items=20, max_len=240)
    if 'display_order' in data:
        edu.display_order = safe_int(data['display_order'], edu.display_order)
    if 'is_published' in data:
        edu.is_published = bool(data['is_published'])
    db.session.commit()
    return jsonify({'education': edu.to_dict(), 'message': 'Education updated.'})


@admin_bp.delete('/education/<int:edu_id>')
@require_admin
def delete_education(edu_id: int):
    db.session.delete(db.get_or_404(Education, edu_id))
    db.session.commit()
    return jsonify({'message': 'Education deleted.'})


# ──────────────────── Certifications & Achievements ────────────────────
CERT_FIELDS = {
    'title': 200, 'kind': 50, 'issuer': 160, 'issue_date': 40,
    'description': 2000, 'attachment_type': 20,
}


@admin_bp.get('/certifications')
@require_admin
def list_admin_certifications():
    rows = Certification.query.order_by(Certification.display_order.asc(), Certification.id.desc()).all()
    return jsonify({'certifications': [r.to_dict() for r in rows]})


@admin_bp.post('/certifications')
@require_admin
def create_certification():
    data = request.get_json(silent=True) or {}
    if not clean_str(data.get('title'), 200):
        return jsonify({'error': 'Title is required.'}), 400
    cert = Certification(
        kind=clean_str(data.get('kind'), 50) or 'certification',
        display_order=safe_int(data.get('display_order'), 0),
        is_published=bool(data.get('is_published', True)),
    )
    _apply_text_fields(cert, data, CERT_FIELDS)
    err = _apply_url_fields(cert, data, ('verification_url', 'attachment_url'))
    if err:
        return jsonify({'error': err}), 400
    db.session.add(cert)
    db.session.commit()
    return jsonify({'certification': cert.to_dict(), 'message': 'Certification added.'}), 201


@admin_bp.put('/certifications/<int:cert_id>')
@require_admin
def update_certification(cert_id: int):
    cert = db.get_or_404(Certification, cert_id)
    data = request.get_json(silent=True) or {}
    _apply_text_fields(cert, data, CERT_FIELDS)
    if not cert.title:
        return jsonify({'error': 'Title cannot be empty.'}), 400
    err = _apply_url_fields(cert, data, ('verification_url', 'attachment_url'))
    if err:
        return jsonify({'error': err}), 400
    if 'display_order' in data:
        cert.display_order = safe_int(data['display_order'], cert.display_order)
    if 'is_published' in data:
        cert.is_published = bool(data['is_published'])
    db.session.commit()
    return jsonify({'certification': cert.to_dict(), 'message': 'Certification updated.'})


@admin_bp.delete('/certifications/<int:cert_id>')
@require_admin
def delete_certification(cert_id: int):
    db.session.delete(db.get_or_404(Certification, cert_id))
    db.session.commit()
    return jsonify({'message': 'Certification deleted.'})


# ──────────────────── Research & Publications ────────────────────
PUB_FIELDS = {
    'title': 260, 'abstract': 6000, 'publication_venue': 200,
    'domain': 120, 'authors': 320, 'publication_date': 40,
}


@admin_bp.get('/publications')
@require_admin
def list_admin_publications():
    rows = Publication.query.order_by(Publication.display_order.asc(), Publication.id.desc()).all()
    return jsonify({'publications': [r.to_dict() for r in rows]})


@admin_bp.post('/publications')
@require_admin
def create_publication():
    data = request.get_json(silent=True) or {}
    if not clean_str(data.get('title'), 260):
        return jsonify({'error': 'Publication title is required.'}), 400
    pub = Publication(
        display_order=safe_int(data.get('display_order'), 0),
        is_published=bool(data.get('is_published', True)),
    )
    _apply_text_fields(pub, data, PUB_FIELDS)
    err = _apply_url_fields(pub, data, ('doi_url', 'pdf_url'))
    if err:
        return jsonify({'error': err}), 400
    db.session.add(pub)
    db.session.commit()
    return jsonify({'publication': pub.to_dict(), 'message': 'Publication added.'}), 201


@admin_bp.put('/publications/<int:pub_id>')
@require_admin
def update_publication(pub_id: int):
    pub = db.get_or_404(Publication, pub_id)
    data = request.get_json(silent=True) or {}
    _apply_text_fields(pub, data, PUB_FIELDS)
    if not pub.title:
        return jsonify({'error': 'Publication title cannot be empty.'}), 400
    err = _apply_url_fields(pub, data, ('doi_url', 'pdf_url'))
    if err:
        return jsonify({'error': err}), 400
    if 'display_order' in data:
        pub.display_order = safe_int(data['display_order'], pub.display_order)
    if 'is_published' in data:
        pub.is_published = bool(data['is_published'])
    db.session.commit()
    return jsonify({'publication': pub.to_dict(), 'message': 'Publication updated.'})


@admin_bp.delete('/publications/<int:pub_id>')
@require_admin
def delete_publication(pub_id: int):
    db.session.delete(db.get_or_404(Publication, pub_id))
    db.session.commit()
    return jsonify({'message': 'Publication deleted.'})


# ──────────────────── Resumes (versioned, private by default) ────────────────────
@admin_bp.get('/resumes')
@require_admin
def list_resumes():
    rows = Resume.query.order_by(Resume.uploaded_at.desc()).all()
    return jsonify({'resumes': [r.to_dict(include_private=True) for r in rows]})


@admin_bp.post('/resumes')
@require_admin
def upload_resume():
    meta, error = save_uploaded_file(request.files.get('file'), 'resumes')
    if error:
        return jsonify({'error': error}), 400

    publish_now = request.form.get('is_published', 'true').lower() in ('true', '1', 'yes')
    if publish_now:
        Resume.query.update({Resume.is_published: False})

    resume = Resume(
        original_filename=meta['original_filename'],
        stored_filename=meta['stored_filename'],
        file_size=meta['file_size'],
        notes=clean_str(request.form.get('notes'), 300),
        is_published=publish_now,
    )
    db.session.add(resume)
    db.session.commit()
    return jsonify({'resume': resume.to_dict(include_private=True), 'message': 'Resume uploaded.'}), 201


@admin_bp.put('/resumes/<int:resume_id>/publish')
@require_admin
def publish_resume(resume_id: int):
    resume = db.get_or_404(Resume, resume_id)
    Resume.query.update({Resume.is_published: False})
    resume.is_published = True
    db.session.commit()
    return jsonify({'resume': resume.to_dict(include_private=True), 'message': 'Resume published.'})


@admin_bp.get('/resumes/<int:resume_id>/download')
@require_admin
def download_admin_resume(resume_id: int):
    resume = db.get_or_404(Resume, resume_id)
    resumes_dir = Path(current_app.config['UPLOAD_FOLDER']) / 'resumes'
    resp = send_from_directory(
        str(resumes_dir),
        resume.stored_filename,
        mimetype='application/pdf',
        as_attachment=request.args.get('view', '').lower() not in ('1', 'true', 'inline'),
        download_name=resume.original_filename or 'resume.pdf',
    )
    resp.headers['Cache-Control'] = 'private, no-store'
    return resp


@admin_bp.delete('/resumes/<int:resume_id>')
@require_admin
def delete_resume(resume_id: int):
    resume = db.get_or_404(Resume, resume_id)
    stored = resume.stored_filename
    db.session.delete(resume)
    db.session.commit()
    remove_uploaded_file('resumes', stored)
    return jsonify({'message': 'Resume version deleted.'})


# ──────────────────── Contact Messages ────────────────────
@admin_bp.get('/messages')
@require_admin
def list_messages():
    status = request.args.get('status', '').strip().lower()
    query = ContactMessage.query
    if status in ('unread', 'read', 'replied', 'archived'):
        query = query.filter_by(status=status)
    rows = query.order_by(ContactMessage.created_at.desc()).all()
    return jsonify({
        'messages': [m.to_dict() for m in rows],
        'email_configured': smtp_configured(),
    })


@admin_bp.post('/messages/<int:msg_id>/reply')
@require_admin
def reply_to_message(msg_id: int):
    msg = db.get_or_404(ContactMessage, msg_id)
    reply_text = clean_str((request.get_json(silent=True) or {}).get('reply_text'), 5000)
    if len(reply_text) < 2:
        return jsonify({'error': 'Please enter a reply message.'}), 400

    profile = Profile.query.first()
    sender_name = profile.name if profile and profile.name else 'Syed Sadath Khadri'
    owner_email = profile.email if profile and profile.email else ''

    emailed, email_error = send_admin_reply_email(msg, reply_text, sender_name, owner_email)

    msg.reply_text = reply_text
    msg.replied_at = datetime.now(timezone.utc)
    msg.status = 'replied'
    db.session.commit()

    notice = (
        f'Reply sent to {msg.email} and saved in inbox.'
        if emailed
        else 'Reply saved in inbox. Configure SMTP in environment variables to send emails directly.'
    )
    return jsonify({
        'message_item': msg.to_dict(),
        'emailed': emailed,
        'email_error': email_error if not emailed else None,
        'message': notice,
    })


@admin_bp.put('/messages/<int:msg_id>')
@require_admin
def update_message_status(msg_id: int):
    msg = db.get_or_404(ContactMessage, msg_id)
    new_status = clean_str((request.get_json(silent=True) or {}).get('status'), 30).lower()
    if new_status not in ('unread', 'read', 'replied', 'archived'):
        return jsonify({'error': 'Invalid status.'}), 400
    msg.status = new_status
    db.session.commit()
    return jsonify({'message_item': msg.to_dict(), 'message': 'Message status updated.'})


@admin_bp.delete('/messages/<int:msg_id>')
@require_admin
def delete_message(msg_id: int):
    db.session.delete(db.get_or_404(ContactMessage, msg_id))
    db.session.commit()
    return jsonify({'message': 'Message deleted.'})
