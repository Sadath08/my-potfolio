import React from 'react'
import { motion } from 'framer-motion'

export function Reveal({ children, delay = 0, y = 20, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function SectionHeader({ index, eyebrow, title, subtitle, align = 'left' }) {
  return (
    <Reveal
      className={`mb-8 sm:mb-10 ${align === 'center' ? 'text-center max-w-2xl mx-auto' : 'max-w-3xl'}`}
    >
      <div
        className={`flex items-center gap-3 mb-2.5 font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-cyan)] ${
          align === 'center' ? 'justify-center' : ''
        }`}
      >
        {index && (
          <span className="px-2 py-0.5 rounded border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
            {index}
          </span>
        )}
        <span>{eyebrow}</span>
      </div>
      <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight leading-[1.1] text-[var(--text)]">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-2.5 text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
          {subtitle}
        </p>
      )}
    </Reveal>
  )
}

export function LoadingScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg)]">
      <div className="relative flex items-center justify-center">
        <div className="w-12 h-12 rounded-2xl border border-[var(--border-strong)] flex items-center justify-center">
          <div className="w-4 h-4 rounded-full bg-[var(--accent)] animate-pulse" />
        </div>
        <div className="absolute -inset-2 rounded-2xl border border-[var(--accent-border)] animate-ping opacity-20" />
      </div>
      <span className="mt-5 font-mono-tech text-xs uppercase tracking-[0.25em] text-[var(--text-subtle)]">
        Initializing
      </span>
    </div>
  )
}
