from datetime import datetime, timezone
from werkzeug.security import generate_password_hash, check_password_hash
from app.extensions import db


def utcnow():
    return datetime.now(timezone.utc)


class AdminUser(db.Model):
    __tablename__ = 'admin_users'

    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(180), unique=True, nullable=False, index=True)
    name = db.Column(db.String(120), nullable=False, default='Portfolio Owner')
    password_hash = db.Column(db.String(256), nullable=False)
    pin_hash = db.Column(db.String(256), nullable=True)
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow, nullable=False)
    last_login_at = db.Column(db.DateTime(timezone=True), nullable=True)

    def set_password(self, password: str) -> None:
        self.password_hash = generate_password_hash(password, method='scrypt')

    def check_password(self, password: str) -> bool:
        return check_password_hash(self.password_hash, password)

    def set_pin(self, pin: str | None) -> None:
        self.pin_hash = generate_password_hash(pin, method='scrypt') if pin else None

    def check_pin(self, pin: str) -> bool:
        if not self.pin_hash:
            return True
        return bool(pin) and check_password_hash(self.pin_hash, pin)

    def to_dict(self):
        return {
            'id': self.id,
            'email': self.email,
            'name': self.name,
            'has_pin': bool(self.pin_hash),
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'last_login_at': self.last_login_at.isoformat() if self.last_login_at else None,
        }


class Profile(db.Model):
    __tablename__ = 'profiles'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False, default='[YOUR NAME]')
    title = db.Column(db.String(180), nullable=False, default='[YOUR PROFESSIONAL TITLE]')
    headline = db.Column(
        db.String(280),
        nullable=False,
        default='Building Intelligent Solutions.\nEngineering What Comes Next.',
    )
    supporting_text = db.Column(
        db.Text,
        nullable=False,
        default=(
            "I'm a technology professional focused on building meaningful digital experiences, "
            'intelligent systems, and practical solutions to real-world problems.'
        ),
    )
    short_statement = db.Column(
        db.Text,
        nullable=False,
        default='[Update this short statement in the Admin Dashboard to describe what you build and solve.]',
    )
    availability_text = db.Column(db.String(120), nullable=False, default='Open to opportunities')
    about_intro = db.Column(db.Text, nullable=False, default='')
    background = db.Column(db.Text, nullable=False, default='')
    technical_interests = db.Column(db.JSON, nullable=False, default=list)
    career_goals = db.Column(db.Text, nullable=False, default='')
    specializations = db.Column(db.JSON, nullable=False, default=list)
    philosophy = db.Column(db.Text, nullable=False, default='')
    profile_image_url = db.Column(db.String(500), nullable=True)

    # Editable statistics (never fabricated)
    stat_projects = db.Column(db.String(40), nullable=False, default='—')
    stat_technologies = db.Column(db.String(40), nullable=False, default='—')
    stat_experience = db.Column(db.String(40), nullable=False, default='—')
    stat_certifications = db.Column(db.String(40), nullable=False, default='—')

    # Contact & social links
    email = db.Column(db.String(180), nullable=False, default='')
    phone = db.Column(db.String(40), nullable=False, default='')
    location = db.Column(db.String(160), nullable=False, default='')
    github_url = db.Column(db.String(500), nullable=False, default='')
    linkedin_url = db.Column(db.String(500), nullable=False, default='')
    twitter_url = db.Column(db.String(500), nullable=False, default='')
    website_url = db.Column(db.String(500), nullable=False, default='')

    # SEO metadata
    seo_title = db.Column(db.String(180), nullable=False, default='')
    seo_description = db.Column(db.String(320), nullable=False, default='')
    og_image_url = db.Column(db.String(500), nullable=True)

    updated_at = db.Column(db.DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'title': self.title,
            'headline': self.headline,
            'supporting_text': self.supporting_text,
            'short_statement': self.short_statement,
            'availability_text': self.availability_text,
            'about_intro': self.about_intro,
            'background': self.background,
            'technical_interests': self.technical_interests or [],
            'career_goals': self.career_goals,
            'specializations': self.specializations or [],
            'philosophy': self.philosophy,
            'profile_image_url': self.profile_image_url,
            'stats': {
                'projects_completed': self.stat_projects,
                'technologies_used': self.stat_technologies,
                'years_experience': self.stat_experience,
                'certifications': self.stat_certifications,
            },
            'stat_projects': self.stat_projects,
            'stat_technologies': self.stat_technologies,
            'stat_experience': self.stat_experience,
            'stat_certifications': self.stat_certifications,
            'email': self.email,
            'phone': self.phone,
            'location': self.location,
            'github_url': self.github_url,
            'linkedin_url': self.linkedin_url,
            'twitter_url': self.twitter_url,
            'website_url': self.website_url,
            'seo_title': self.seo_title,
            'seo_description': self.seo_description,
            'og_image_url': self.og_image_url,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }


