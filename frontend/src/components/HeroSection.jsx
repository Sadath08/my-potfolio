import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDown, ArrowRight, Download, Github, Globe, Linkedin, Mail, MapPin, Phone } from 'lucide-react'
import { api } from '../services/api'
import { buildMailtoHref, ROTATING_TITLES } from '../constants'
import { InteractiveDotGrid } from './InteractiveDotGrid'
import { ProfileFlipCard } from './ProfileFlipCard'
import { TypewriterHeadline } from './TypewriterHeadline'

export function HeroSection({ profile, resume, theme = 'dark' }) {
  const [titleIdx, setTitleIdx] = useState(0)

  useEffect(() => {
    const id = setInterval(() => {
      setTitleIdx((prev) => (prev + 1) % ROTATING_TITLES.length)
    }, 3200)
    return () => clearInterval(id)
  }, [])

  const mailtoHref = buildMailtoHref(profile?.email)

  const socialLinks = [
    profile?.linkedin_url && {
      label: 'LinkedIn',
      href: profile.linkedin_url,
      Icon: Linkedin,
      external: true,
    },
    profile?.github_url && {
      label: 'GitHub',
      href: profile.github_url,
      Icon: Github,
      external: true,
    },
    mailtoHref && {
      label: profile.email,
      href: mailtoHref,
      Icon: Mail,
      external: false,
    },
    profile?.phone && {
      label: profile.phone,
      href: `tel:${profile.phone.replace(/\s+/g, '')}`,
      Icon: Phone,
      external: false,
    },
    profile?.website_url && {
      label: 'Website',
      href: profile.website_url,
      Icon: Globe,
      external: true,
    },
    profile?.twitter_url && {
      label: 'X / Twitter',
      href: profile.twitter_url,
      Icon: Globe,
      external: true,
    },
  ].filter(Boolean)

  const scrollTo = (selector) => {
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section
      id="hero"
      className="relative min-h-[86svh] flex items-center pt-24 pb-12 overflow-hidden"
    >
      {/* Subtle ambient top depth glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-48 left-1/2 -translate-x-1/2 w-[920px] h-[420px] rounded-full opacity-[0.14] blur-[140px]"
        style={{ background: 'radial-gradient(ellipse at center, var(--accent) 0%, transparent 72%)' }}
      />

      {/* Interactive magnetic dot-grid background */}
      <div className="pointer-events-none absolute inset-0 z-[1]">
        <InteractiveDotGrid theme={theme} />
      </div>

      {/* Soft bottom fade into next section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 h-32 z-[2]"
        style={{ background: 'linear-gradient(to top, var(--bg) 12%, transparent 100%)' }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Minimal Editorial Copy Column */}
          <div className="lg:col-span-7 xl:col-span-8">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-glass)] backdrop-blur-md mb-8"
            >
              <MapPin className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                {profile?.availability_text || profile?.location || 'Mysuru, Karnataka, India'}
              </span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            >
              <TypewriterHeadline pauseMs={3000} />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4"
            >
              <span className="font-sora text-sm sm:text-base font-semibold tracking-[0.2em] uppercase text-[var(--text)]">
                {profile?.name || 'SYED SADATH KHADRI'}
              </span>
              <span className="hidden sm:inline-block w-8 h-[1px] bg-[var(--border-strong)]" />
              <div className="relative h-6 overflow-hidden min-w-[220px]">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={ROTATING_TITLES[titleIdx]}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28 }}
                    className="block font-mono-tech text-sm tracking-[0.06em] text-[var(--accent-cyan)]"
                  >
                    {ROTATING_TITLES[titleIdx]}
                  </motion.span>
                </AnimatePresence>
              </div>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 text-base sm:text-lg text-[var(--text-muted)] max-w-2xl leading-relaxed"
            >
              {profile?.supporting_text}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className="mt-9 flex flex-wrap items-center gap-3.5"
            >
              <button
                type="button"
                onClick={() => scrollTo('#projects')}
                className="btn-primary px-6 py-3.5 text-xs font-mono-tech uppercase tracking-[0.14em]"
              >
                Explore My Work
                <ArrowRight className="w-4 h-4" />
              </button>

              {resume ? (
                <a
                  href={api.resumeDownloadUrl(false)}
                  className="btn-secondary px-6 py-3.5 text-xs font-mono-tech uppercase tracking-[0.14em] backdrop-blur-md"
                >
                  <Download className="w-4 h-4" />
                  Download Resume
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => scrollTo('#resume')}
                  className="btn-secondary px-6 py-3.5 text-xs font-mono-tech uppercase tracking-[0.14em] backdrop-blur-md"
                >
                  <Download className="w-4 h-4" />
                  Download Resume
                </button>
              )}

              <button
                type="button"
                onClick={() => scrollTo('#contact')}
                className="btn-secondary px-5 py-3.5 text-xs font-mono-tech uppercase tracking-[0.14em] border-transparent hover:border-[var(--accent-border)]"
              >
                Let&apos;s Connect
              </button>
            </motion.div>

            {socialLinks.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                {socialLinks.map(({ label, href, Icon, external }) => (
                  <a
                    key={label}
                    href={href}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noreferrer' : undefined}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-glass)] backdrop-blur-md text-xs font-mono-tech text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[var(--accent-border)] transition-colors"
                  >
                    <Icon className="w-3.5 h-3.5 text-[var(--accent-cyan)] shrink-0" />
                    <span>{label}</span>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Interactive 3D Flip Profile Card */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 xl:col-span-4 flex justify-center lg:justify-end"
          >
            <ProfileFlipCard profile={profile} />
          </motion.div>
        </div>

        <button
          type="button"
          onClick={() => scrollTo('#about')}
          className="mt-14 hidden md:inline-flex items-center gap-3 text-[11px] font-mono-tech uppercase tracking-[0.24em] text-[var(--text-subtle)] hover:text-[var(--text)] transition-colors cursor-pointer"
        >
          <span className="w-7 h-7 rounded-full border border-[var(--border-strong)] flex items-center justify-center">
            <ArrowDown className="w-3.5 h-3.5" />
          </span>
          Scroll to explore
        </button>
      </div>
    </section>
  )
}
