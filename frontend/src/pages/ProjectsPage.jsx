import React, { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Search } from 'lucide-react'
import { ProjectCard } from '../components/ProjectCard'
import { Reveal } from '../components/UI'
import { useDocumentMeta } from '../hooks/useApp'
import { PROJECT_FILTER_CATEGORIES } from '../constants'

export function ProjectsPage({ portfolio }) {
  const projects = portfolio?.projects || []
  const [category, setCategory] = useState('All Projects')
  const [query, setQuery] = useState('')
  const [featuredOnly, setFeaturedOnly] = useState(false)

  useDocumentMeta({
    title: `Projects — ${portfolio?.profile?.name || 'Portfolio'}`,
    description: 'Browse all engineering, AI/ML, web development, data science, and research projects.',
  })

  const categories = useMemo(() => {
    const s = new Set(PROJECT_FILTER_CATEGORIES)
    projects.forEach((p) => p.category && s.add(p.category))
    return Array.from(s)
  }, [projects])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return projects.filter((p) => {
      if (featuredOnly && !p.is_featured) return false
      if (category !== 'All Projects' && p.category !== category) return false
      if (!q) return true
      return (
        p.title?.toLowerCase().includes(q) ||
        p.short_description?.toLowerCase().includes(q) ||
        (p.technologies || []).some((t) => t.toLowerCase().includes(q))
      )
    })
  }, [projects, category, query, featuredOnly])

  return (
    <div className="pt-32 pb-24 max-w-7xl mx-auto px-5 sm:px-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-xs font-mono-tech uppercase tracking-wider text-[var(--text-subtle)] hover:text-[var(--text)] mb-8"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Portfolio
      </Link>

      <div className="mb-12">
        <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-cyan)] mb-3">
          Project Archive
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight">
          All Projects.
        </h1>
        <p className="text-[var(--text-muted)] mt-3 max-w-2xl text-base sm:text-lg">
          Complete index of published builds, systems, prototypes, and technical case studies.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="surface-card rounded-2xl p-5 mb-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono-tech uppercase tracking-wider border transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                  : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-mono-tech uppercase tracking-wider text-[var(--text-muted)] whitespace-nowrap cursor-pointer">
            <input
              type="checkbox"
              checked={featuredOnly}
              onChange={(e) => setFeaturedOnly(e.target.checked)}
              className="accent-[var(--accent)]"
            />
            Featured only
          </label>
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-[var(--text-subtle)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title or tech..."
              className="input-field pl-9 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((p, i) => (
            <Reveal key={p.id} delay={i * 0.04}>
              <ProjectCard project={p} />
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="surface-card rounded-2xl p-14 text-center">
          <p className="font-display text-lg">No projects match your filters</p>
          <p className="text-sm text-[var(--text-subtle)] mt-2">
            Reset filters or add projects from the Admin Dashboard.
          </p>
        </div>
      )}
    </div>
  )
}
