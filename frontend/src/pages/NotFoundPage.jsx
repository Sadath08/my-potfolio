import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export function NotFoundPage() {
  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center px-5 text-center pt-24">
      <p className="font-mono-tech text-xs uppercase tracking-[0.28em] text-[var(--accent-cyan)] mb-4">
        Error 404
      </p>
      <h1 className="font-display text-5xl sm:text-7xl font-semibold tracking-tight gradient-text">
        Page not found.
      </h1>
      <p className="mt-4 text-[var(--text-muted)] max-w-md">
        The route you requested doesn&apos;t exist or has been moved.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link to="/" className="btn-primary">
          <ArrowLeft className="w-4 h-4" />
          Return Home
        </Link>
        <Link to="/projects" className="btn-secondary">
          Browse Projects
        </Link>
      </div>
    </div>
  )
}
