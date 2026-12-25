import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Github, ExternalLink, Sparkles, Layers } from 'lucide-react'
import { resolveAssetUrl } from '../services/api'

export function ProjectCard({ project }) {
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false })
  const cover = resolveAssetUrl(project.cover_image)

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    setSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    })
  }

  return (
    <article
      onMouseMove={handleMove}
      onMouseLeave={() => setSpot((s) => ({ ...s, active: false }))}
      className="group relative surface-card rounded-2xl overflow-hidden flex flex-col h-full"
    >
      {/* Subtle interactive spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300 z-0"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(380px circle at ${spot.x}% ${spot.y}%, rgba(59,130,246,0.11), transparent 65%)`,
        }}
      />

      {/* Preview Image */}
      <Link
        to={`/projects/${project.slug}`}
        className="relative z-10 block aspect-[16/10] overflow-hidden bg-[var(--bg-elevated)] border-b border-[var(--border)]"
      >
        {cover ? (
          <img
            src={cover}
            alt={project.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="w-full h-full bg-editorial-grid flex flex-col items-center justify-center p-6 text-center relative">
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-40"
              style={{
                background:
                  'radial-gradient(circle at 30% 25%, rgba(59,130,246,0.22), transparent 55%), radial-gradient(circle at 75% 75%, rgba(34,211,238,0.16), transparent 50%)',
              }}
            />
            <Layers className="relative w-9 h-9 text-[var(--accent-cyan)] mb-2 opacity-90" />
            <span className="relative font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--text-subtle)]">
              {project.category}
            </span>
          </div>
        )}

        <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-md text-[10px] font-mono-tech uppercase tracking-wider glass-panel text-[var(--text)]">
            {project.category}
          </span>
          {project.is_featured && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-mono-tech uppercase tracking-wider bg-[var(--accent)] text-white">
              <Sparkles className="w-3 h-3" />
              Featured
            </span>
          )}
        </div>
      </Link>

      {/* Content */}
      <div className="relative z-10 p-6 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 text-xs font-mono-tech text-[var(--text-subtle)] mb-2.5">
          <span>{project.project_date || 'Undated'}</span>
          <span className="px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--bg-elevated)] text-[10px] uppercase tracking-wider">
            {project.status || 'Completed'}
          </span>
        </div>

        <Link to={`/projects/${project.slug}`}>
          <h3 className="font-display text-xl font-semibold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors leading-snug">
            {project.title}
          </h3>
        </Link>

        <p className="mt-2.5 text-sm text-[var(--text-muted)] leading-relaxed line-clamp-3 flex-1">
          {project.short_description}
        </p>

        {/* Tech Tags */}
        {(project.technologies || []).length > 0 && (
          <div className="mt-5 flex flex-wrap gap-1.5">
            {project.technologies.slice(0, 5).map((tech) => (
              <span
                key={tech}
                className="px-2.5 py-1 rounded-md text-[11px] font-mono-tech border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-muted)]"
              >
                {tech}
              </span>
            ))}
            {project.technologies.length > 5 && (
              <span className="px-2 py-1 text-[11px] font-mono-tech text-[var(--text-subtle)]">
                +{project.technologies.length - 5}
              </span>
            )}
          </div>
        )}

        {/* Footer actions */}
        <div className="mt-6 pt-4 border-t border-[var(--border)] flex items-center justify-between gap-3">
          <Link
            to={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text)] hover:text-[var(--accent-cyan)] transition-colors"
          >
            View Project
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>

          <div className="flex items-center gap-2">
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg border border-[var(--border)] hover:border-[var(--border-strong)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
                aria-label={`${project.title} GitHub repository`}
              >
                <Github className="w-3.5 h-3.5" />
              </a>
            )}
            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg border border-[var(--border)] hover:border-[var(--border-strong)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
                aria-label={`${project.title} live demonstration`}
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
