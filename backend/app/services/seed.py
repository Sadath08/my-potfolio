import os
from app.extensions import db
from app.models import (
    AdminUser,
    Certification,
    Education,
    Experience,
    Profile,
    Project,
    SiteSection,
    Skill,
)


DEFAULT_SECTIONS = [
    ('hero', 'Hero', True, 1),
    ('about', 'About', True, 2),
    ('experience', 'Experience', True, 3),
    ('projects', 'Featured Projects', True, 4),
    ('skills', 'Skills', True, 5),
    ('education', 'Education', True, 6),
    ('certifications', 'Achievements & Awards', True, 7),
    ('publications', 'Research & Publications', False, 8),
    ('resume', 'Resume', True, 9),
    ('contact', 'Contact', True, 10),
]

SYED_PROFILE = {
    'name': 'SYED SADATH KHADRI',
    'title': 'AI Engineer & Full-Stack Developer',
    'headline': "Engineering Intelligence.\nBuilding What's Next.",
    'supporting_text': (
        "I'm an AI Engineer and Full-Stack Developer passionate about building intelligent "
        'applications, scalable backend systems, and technology that solves real-world problems.'
    ),
    'short_statement': (
        'Computer Science graduate and AI Engineer with hands-on experience in artificial '
        'intelligence, full-stack development, and database management.'
    ),
    'availability_text': 'INDIA',
    'profile_image_url': '/profile.png',
    'about_intro': (
        'Computer Science graduate and AI Engineer with hands-on experience in artificial '
        'intelligence, full-stack development, and database management. Experienced in building '
        'AI-powered applications, integrating large language models, developing RESTful APIs, '
        'and implementing scalable backend solutions.'
    ),
    'background': (
        'I hold a B.E. in Computer Science and Engineering from Cauvery Institute of Technology '
        '(CGPA: 8.09 / 10). At Snipe Tech Pvt. Ltd. in Bengaluru, I have worked across both '
        'full-stack software development and production AI engineering—shipping FastAPI inference '
        'pipelines, integrating NLP and Transformer models, containerizing services with Docker, '
        'and implementing secure, maintainable REST APIs.\n\n'
        'My focus spans large language models, retrieval-augmented generation (RAG), adaptive '
        'learning platforms, automated code analysis, and robust relational/NoSQL database design.'
    ),
    'technical_interests': [
        'Artificial Intelligence',
        'Large Language Models',
        'Natural Language Processing',
        'Retrieval-Augmented Generation (RAG)',
        'Backend Engineering',
        'Full-Stack Development',
        'Database Management',
        'Application Deployment',
    ],
    'career_goals': (
        'Building reliable AI-powered products and scalable backend architectures that bridge '
        'research capabilities with dependable real-world engineering.'
    ),
    'specializations': [
        'AI Engineering & LLM Integration',
        'Full-Stack Web Development (React, FastAPI, Flask)',
        'NLP, Transformers & RAG Pipelines',
        'PostgreSQL, MongoDB & Database Design',
        'Docker Containerization & CI/CD Workflows',
        'Application Security & Secure Coding Practices',
    ],
    'philosophy': (
        'Engineer systems that are intelligent in capability, disciplined in architecture, '
        'secure by default, and effortless to interact with.'
    ),
    'stat_projects': '4',
    'stat_technologies': '35+',
    'stat_experience': 'Snipe Tech',
    'stat_certifications': '2 Awards',
    'email': 'sadaths640@gmail.com',
    'phone': '+91 9148464976',
    'location': 'Mysuru, Karnataka, India',
    'github_url': 'https://github.com/Sadath08',
    'linkedin_url': 'https://linkedin.com/in/syed-sadath',
    'twitter_url': '',
    'website_url': '',
    'seo_title': 'Syed Sadath Khadri — AI Engineer & Full-Stack Developer',
    'seo_description': (
        'Portfolio of Syed Sadath Khadri — AI Engineer & Full-Stack Developer based in Mysuru, '
        'Karnataka, India. Specializing in LLMs, RAG, FastAPI, Flask, React, and scalable systems.'
    ),
}

