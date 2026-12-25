import React, { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { Mail, Menu, Moon, Sun, X, Lock } from 'lucide-react'
import { buildMailtoHref } from '../constants'
import { resolveAssetUrl } from '../services/api'

const NAV_ITEMS = [
  { key: 'about', label: 'About', href: '#about' },
  { key: 'experience', label: 'Experience', href: '#experience' },
  { key: 'projects', label: 'Projects', href: '#projects' },
  { key: 'skills', label: 'Skills', href: '#skills' },
  { key: 'certifications', label: 'Awards', href: '#certifications' },
  { key: 'contact', label: 'Contact', href: '#contact' },
]

export function Navbar({ profile, sections, theme, toggleTheme }) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 260, damping: 32, restDelta: 0.001 })

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  const visibleKeys = new Set(
    (sections || []).filter((s) => s.is_visible).map((s) => s.key),
  )
  const items = NAV_ITEMS.filter((item) => !sections?.length || visibleKeys.has(item.key))

  const handleAnchor = (e, href) => {
    e.preventDefault()
    setMobileOpen(false)
    if (location.pathname !== '/') {
      navigate('/')
      setTimeout(() => {
        const el = document.querySelector(href)
        el?.scrollIntoView({ behavior: 'smooth' })
      }, 120)
      return
    }
    const el = document.querySelector(href)
    el?.scrollIntoView({ behavior: 'smooth' })
  }

  const displayName =
    profile?.name && !profile.name.startsWith('[') ? profile.name : 'Portfolio'
  const monogram = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('') || 'P'

  return (
    <>
      {/* Scroll progress hairline */}
      <motion.div
        style={{ scaleX, transformOrigin: '0% 50%' }}
        className="fixed top-0 left-0 right-0 h-[2px] z-[70] bg-gradient-to-r from-[var(--accent)] via-[var(--accent-cyan)] to-[var(--accent-violet)]"
      />

      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'glass-panel border-t-0 border-x-0 py-3'
            : 'bg-transparent border-b border-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between gap-4">
          {/* Brand */}
          <Link
            to="/"
            className="flex items-center gap-3 group shrink-0"
            aria-label="Home"
          >
            <div className="w-9 h-9 rounded-lg overflow-hidden border border-[var(--border-strong)] bg-[var(--surface)] flex items-center justify-center font-display font-bold text-sm text-[var(--text)] group-hover:border-[var(--accent)] transition-colors">
              {profile?.profile_image_url ? (
                <img
                  src={resolveAssetUrl(profile.profile_image_url)}
                  alt={displayName}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <>
                  {monogram}
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--accent-cyan)] ml-0.5 mt-2" />
                </>
              )}
            </div>
            <span className="font-display font-semibold text-[0.95rem] tracking-tight hidden sm:inline">
              {displayName}
            </span>
          </Link>

          {/* Desktop nav */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
            {items.map((item) => (
              <a
                key={item.key}
                href={item.href}
                onClick={(e) => handleAnchor(e, item.href)}
                className="px-3.5 py-2 text-sm text-[var(--text-muted)] hover:text-[var(--text)] rounded-lg hover:bg-[var(--surface-hover)] transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="w-9 h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {profile?.email && (
              <a
                href={buildMailtoHref(profile.email)}
                className="hidden sm:inline-flex btn-primary py-2 px-3.5 text-xs font-mono-tech uppercase tracking-wider"
                title={`Email ${profile.email}`}
              >
                <Mail className="w-3.5 h-3.5" />
                Email
              </a>
            )}

            <Link
              to="/admin"
              className="hidden sm:inline-flex w-9 h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent-border)] items-center justify-center text-[var(--text-subtle)] hover:text-[var(--accent)] transition-colors"
              title="Admin Dashboard"
              aria-label="Admin Dashboard"
            >
              <Lock className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden w-9 h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] flex items-center justify-center text-[var(--text)] cursor-pointer"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-[65px] z-40 lg:hidden glass-panel border-x-0 px-6 py-6 shadow-2xl"
          >
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {items.map((item) => (
                <a
                  key={item.key}
                  href={item.href}
                  onClick={(e) => handleAnchor(e, item.href)}
                  className="py-3 px-3 text-base text-[var(--text)] hover:bg-[var(--surface-hover)] rounded-lg transition-colors border-b border-[var(--border)] last:border-b-0"
                >
                  {item.label}
                </a>
              ))}
              <div className="pt-4 flex items-center gap-3">
                <Link to="/projects" className="btn-primary flex-1 py-2.5 text-sm">
                  View All Projects
                </Link>
                <Link to="/admin" className="btn-secondary py-2.5 px-4 text-sm">
                  Admin
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
