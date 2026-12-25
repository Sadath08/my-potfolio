import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { api } from './services/api'
import { useTheme } from './hooks/useApp'
import { ToastProvider } from './components/Toast'
import { ErrorBoundary } from './components/ErrorBoundary'
import { LoadingScreen } from './components/UI'
import { PublicLayout } from './layouts/PublicLayout'
import { HomePage } from './pages/HomePage'

// Route-level code splitting keeps the initial public bundle lean
const ProjectsPage = lazy(() =>
  import('./pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage })),
)
const ProjectDetailPage = lazy(() =>
  import('./pages/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage })),
)
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
)
const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })),
)
const AdminLayout = lazy(() =>
  import('./pages/admin/AdminLayout').then((m) => ({ default: m.AdminLayout })),
)
const AdminOverview = lazy(() =>
  import('./pages/admin/AdminOverview').then((m) => ({ default: m.AdminOverview })),
)
const AdminProjects = lazy(() =>
  import('./pages/admin/AdminProjects').then((m) => ({ default: m.AdminProjects })),
)
const AdminSkills = lazy(() =>
  import('./pages/admin/AdminSkills').then((m) => ({ default: m.AdminSkills })),
)
const AdminExperience = lazy(() =>
  import('./pages/admin/AdminExperience').then((m) => ({ default: m.AdminExperience })),
)
const AdminEducation = lazy(() =>
  import('./pages/admin/AdminEducation').then((m) => ({ default: m.AdminEducation })),
)
const AdminCertifications = lazy(() =>
  import('./pages/admin/AdminCertifications').then((m) => ({ default: m.AdminCertifications })),
)
const AdminPublications = lazy(() =>
  import('./pages/admin/AdminPublications').then((m) => ({ default: m.AdminPublications })),
)
const AdminResume = lazy(() =>
  import('./pages/admin/AdminResume').then((m) => ({ default: m.AdminResume })),
)
const AdminMessages = lazy(() =>
  import('./pages/admin/AdminMessages').then((m) => ({ default: m.AdminMessages })),
)
const AdminSections = lazy(() =>
  import('./pages/admin/AdminSections').then((m) => ({ default: m.AdminSections })),
)
const AdminProfile = lazy(() =>
  import('./pages/admin/AdminProfile').then((m) => ({ default: m.AdminProfile })),
)

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

function AppRoutes() {
  const { theme, toggleTheme } = useTheme()
  const [portfolio, setPortfolio] = useState(null)
  const [portfolioLoading, setPortfolioLoading] = useState(true)
  const [admin, setAdmin] = useState(null)
  const [authChecked, setAuthChecked] = useState(false)

  const loadPortfolio = useCallback(async () => {
    try {
      const data = await api.getPortfolio()
      setPortfolio(data)
    } catch {
      setPortfolio({
        profile: { name: '[YOUR NAME]', title: '[YOUR PROFESSIONAL TITLE]' },
        sections: [],
        skills: [],
        projects: [],
        experiences: [],
        education: [],
        certifications: [],
        publications: [],
        resume: null,
      })
    } finally {
      setPortfolioLoading(false)
    }
  }, [])

  const checkAuth = useCallback(async () => {
    try {
      const res = await api.getAuthMe()
      setAdmin(res.authenticated ? res.admin : null)
    } catch {
      setAdmin(null)
    } finally {
      setAuthChecked(true)
    }
  }, [])

  useEffect(() => {
    loadPortfolio()
    checkAuth()
  }, [loadPortfolio, checkAuth])

  if (portfolioLoading || !authChecked) {
    return <LoadingScreen />
  }

  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          <Route
            path="/"
            element={
              <PublicLayout
                profile={portfolio?.profile}
                sections={portfolio?.sections}
                theme={theme}
                toggleTheme={toggleTheme}
              >
                <HomePage portfolio={portfolio} theme={theme} />
              </PublicLayout>
            }
          />
          <Route
            path="/projects"
            element={
              <PublicLayout
                profile={portfolio?.profile}
                sections={portfolio?.sections}
                theme={theme}
                toggleTheme={toggleTheme}
              >
                <ProjectsPage portfolio={portfolio} />
              </PublicLayout>
            }
          />
          <Route
            path="/projects/:slug"
            element={
              <PublicLayout
                profile={portfolio?.profile}
                sections={portfolio?.sections}
                theme={theme}
                toggleTheme={toggleTheme}
              >
                <ProjectDetailPage profile={portfolio?.profile} />
              </PublicLayout>
            }
          />

          <Route
            path="/admin/login"
            element={
              admin ? (
                <Navigate to="/admin" replace />
              ) : (
                <AdminLoginPage onAuthenticated={(user) => setAdmin(user)} />
              )
            }
          />

          <Route
            path="/admin"
            element={
              admin ? (
                <AdminLayout
                  admin={admin}
                  onLogout={() => setAdmin(null)}
                  onAdminUpdated={(updated) => setAdmin(updated)}
                  theme={theme}
                  toggleTheme={toggleTheme}
                  onDataChanged={loadPortfolio}
                />
              ) : (
                <Navigate to="/admin/login" replace />
              )
            }
          >
            <Route index element={<AdminOverview />} />
            <Route path="projects" element={<AdminProjects />} />
            <Route path="skills" element={<AdminSkills />} />
            <Route path="experience" element={<AdminExperience />} />
            <Route path="education" element={<AdminEducation />} />
            <Route path="certifications" element={<AdminCertifications />} />
            <Route path="publications" element={<AdminPublications />} />
            <Route path="resume" element={<AdminResume />} />
            <Route path="messages" element={<AdminMessages />} />
            <Route path="sections" element={<AdminSections />} />
            <Route path="profile" element={<AdminProfile />} />
          </Route>

          <Route
            path="*"
            element={
              <PublicLayout
                profile={portfolio?.profile}
                sections={portfolio?.sections}
                theme={theme}
                toggleTheme={toggleTheme}
              >
                <NotFoundPage />
              </PublicLayout>
            }
          />
        </Routes>
      </Suspense>
    </>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </ToastProvider>
      </MotionConfig>
    </ErrorBoundary>
  )
}