SYED_SKILLS = [
    # Programming
    ('Python', 'Programming Languages', 'Terminal', '', 1),
    ('JavaScript', 'Programming Languages', 'Braces', '', 2),
    ('SQL', 'Programming Languages', 'Database', '', 3),
    ('Java', 'Programming Languages', 'FileCode2', '', 4),
    # Backend
    ('FastAPI', 'Backend Development', 'Server', '', 1),
    ('Flask', 'Backend Development', 'Server', '', 2),
    ('Django', 'Backend Development', 'Layers', '', 3),
    ('REST APIs', 'Backend Development', 'Network', '', 4),
    ('Microservices', 'Backend Development', 'Cpu', '', 5),
    ('Secure Authentication', 'Backend Development', 'Lock', '', 6),
    # Frontend
    ('React.js', 'Frontend Development', 'Atom', '', 1),
    ('HTML', 'Frontend Development', 'Code2', '', 2),
    ('CSS', 'Frontend Development', 'Palette', '', 3),
    ('Tailwind CSS', 'Frontend Development', 'Sparkles', '', 4),
    # AI / ML
    ('PyTorch', 'AI / Machine Learning', 'BrainCircuit', '', 1),
    ('Transformers', 'AI / Machine Learning', 'BrainCircuit', '', 2),
    ('NLP', 'AI / Machine Learning', 'Sparkles', '', 3),
    ('GPT', 'AI / Machine Learning', 'Cpu', '', 4),
    ('CodeLlama', 'AI / Machine Learning', 'Code2', '', 5),
    ('RAG', 'AI / Machine Learning', 'Layers', '', 6),
    ('Model Inference', 'AI / Machine Learning', 'Network', '', 7),
    ('Model Versioning', 'AI / Machine Learning', 'GitBranch', '', 8),
    # Security
    ('Application Security', 'Security', 'Shield', '', 1),
    ('Secure Coding Practices', 'Security', 'Lock', '', 2),
    # Databases
    ('PostgreSQL', 'Databases', 'Database', '', 1),
    ('MongoDB', 'Databases', 'HardDrive', '', 2),
    ('MySQL', 'Databases', 'Database', '', 3),
    ('SQLite', 'Databases', 'HardDrive', '', 4),
    # DevOps and Cloud
    ('Docker', 'Cloud and DevOps', 'Container', '', 1),
    ('Git', 'Cloud and DevOps', 'GitBranch', '', 2),
    ('GitHub', 'Cloud and DevOps', 'GitBranch', '', 3),
    ('Jenkins', 'Cloud and DevOps', 'Wrench', '', 4),
    ('CI/CD', 'Cloud and DevOps', 'Network', '', 5),
    ('Terraform', 'Cloud and DevOps', 'Cloud', '', 6),
    ('Linux', 'Cloud and DevOps', 'Terminal', '', 7),
    ('GCP basics', 'Cloud and DevOps', 'Cloud', '', 8),
]

SYED_EXPERIENCE = [
    {
        'organization': 'Snipe Tech Pvt. Ltd.',
        'job_title': 'AI Engineer & Web Development',
        'employment_type': 'Full-time',
        'location': 'Bengaluru',
        'start_date': 'January 2026',
        'end_date': '',
        'is_current': True,
        'description': (
            'Engineering production AI services and full-stack web solutions powered by NLP '
            'and Transformer architectures.'
        ),
        'responsibilities': [
            'Built AI-powered FastAPI REST APIs with NLP and Transformer models.',
            'Developed modular inference pipelines with model versioning.',
            'Containerized services with Docker.',
            'Implemented logging, monitoring, and QA checks.',
            'Worked on production issue debugging and secure coding practices.',
        ],
        'technologies': ['Python', 'FastAPI', 'NLP', 'Transformers', 'Docker', 'REST APIs', 'Application Security'],
        'display_order': 1,
        'is_published': True,
    },
    {
        'organization': 'Snipe Tech Pvt. Ltd.',
        'job_title': 'Software Development Trainee',
        'employment_type': 'Trainee',
        'location': 'Bengaluru',
        'start_date': 'June 2025',
        'end_date': 'December 2025',
        'is_current': False,
        'description': (
            'Built full-stack web applications and collaborated on CI/CD delivery pipelines '
            'in Linux environments.'
        ),
        'responsibilities': [
            'Developed a full-stack event management application.',
            'Used FastAPI, React.js, and MongoDB.',
            'Implemented REST APIs and secure authentication.',
            'Worked with Linux, Git, GitHub, and Jenkins CI/CD.',
        ],
        'technologies': ['FastAPI', 'React.js', 'MongoDB', 'Linux', 'Git', 'GitHub', 'Jenkins'],
        'display_order': 2,
        'is_published': True,
    },
]

