import React, { useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import {
  Award,
  BrainCircuit,
  Database,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  RotateCw,
  Server,
  Sparkles,
} from 'lucide-react'
import { resolveAssetUrl } from '../services/api'
import { buildMailtoHref, DEFAULT_PROFILE_IMAGE } from '../constants'

const STACK_ROWS = [
  { label: 'AI', icon: BrainCircuit, items: 'PyTorch · LLMs · RAG' },
  { label: 'API', icon: Server, items: 'FastAPI · Flask · Docker' },
  { label: 'App', icon: Database, items: 'React · PostgreSQL · MongoDB' },
]

export function ProfileFlipCard({ profile }) {
  const [flipped, setFlipped] = useState(false)

  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const cardRotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-5, 5]), { stiffness: 130, damping: 20 })
  const cardRotateX = useSpring(useTransform(my, [-0.5, 0.5], [5, -5]), { stiffness: 130, damping: 20 })

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - rect.left) / rect.width - 0.5)
    my.set((e.clientY - rect.top) / rect.height - 0.5)
  }

  const handleLeave = () => {
    mx.set(0)
    my.set(0)
  }

  const handleToggle = (e) => {
    e.stopPropagation()
    setFlipped((prev) => !prev)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      e.stopPropagation()
      setFlipped((prev) => !prev)
    }
  }

  const profileImg = resolveAssetUrl(profile?.profile_image_url) || DEFAULT_PROFILE_IMAGE
  const mailtoHref = buildMailtoHref(profile?.email)

  const stats = [
    { label: 'Projects', value: profile?.stat_projects || '4' },
    { label: 'Technologies', value: profile?.stat_technologies || '35+' },
    { label: 'Experience', value: profile?.stat_experience || 'Snipe Tech' },
    { label: 'Awards', value: profile?.stat_certifications || '2 Awards' },
  ]

  return (
    <div className="w-full max-w-[330px]" style={{ perspective: '1200px' }}>
      <motion.div
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{
          rotateX: cardRotateX,
          rotateY: cardRotateY,
          transformStyle: 'preserve-3d',
        }}
        className="w-full will-change-transform"
      >
        <div
          role="button"
          tabIndex={0}
          aria-pressed={flipped}
          aria-label={flipped ? 'Flip card back to profile photo' : 'Flip card to view stats'}
          onClick={handleToggle}
          onKeyDown={handleKeyDown}
          className="group relative w-full cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-2xl"
        >
          <motion.div
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformStyle: 'preserve-3d' }}
            className="relative w-full"
          >
            {/* ─────────── FRONT FACE (Compact ID Card) ─────────── */}
            <div
              style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
              className="w-full glass-panel rounded-2xl overflow-hidden shadow-2xl border-[var(--border-strong)] group-hover:border-[var(--accent-border)] transition-colors"
            >
              {/* Sleek shorter portrait frame */}
              <div className="relative h-[230px] overflow-hidden bg-[var(--bg-elevated)] border-b border-[var(--border)]">
                {profileImg ? (
                  <img
                    src={profileImg}
                    alt={profile?.name || 'Syed Sadath Khadri'}
                    className="w-full h-full object-cover object-[center_20%] transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-sm text-[var(--text-subtle)]">
                    Profile Photo
                  </div>
                )}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-16"
                  style={{
                    background: 'linear-gradient(to top, rgba(5,5,7,0.75) 0%, transparent 100%)',
                  }}
                />
                <div className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/15 flex items-center gap-1.5 text-[10px] font-mono-tech uppercase tracking-wider text-zinc-200 group-hover:border-[var(--accent-cyan)]/60 transition-all">
                  <RotateCw className="w-3 h-3 text-[var(--accent-cyan)] transition-transform duration-500 group-hover:rotate-180" />
                  <span>Stats</span>
                </div>
              </div>

              {/* Compact Name + Categorized Stack Grid */}
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-display font-semibold text-sm text-[var(--text)] truncate">
                      {profile?.name || 'SYED SADATH KHADRI'}
                    </p>
                    <p className="font-mono-tech text-[11px] text-[var(--accent-cyan)] truncate">
                      AI Engineer · Snipe Tech
                    </p>
                  </div>
                  <span className="w-2 h-2 rounded-full bg-[var(--accent)] shrink-0" />
                </div>

                <div className="pt-2.5 border-t border-[var(--border)] space-y-1.5">
                  {STACK_ROWS.map(({ label, icon: Icon, items }) => (
                    <div
                      key={label}
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)]/85 text-[11px]"
                    >
                      <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-[var(--accent-cyan)] shrink-0">
                        <Icon className="w-3 h-3" />
                        {label}
                      </span>
                      <span className="font-mono-tech text-[10.5px] text-[var(--text-muted)] truncate">
                        {items}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ─────────── BACK FACE (Stats & Highlights) ─────────── */}
            <div
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
              className="absolute inset-0 w-full h-full glass-panel rounded-2xl overflow-hidden shadow-2xl border-[var(--accent-border)] p-4 sm:p-5 flex flex-col justify-between bg-[var(--surface)]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -right-16 w-40 h-40 rounded-full opacity-25 blur-[55px]"
                style={{ background: 'var(--accent)' }}
              />

              <div className="relative z-10 space-y-3">
                <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border)]">
                  <div>
                    <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[var(--accent-cyan)]">
                      Developer Stats
                    </p>
                    <p className="font-display font-semibold text-sm text-[var(--text)] mt-0.5">
                      {profile?.name || 'SYED SADATH KHADRI'}
                    </p>
                  </div>
                  <span className="w-7 h-7 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] flex items-center justify-center text-[var(--text-muted)]">
                    <RotateCw className="w-3.5 h-3.5" />
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {stats.map((s) => (
                    <div
                      key={s.label}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2.5"
                    >
                      <p className="font-display text-base font-semibold text-[var(--text)] leading-tight">
                        {s.value}
                      </p>
                      <p className="font-mono-tech text-[9px] uppercase tracking-[0.14em] text-[var(--text-subtle)] mt-0.5">
                        {s.label}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5 pt-0.5">
                  <div className="flex items-start gap-2 text-[11px] text-[var(--text-muted)] leading-snug">
                    <GraduationCap className="w-3.5 h-3.5 text-[var(--accent-cyan)] shrink-0 mt-0.5" />
                    <span>B.E. CSE · Cauvery Inst. of Tech (8.09 / 10)</span>
                  </div>
                  <div className="flex items-start gap-2 text-[11px] text-[var(--text-muted)] leading-snug">
                    <Award className="w-3.5 h-3.5 text-[var(--accent-cyan)] shrink-0 mt-0.5" />
                    <span>Vedantu Top 5 · Innothon Finalist (2025)</span>
                  </div>
                  <div className="flex items-start gap-2 text-[11px] text-[var(--text-muted)] leading-snug">
                    <Sparkles className="w-3.5 h-3.5 text-[var(--accent-cyan)] shrink-0 mt-0.5" />
                    <span>Vedlearn-AI: 91% F1 · +25% engagement</span>
                  </div>
                </div>
              </div>

              <div className="relative z-10 pt-2.5 border-t border-[var(--border)] flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                  {mailtoHref && (
                    <a
                      href={mailtoHref}
                      aria-label="Email Syed"
                      className="w-8 h-8 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] hover:border-[var(--accent-border)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--accent-cyan)] transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {profile?.github_url && (
                    <a
                      href={profile.github_url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="GitHub"
                      className="w-8 h-8 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] hover:border-[var(--accent-border)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
                    >
                      <Github className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {profile?.linkedin_url && (
                    <a
                      href={profile.linkedin_url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="LinkedIn"
                      className="w-8 h-8 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] hover:border-[var(--accent-border)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
                    >
                      <Linkedin className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                <span className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--text-subtle)]">
                  Tap to flip
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  )
}