class SiteSection(db.Model):
    __tablename__ = 'site_sections'

    id = db.Column(db.Integer, primary_key=True)
    key = db.Column(db.String(60), unique=True, nullable=False, index=True)
    label = db.Column(db.String(100), nullable=False)
    is_visible = db.Column(db.Boolean, nullable=False, default=True)
    display_order = db.Column(db.Integer, nullable=False, default=0)

    def to_dict(self):
        return {
            'id': self.id,
            'key': self.key,
            'label': self.label,
            'is_visible': self.is_visible,
            'display_order': self.display_order,
        }


class Skill(db.Model):
    __tablename__ = 'skills'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    category = db.Column(db.String(80), nullable=False, index=True)
    icon = db.Column(db.String(80), nullable=False, default='Code2')
    proficiency = db.Column(db.String(40), nullable=True, default='')
    display_order = db.Column(db.Integer, nullable=False, default=0)
    is_published = db.Column(db.Boolean, nullable=False, default=True)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'category': self.category,
            'icon': self.icon,
            'proficiency': self.proficiency or '',
            'display_order': self.display_order,
            'is_published': self.is_published,
        }


class Project(db.Model):
    __tablename__ = 'projects'

    id = db.Column(db.Integer, primary_key=True)
    slug = db.Column(db.String(180), unique=True, nullable=False, index=True)
    title = db.Column(db.String(180), nullable=False)
    short_description = db.Column(db.String(400), nullable=False, default='')
    detailed_explanation = db.Column(db.Text, nullable=False, default='')
    cover_image = db.Column(db.String(500), nullable=True)
    technologies = db.Column(db.JSON, nullable=False, default=list)
    category = db.Column(db.String(80), nullable=False, default='Web Development', index=True)

    problem_statement = db.Column(db.Text, nullable=False, default='')
    objectives = db.Column(db.Text, nullable=False, default='')
    methodology = db.Column(db.Text, nullable=False, default='')
    proposed_solution = db.Column(db.Text, nullable=False, default='')
    key_features = db.Column(db.JSON, nullable=False, default=list)
    architecture_images = db.Column(db.JSON, nullable=False, default=list)
    screenshots = db.Column(db.JSON, nullable=False, default=list)
    implementation_details = db.Column(db.Text, nullable=False, default='')
    results_outcomes = db.Column(db.Text, nullable=False, default='')
    document_url = db.Column(db.String(500), nullable=True)

    github_url = db.Column(db.String(500), nullable=True)
    live_url = db.Column(db.String(500), nullable=True)
    status = db.Column(db.String(60), nullable=False, default='Completed')
    project_date = db.Column(db.String(40), nullable=False, default='')

    is_featured = db.Column(db.Boolean, nullable=False, default=False, index=True)
    is_published = db.Column(db.Boolean, nullable=False, default=True, index=True)
    display_order = db.Column(db.Integer, nullable=False, default=0)
    views_count = db.Column(db.Integer, nullable=False, default=0)

    created_at = db.Column(db.DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at = db.Column(db.DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    def to_dict(self, include_details: bool = True):
        data = {
            'id': self.id,
            'slug': self.slug,
            'title': self.title,
            'short_description': self.short_description,
            'cover_image': self.cover_image,
            'technologies': self.technologies or [],
            'category': self.category,
            'github_url': self.github_url or '',
            'live_url': self.live_url or '',
            'status': self.status,
            'project_date': self.project_date,
            'is_featured': self.is_featured,
            'is_published': self.is_published,
            'display_order': self.display_order,
            'views_count': self.views_count,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }
        if include_details:
            data.update({
                'detailed_explanation': self.detailed_explanation,
                'problem_statement': self.problem_statement,
                'objectives': self.objectives,
                'methodology': self.methodology,
                'proposed_solution': self.proposed_solution,
                'key_features': self.key_features or [],
                'architecture_images': self.architecture_images or [],
                'screenshots': self.screenshots or [],
                'implementation_details': self.implementation_details,
                'results_outcomes': self.results_outcomes,
                'document_url': self.document_url or '',
            })
        return data


class Experience(db.Model):
    __tablename__ = 'experiences'

    id = db.Column(db.Integer, primary_key=True)
    organization = db.Column(db.String(160), nullable=False)
    job_title = db.Column(db.String(160), nullable=False)
    employment_type = db.Column(db.String(60), nullable=False, default='Full-time')
    location = db.Column(db.String(120), nullable=False, default='')
    start_date = db.Column(db.String(40), nullable=False)
    end_date = db.Column(db.String(40), nullable=False, default='')
    is_current = db.Column(db.Boolean, nullable=False, default=False)
    description = db.Column(db.Text, nullable=False, default='')
    responsibilities = db.Column(db.JSON, nullable=False, default=list)
    technologies = db.Column(db.JSON, nullable=False, default=list)
    display_order = db.Column(db.Integer, nullable=False, default=0)
    is_published = db.Column(db.Boolean, nullable=False, default=True)

    def to_dict(self):
        return {
            'id': self.id,
            'organization': self.organization,
            'job_title': self.job_title,
            'employment_type': self.employment_type,
            'location': self.location,
            'start_date': self.start_date,
            'end_date': self.end_date,
            'is_current': self.is_current,
            'description': self.description,
            'responsibilities': self.responsibilities or [],
            'technologies': self.technologies or [],
            'display_order': self.display_order,
            'is_published': self.is_published,
        }


class Education(db.Model):
    __tablename__ = 'education'

    id = db.Column(db.Integer, primary_key=True)
    institution = db.Column(db.String(180), nullable=False)
    degree = db.Column(db.String(160), nullable=False)
    field_of_study = db.Column(db.String(160), nullable=False, default='')
    start_year = db.Column(db.String(20), nullable=False)
    graduation_year = db.Column(db.String(20), nullable=False, default='')
    achievements = db.Column(db.JSON, nullable=False, default=list)
    description = db.Column(db.Text, nullable=False, default='')
    display_order = db.Column(db.Integer, nullable=False, default=0)
    is_published = db.Column(db.Boolean, nullable=False, default=True)

    def to_dict(self):
        return {
            'id': self.id,
            'institution': self.institution,
            'degree': self.degree,
            'field_of_study': self.field_of_study,
            'start_year': self.start_year,
            'graduation_year': self.graduation_year,
            'achievements': self.achievements or [],
            'description': self.description,
            'display_order': self.display_order,
            'is_published': self.is_published,
        }


class Certification(db.Model):
    __tablename__ = 'certifications'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    kind = db.Column(db.String(50), nullable=False, default='certification')
    issuer = db.Column(db.String(160), nullable=False, default='')
    issue_date = db.Column(db.String(40), nullable=False, default='')
    description = db.Column(db.Text, nullable=False, default='')
    verification_url = db.Column(db.String(500), nullable=True)
    attachment_url = db.Column(db.String(500), nullable=True)
    attachment_type = db.Column(db.String(20), nullable=True)  # image | pdf
    display_order = db.Column(db.Integer, nullable=False, default=0)
    is_published = db.Column(db.Boolean, nullable=False, default=True)

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'kind': self.kind,
            'issuer': self.issuer,
            'issue_date': self.issue_date,
            'description': self.description,
            'verification_url': self.verification_url or '',
            'attachment_url': self.attachment_url or '',
            'attachment_type': self.attachment_type or '',
            'display_order': self.display_order,
            'is_published': self.is_published,
        }


class Publication(db.Model):
    __tablename__ = 'publications'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(260), nullable=False)
    abstract = db.Column(db.Text, nullable=False, default='')
    publication_venue = db.Column(db.String(200), nullable=False, default='')
    domain = db.Column(db.String(120), nullable=False, default='')
    authors = db.Column(db.String(320), nullable=False, default='')
    publication_date = db.Column(db.String(40), nullable=False, default='')
    doi_url = db.Column(db.String(500), nullable=True)
    pdf_url = db.Column(db.String(500), nullable=True)
    display_order = db.Column(db.Integer, nullable=False, default=0)
    is_published = db.Column(db.Boolean, nullable=False, default=True)

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'abstract': self.abstract,
            'publication_venue': self.publication_venue,
            'domain': self.domain,
            'authors': self.authors,
            'publication_date': self.publication_date,
            'doi_url': self.doi_url or '',
            'pdf_url': self.pdf_url or '',
            'display_order': self.display_order,
            'is_published': self.is_published,
        }