SYED_PROJECTS = [
    {
        'slug': 'kodexiq',
        'title': 'KodeXIQ',
        'short_description': (
            'AI-powered code review platform that analyzes source code using large language models '
            'to identify bugs, coding-style violations, and potential security issues.'
        ),
        'detailed_explanation': (
            'KodeXIQ is an AI-assisted code review platform engineered to automate and elevate '
            'software quality checks. By combining FastAPI inference services with large language '
            'models and Git webhook integration, it inspects source code continuously to surface '
            'bugs, coding-style violations, and potential security vulnerabilities before they reach production.'
        ),
        'cover_image': '/api/uploads/images/kodexiq_cover.jpg',
        'category': 'Artificial Intelligence',
        'technologies': ['FastAPI', 'LLMs', 'Docker', 'Jenkins', 'Git Webhooks'],
        'problem_statement': (
            'Manual code reviews are time-consuming and can overlook subtle logic bugs, '
            'inconsistent coding standards, and security vulnerabilities under fast release cycles.'
        ),
        'objectives': (
            'Automate intelligent code inspection directly inside developer Git workflows with '
            'containerized, CI/CD-backed FastAPI inference services.'
        ),
        'methodology': (
            'Designed modular FastAPI inference endpoints connected to Git webhooks and orchestrated '
            'through Docker and Jenkins pipelines for automated analysis.'
        ),
        'proposed_solution': (
            'An LLM-driven code review pipeline that parses incoming code changes, identifies bugs, '
            'flags coding-style violations, and highlights potential security issues.'
        ),
        'key_features': [
            'AI-powered source code analysis',
            'Automated bug identification',
            'Coding-style violation analysis',
            'Security issue identification',
            'FastAPI inference services',
            'Git webhook integration',
            'Automated Docker/Jenkins CI/CD',
        ],
        'implementation_details': (
            'Built around FastAPI REST inference services packaged in Docker containers and '
            'automated via Jenkins CI/CD workflows triggered by Git webhooks.'
        ),
        'results_outcomes': (
            'Delivered an end-to-end automated code review architecture. Add repository links, '
            'architecture diagrams, and additional metrics via the Admin Dashboard.'
        ),
        'status': 'Featured Build',
        'project_date': '2025 — 2026',
        'is_featured': True,
        'is_published': True,
        'display_order': 1,
    },
    {
        'slug': 'vedlearn-ai',
        'title': 'Vedlearn-AI',
        'short_description': (
            'LLM-powered adaptive learning platform using retrieval-augmented generation (RAG) '
            'and agentic workflows. Verified results: 91% F1-score and 25% engagement improvement.'
        ),
        'detailed_explanation': (
            'Vedlearn-AI is an intelligent adaptive learning platform recognized as a Top 5 Project '
            'at the Vedantu Hackathon (2025). It pairs GPT and CodeLlama models with '
            'retrieval-augmented generation (RAG) and agentic workflows to deliver context-aware '
            'question answering, adaptive quizzes, and personalized learning scheduling.'
        ),
        'cover_image': '/api/uploads/images/vedlearn_cover.jpg',
        'category': 'Artificial Intelligence',
        'technologies': ['FastAPI', 'MongoDB', 'PostgreSQL', 'React', 'GPT', 'CodeLlama', 'RAG'],
        'problem_statement': (
            'Static educational platforms deliver the same sequence of material to every learner, '
            'failing to adapt explanations, quizzes, or study pacing to individual comprehension gaps.'
        ),
        'objectives': (
            'Build an adaptive learning engine combining LLM reasoning, grounded RAG knowledge '
            'retrieval, and dynamic scheduling backed by dual relational and document storage.'
        ),
        'methodology': (
            'Implemented RAG-based knowledge retrieval and agentic workflows on top of GPT and '
            'CodeLlama, served via FastAPI to a React frontend using PostgreSQL and MongoDB.'
        ),
        'proposed_solution': (
            'An end-to-end adaptive learning system offering grounded AI Q&A, dynamically tailored '
            'quizzes, and automated learning schedules.'
        ),
        'key_features': [
            'AI-powered question answering',
            'Adaptive quizzes tailored to learners',
            'Intelligent learning scheduling',
            'RAG-based knowledge retrieval',
            'Agentic LLM workflows (GPT & CodeLlama)',
        ],
        'implementation_details': (
            'FastAPI powers the backend API and RAG orchestration, React delivers the interactive '
            'learner UI, PostgreSQL handles structured relational records, and MongoDB stores '
            'flexible learning content and interaction histories.'
        ),
        'results_outcomes': (
            'Verified resume results: 91% F1-score and 25% engagement improvement. '
            'Recognized as a Top 5 Project at Vedantu Hackathon (2025).'
        ),
        'status': 'Top 5 · Vedantu Hackathon',
        'project_date': '2025',
        'is_featured': True,
        'is_published': True,
        'display_order': 2,
    },
    {
        'slug': 'a2z-training-pro',
        'title': 'A2Z Training Pro',
        'short_description': (
            'Full-featured training and learning management platform connecting students, trainers, '
            'and institutions across structured programs, assessments, and progress tracking.'
        ),
        'detailed_explanation': (
            'A2Z Training Pro is a comprehensive training and learning management platform built '
            'with Flask, PostgreSQL, and React. It streamlines institutional workflows across student '
            'portals, trainer operations, course materials, assignments, assessments, attendance, '
            'feedback, notifications, and end-to-end learning progress tracking.'
        ),
        'cover_image': '/api/uploads/images/a2z_training_cover.jpg',
        'category': 'Web Development',
        'technologies': ['Flask', 'PostgreSQL', 'React'],
        'problem_statement': (
            'Training institutions often juggle disconnected tools for materials, assignments, '
            'attendance, feedback, and progress tracking across students and trainers.'
        ),
        'objectives': (
            'Centralize student portals, trainer management, curriculum materials, evaluations, '
            'and communication within one reliable full-stack LMS platform.'
        ),
        'methodology': (
            'Architected a relational PostgreSQL schema paired with Flask RESTful APIs and a '
            'responsive React frontend tailored for student, trainer, and institution roles.'
        ),
        'proposed_solution': (
            'A unified LMS handling complete training lifecycles from program enrollment and '
            'material distribution through assessments, attendance, and learner analytics.'
        ),
        'key_features': [
            'Student portals',
            'Trainer and institution workflows',
            'Training programs & learning materials',
            'Assignments and assessments',
            'Attendance tracking',
            'Feedback and notifications',
            'Learning progress tracking',
        ],
        'implementation_details': (
            'Developed using Flask for REST API orchestration, PostgreSQL for structured relational '
            'integrity, and React for interactive role-based portals.'
        ),
        'results_outcomes': (
            'Consolidated core institutional training workflows into a single platform. '
            'Additional links and architecture screenshots can be managed from /admin.'
        ),
        'status': 'Completed',
        'project_date': '2025',
        'is_featured': True,
        'is_published': True,
        'display_order': 3,
    },
    {
        'slug': 'a2zmyevents',
        'title': 'a2zmyevents',
        'short_description': (
            'Asynchronous full-stack event management web application with event creation, user '
            'management, token-based authentication, and role-based access control.'
        ),
        'detailed_explanation': (
            'a2zmyevents is a full-stack event management web application engineered with FastAPI, '
            'MongoDB, and React. Developed during my Software Development Trainee role at Snipe Tech '
            'Pvt. Ltd., it delivers asynchronous REST APIs, complete event and user management, '
            'token-based authentication, and fine-grained role-based access control (RBAC).'
        ),
        'cover_image': '/api/uploads/images/a2zmyevents_cover.jpg',
        'category': 'Web Development',
        'technologies': ['FastAPI', 'MongoDB', 'React', 'REST APIs', 'RBAC'],
        'problem_statement': (
            'Coordinating multi-role events requires fast API responsiveness alongside strict access '
            'separation between organizers, administrators, and attendees.'
        ),
        'objectives': (
            'Deliver an asynchronous, secure full-stack event platform backed by token-based '
            'authentication and role-based authorization.'
        ),
        'methodology': (
            'Leveraged FastAPI asynchronous endpoints with MongoDB document storage and React '
            'interfaces protected by token-based authentication and RBAC.'
        ),
        'proposed_solution': (
            'An event management web platform supporting streamlined event creation, lifecycle '
            'management, user administration, and secure role-scoped API operations.'
        ),
        'key_features': [
            'Event creation and management',
            'User management',
            'Token-based authentication',
            'Role-based access control (RBAC)',
            'Asynchronous REST APIs',
        ],
        'implementation_details': (
            'Built using FastAPI async routes, MongoDB, and React.js with Git, GitHub, Linux, '
            'and Jenkins CI/CD workflows.'
        ),
        'results_outcomes': (
            'Production-ready event management workflows delivered with secure auth and RBAC.'
        ),
        'status': 'Completed',
        'project_date': '2025',
        'is_featured': False,
        'is_published': True,
        'display_order': 4,
    },
]

SYED_EDUCATION = [
    {
        'institution': 'Cauvery Institute of Technology',
        'degree': 'B.E. Computer Science and Engineering',
        'field_of_study': 'Computer Science and Engineering',
        'start_year': 'December 2021',
        'graduation_year': 'July 2025',
        'achievements': ['CGPA: 8.09 / 10'],
        'description': (
            'Undergraduate degree focused on core computer science, software engineering, '
            'database management, and artificial intelligence applications.'
        ),
        'display_order': 1,
        'is_published': True,
    },
]

SYED_ACHIEVEMENTS = [
    {
        'title': 'Vedantu Hackathon — Top 5 Project',
        'kind': 'award',
        'issuer': 'Vedantu Hackathon',
        'issue_date': '2025',
        'description': (
            'Recognized for Vedlearn, an adaptive learning platform built using NLP and LLM '
            'technologies.'
        ),
        'display_order': 1,
        'is_published': True,
    },
    {
        'title': 'Innothon, Hindustan College — Finalist',
        'kind': 'hackathon',
        'issuer': 'Hindustan College',
        'issue_date': '2025',
        'description': (
            'Built a Carbon Footprint Tracking System using Flask, React, IoT APIs, ML regression, '
            'and clustering.'
        ),
        'display_order': 2,
        'is_published': True,
    },
]


def ensure_default_data() -> None:
    """Seed Syed Sadath Khadri's resume-backed portfolio data when initializing a fresh database."""
    if Profile.query.first() is None:
        db.session.add(Profile(**SYED_PROFILE))

    existing_keys = {s.key for s in SiteSection.query.all()}
    for key, label, is_visible, order in DEFAULT_SECTIONS:
        if key not in existing_keys:
            db.session.add(
                SiteSection(key=key, label=label, is_visible=is_visible, display_order=order)
            )

    if Skill.query.count() == 0:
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

    if Experience.query.count() == 0:
        for exp in SYED_EXPERIENCE:
            db.session.add(Experience(**exp))

    if Project.query.count() == 0:
        for proj in SYED_PROJECTS:
            db.session.add(Project(**proj))

    if Education.query.count() == 0:
        for edu in SYED_EDUCATION:
            db.session.add(Education(**edu))

    if Certification.query.count() == 0:
        for ach in SYED_ACHIEVEMENTS:
            db.session.add(Certification(**ach))

    db.session.commit()


def ensure_env_admin() -> bool:
    """Create initial admin from environment variables if none exists yet."""
    if AdminUser.query.count() > 0:
        return False
    email = os.environ.get('ADMIN_EMAIL', '').strip().lower()
    password = os.environ.get('ADMIN_PASSWORD', '')
    name = os.environ.get('ADMIN_NAME', 'Syed Sadath Khadri').strip() or 'Syed Sadath Khadri'
    if not email or not password or password == 'replace-with-a-strong-password':
        return False
    admin = AdminUser(email=email, name=name)
    admin.set_password(password)
    db.session.add(admin)
    db.session.commit()
    return True
