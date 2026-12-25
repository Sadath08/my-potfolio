import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUp, Github, Linkedin, Mail, Globe, Phone } from 'lucide-react'
import { buildMailtoHref } from '../constants'

export function Footer({ profile }) {
  const [showTop, setShowTop] = useState(false)
  const year = new Date().getFullYear()

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 500)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  const links = [
    { href: profile?.github_url, label: 'GitHub', Icon: Github },
    { href: profile?.linkedin_url, label: 'LinkedIn', Icon: Linkedin },
    { href: profile?.website_url, label: 'Website', Icon: Globe },
    { href: profile?.phone ? `tel:${profile.phone.replace(/\s+/g, '')}` : '', label: 'Phone', Icon: Phone },
    { href: profile?.email ? buildMailtoHref(profile.email) : '', label: 'Email', Icon: Mail },
  ].filter((l) => l.href)

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--bg-elevated)] mt-10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <p className="font-display font-semibold text-base text-[var(--text)]">
            {profile?.name || '[YOUR NAME]'}
          </p>
          <p className="text-sm text-[var(--text-subtle)] mt-1">
            &copy; {year} — All rights reserved. Built with React, Flask &amp; SQLAlchemy.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {links.map(({ href, label, Icon }) => (
            <a
              key={label}
              href={href}
              target={href.startsWith('mailto:') ? undefined : '_blank'}
              rel={href.startsWith('mailto:') ? undefined : 'noreferrer'}
              className="w-9 h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent-border)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
              aria-label={label}
            >
              <Icon className="w-4 h-4" />
            </a>
          ))}
          <Link
            to="/projects"
            className="text-xs font-mono-tech uppercase tracking-wider text-[var(--text-subtle)] hover:text-[var(--text)] px-2"
          >
            Projects
          </Link>
          <Link
            to="/admin"
            className="text-xs font-mono-tech uppercase tracking-wider text-[var(--text-subtle)] hover:text-[var(--text)] px-2"
          >
            Admin
          </Link>
        </div>
      </div>

      {showTop && (
        <button
          type="button"
          onClick={scrollTop}
          aria-label="Back to top"
          className="fixed bottom-6 right-6 z-40 w-11 h-11 rounded-full glass-panel border-[var(--border-strong)] hover:border-[var(--accent)] flex items-center justify-center text-[var(--text)] shadow-xl transition-transform hover:-translate-y-0.5 cursor-pointer"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}
    </footer>
  )
}
