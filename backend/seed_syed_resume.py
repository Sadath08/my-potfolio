"""Idempotent script to update the existing SQLite database with Syed Sadath Khadri's
authentic resume data while preserving any admin accounts, messages, or uploaded resumes.
"""
from app import create_app, _ensure_sqlite_columns
from app.extensions import db
from app.models import (
    Certification,
    Education,
    Experience,
    Profile,
    Project,
    SiteSection,
    Skill,
)
from app.services.seed import (
    DEFAULT_SECTIONS,
    SYED_ACHIEVEMENTS,
    SYED_EDUCATION,
    SYED_EXPERIENCE,
    SYED_PROFILE,
    SYED_PROJECTS,
    SYED_SKILLS,
)


def sync_syed_resume_data():
    app = create_app()
    with app.app_context():
        _ensure_sqlite_columns()

        # 1. Update Profile with Syed's authentic resume info
        profile = Profile.query.first()
        if profile is None:
            profile = Profile(**SYED_PROFILE)
            db.session.add(profile)
        else:
            for key, val in SYED_PROFILE.items():
                setattr(profile, key, val)

        # 2. Update section labels & optimal story order (hide empty Publications by default)
        for key, label, is_visible, order in DEFAULT_SECTIONS:
            sec = SiteSection.query.filter_by(key=key).first()
            if sec:
                sec.label = label
                sec.display_order = order
                if key == 'publications':
                    sec.is_visible = False
            else:
                db.session.add(
                    SiteSection(key=key, label=label, is_visible=is_visible, display_order=order)
                )

        # 3. Replace starter skills with Syed's complete resume skill inventory
        Skill.query.delete()
        for name, category, icon, prof, order in SYED_SKILLS:
            db.session.add(
                Skill(
                    name=name,
                    category=category,
                    icon=icon,
                    proficiency=prof,
                    display_order=order,
                    is_published=True,
                )
            )

        # 4. Remove only the placeholder sample project, then upsert Syed's 4 real projects
        sample = Project.query.filter_by(slug='sample-portfolio-platform').first()
        if sample:
            db.session.delete(sample)

        for pdata in SYED_PROJECTS:
            existing = Project.query.filter_by(slug=pdata['slug']).first()
            if existing:
                for k, v in pdata.items():
                    setattr(existing, k, v)
            else:
                db.session.add(Project(**pdata))

        # 5. Upsert Experience entries (matching by organization + job_title)
        for edata in SYED_EXPERIENCE:
            existing = Experience.query.filter_by(
                organization=edata['organization'], job_title=edata['job_title']
            ).first()
            if existing:
                for k, v in edata.items():
                    setattr(existing, k, v)
            else:
                db.session.add(Experience(**edata))

        # 6. Upsert Education
        for edu_data in SYED_EDUCATION:
            existing = Education.query.filter_by(
                institution=edu_data['institution'], degree=edu_data['degree']
            ).first()
            if existing:
                for k, v in edu_data.items():
                    setattr(existing, k, v)
            else:
                db.session.add(Education(**edu_data))

        # 7. Upsert Achievements
        for ach in SYED_ACHIEVEMENTS:
            existing = Certification.query.filter_by(title=ach['title']).first()
            if existing:
                for k, v in ach.items():
                    setattr(existing, k, v)
            else:
                db.session.add(Certification(**ach))

        db.session.commit()
        print('Synced Syed Sadath Khadri resume data successfully.')
        print(f'  Profile: {Profile.query.first().name}')
        print(f'  Skills: {Skill.query.count()}')
        print(f'  Projects: {Project.query.count()}')
        print(f'  Experience: {Experience.query.count()}')
        print(f'  Education: {Education.query.count()}')
        print(f'  Achievements: {Certification.query.count()}')


if __name__ == '__main__':
    sync_syed_resume_data()
