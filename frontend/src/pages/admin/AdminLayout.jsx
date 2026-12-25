import React, { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Award,
  BookOpen,
  Briefcase,
  Cpu,
  ExternalLink,
  FileText,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LayoutList,
  LogOut,
  Mail,
  Menu,
  Moon,
  Sun,
  UserCog,
  X,
} from 'lucide-react'
import { api } from '../../services/api'
import { useToast } from '../../components/Toast'
import { useDocumentMeta } from '../../hooks/useApp'

const NAV_LINKS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { to: '/admin/skills', label: 'Skills', icon: Cpu },
  { to: '/admin/experience', label: 'Experience', icon: Briefcase },
  { to: '/admin/education', label: 'Education', icon: GraduationCap },
  { to: '/admin/certifications', label: 'Certifications', icon: Award },
  { to: '/admin/publications', label: 'Publications', icon: BookOpen },
  { to: '/admin/resume', label: 'Resume', icon: FileText },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
  { to: '/admin/sections', label: 'Sections', icon: LayoutList },
  { to: '/admin/profile', label: 'Profile & SEO', icon: UserCog },
]

export function AdminLayout({ admin, onLogout, onAdminUpdated, theme, toggleTheme, onDataChanged }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navigate = useNavigate()
  const { notify } = useToast()

  useDocumentMeta({ title: 'Admin Dashboard — Portfolio CMS' })

  const handleLogout = async () => {
    try {
      await api.logout()
    } catch {
      // ignore
    }
    onLogout()
    notify('Signed out.', 'info')
    navigate('/admin/login')
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-[var(--border)] flex items-center justify-between">
        <Link to="/admin" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[var(--accent)] flex items-center justify-center font-display font-bold text-white text-sm">
            P
          </div>
          <div>
            <p className="font-display font-semibold text-sm leading-tight">Portfolio CMS</p>
            <p className="text-[10px] font-mono-tech uppercase tracking-widest text-[var(--text-subtle)]">
              Admin Console
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden text-[var(--text-muted)] cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_LINKS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                isActive
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent-border)] font-medium'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] border border-transparent'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-[var(--border)] space-y-3">
        <div className="px-2">
          <p className="text-xs font-medium text-[var(--text)] truncate">{admin?.name}</p>
          <p className="text-[11px] text-[var(--text-subtle)] truncate">{admin?.email}</p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/"
            target="_blank"
            className="btn-secondary flex-1 py-2 px-3 text-xs justify-center"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Site
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            className="w-9 h-9 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs text-red-400 border border-red-500/25 hover:bg-red-500/10 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen flex bg-[var(--bg)] text-[var(--text)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-[var(--border)] bg-[var(--bg-elevated)] sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden flex">
          <div
            onClick={() => setSidebarOpen(false)}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <aside className="relative z-10 w-64 max-w-[82vw] bg-[var(--bg-elevated)] border-r border-[var(--border)] h-full">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-30 glass-panel border-x-0 border-t-0 px-4 py-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="w-9 h-9 rounded-lg border border-[var(--border)] flex items-center justify-center cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="w-4 h-4" />
          </button>
          <span className="font-display font-semibold text-sm">Portfolio CMS</span>
          <Link to="/" className="text-xs text-[var(--accent-cyan)]">
            View Site
          </Link>
        </header>

        <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-6xl w-full mx-auto">
          <Outlet context={{ onDataChanged, admin, onAdminUpdated }} />
        </main>
      </div>
    </div>
  )
}
