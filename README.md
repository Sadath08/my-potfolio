# Personal Portfolio Platform — React + Flask

A full-stack, editorial-grade personal portfolio website and CMS built with **React + Vite + Tailwind CSS + Framer Motion + Lucide React** on the frontend and **Python Flask + SQLAlchemy + SQLite/PostgreSQL** on the backend.

## Architecture

```
my port/
├── backend/
│   ├── app/
│   │   ├── __init__.py          # App factory, CORS, security headers, CLI commands
│   │   ├── config.py            # Environment-driven configuration (SQLite or PostgreSQL)
│   │   ├── extensions.py        # SQLAlchemy & Flask-Migrate instances
│   │   ├── models/              # AdminUser, Profile, SiteSection, Skill, Project,
│   │   │                        # Experience, Education, Certification, Publication,
│   │   │                        # Resume, ContactMessage
│   │   ├── routes/
│   │   │   ├── public.py        # Public portfolio, projects, resume download, contact, sitemap
│   │   │   ├── auth.py          # Session auth, CSRF token, login/logout, password change
│   │   │   └── admin.py         # Protected CRUD endpoints, uploads, resume versioning
│   │   ├── services/
│   │   │   └── seed.py          # Honest editable placeholders & env-based admin bootstrap
│   │   └── utils/
│   │       ├── security.py      # Auth decorator, CSRF check, rate limiting, IP hashing
│   │       ├── validators.py    # Input, email, URL & slug validation
│   │       └── uploads.py       # Magic-byte verified image/PDF/document uploads
│   ├── uploads/                 # Stored uploads (images, diagrams, documents, resumes, etc.)
│   ├── tests/
│   │   └── test_api.py          # Pytest integration suite
│   ├── requirements.txt
│   ├── .env.example
│   └── run.py
└── frontend/
    ├── public/
    │   ├── favicon.svg
    │   └── robots.txt
    ├── src/
    │   ├── components/          # Hero, About, Skills, Projects, Timelines, Credentials, Contact
    │   │   └── admin/           # File uploader, modal, badges
    │   ├── hooks/               # Theme toggle, dynamic SEO meta, formatters
    │   ├── layouts/             # PublicLayout
    │   ├── pages/               # HomePage, ProjectsPage, ProjectDetailPage, NotFoundPage
    │   │   └── admin/           # Login, Layout, Overview & all CRUD management views
    │   ├── services/api.js      # Centralized API client with CSRF header handling
    │   ├── styles/index.css     # Dark/light editorial CSS tokens & Tailwind v4
    │   ├── App.jsx
    │   └── main.jsx
    ├── .env.example
    ├── index.html
    └── vite.config.js
```

## Quick Start (Local Development)

### 1. Backend Setup (Flask)

```bash
cd backend
python -m venv venv
# Windows:
.\venv\Scripts\activate
# macOS / Linux:
# source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
```

Edit `backend/.env` and set a strong `SECRET_KEY`. Then create your admin account (never hardcoded in source):

```bash
flask --app run.py create-admin --email you@example.com --name "Your Name"
```

Start the Flask server:

```bash
python run.py
```

The API runs at `http://127.0.0.1:5000`.

### 2. Frontend Setup (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` and `/sitemap.xml` directly to Flask.

Visit **`http://localhost:5173/admin`** to sign in and manage your entire portfolio without touching code.

## Running Tests

```bash
cd backend
.\venv\Scripts\python.exe -m pytest -v
```

Frontend production build verification:

```bash
cd frontend
npm run build
```

## Security Highlights

- Passwords hashed with `scrypt` via Werkzeug.
- No hardcoded secrets or passwords — configured via environment variables (`backend/.env`).
- HttpOnly, `SameSite=Lax` session cookies with `X-CSRF-Token` validation on every mutating admin endpoint.
- Upload restrictions by extension, size limit (`MAX_UPLOAD_MB`), and content magic-byte verification (Pillow for images, `%PDF-` header for PDFs).
- Private/previous resume versions are blocked from the public `/api/uploads/` endpoint and served only through authenticated admin routes.
- Contact form includes server-side validation, honeypot field, and per-IP rate limiting.
- Security response headers: `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`.

## Switching to PostgreSQL & Production Deployment

1. Install PostgreSQL and create a database.
2. Set in production environment:
   - `FLASK_ENV=production`
   - `SECRET_KEY=<long-random-value>`
   - `DATABASE_URL=postgresql+psycopg2://user:password@host:5432/portfolio`
   - `COOKIE_SECURE=true` (when served over HTTPS)
   - `CORS_ORIGINS=https://your-frontend-domain.com`
   - `PUBLIC_SITE_URL=https://your-frontend-domain.com`
3. Run database migrations using Flask-Migrate (`flask --app run.py db upgrade`) or let the app create tables on startup.
4. Serve the Flask backend with Gunicorn:
   ```bash
   gunicorn -w 2 -b 0.0.0.0:5000 "run:app"
   ```
5. Build the React frontend (`npm run build` with `VITE_API_URL=https://your-api-domain.com`) and deploy `frontend/dist/` to Vercel, Netlify, Cloudflare Pages, or Nginx.