class Resume(db.Model):
    __tablename__ = 'resumes'

    id = db.Column(db.Integer, primary_key=True)
    original_filename = db.Column(db.String(260), nullable=False)
    stored_filename = db.Column(db.String(260), nullable=False, unique=True)
    file_size = db.Column(db.Integer, nullable=False, default=0)
    notes = db.Column(db.String(300), nullable=False, default='')
    is_published = db.Column(db.Boolean, nullable=False, default=False, index=True)
    uploaded_at = db.Column(db.DateTime(timezone=True), default=utcnow, nullable=False)

    def to_dict(self, include_private: bool = False):
        data = {
            'id': self.id,
            'original_filename': self.original_filename,
            'file_size': self.file_size,
            'notes': self.notes,
            'is_published': self.is_published,
            'uploaded_at': self.uploaded_at.isoformat() if self.uploaded_at else None,
        }
        if include_private:
            data['stored_filename'] = self.stored_filename
        return data


class ContactMessage(db.Model):
    __tablename__ = 'contact_messages'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(180), nullable=False, index=True)
    subject = db.Column(db.String(200), nullable=False)
    message = db.Column(db.Text, nullable=False)
    status = db.Column(db.String(30), nullable=False, default='unread', index=True)
    email_notified = db.Column(db.Boolean, nullable=False, default=False)
    reply_text = db.Column(db.Text, nullable=True)
    replied_at = db.Column(db.DateTime(timezone=True), nullable=True)
    ip_hash = db.Column(db.String(64), nullable=True)
    user_agent = db.Column(db.String(260), nullable=True)
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow, nullable=False)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'subject': self.subject,
            'message': self.message,
            'status': self.status,
            'email_notified': bool(self.email_notified),
            'reply_text': self.reply_text or '',
            'replied_at': self.replied_at.isoformat() if self.replied_at else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }
