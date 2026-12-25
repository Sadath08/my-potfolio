import React, { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Search } from 'lucide-react'
import { Reveal, SectionHeader } from './UI'
import { ProjectCard } from './ProjectCard'
import { PROJECT_FILTER_CATEGORIES } from '../constants'

export function ProjectsSection({ projects = [] }) {
  const [selectedCategory, setSelectedCategory] = useState('All Projects')
  const [query, setQuery] = useState('')

  const categories = useMemo(() => {
    const set = new Set(PROJECT_FILTER_CATEGORIES)
    projects.forEach((p) => {
      if (p.category) set.add(p.category)
    })
    return Array.from(set)
  }, [projects])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return projects.filter((p) => {
      const catOk =
        selectedCategory === 'All Projects' || p.category === selectedCategory
      if (!catOk) return false
      if (!q) return true
      return (
        p.title?.toLowerCase().includes(q) ||
        p.short_description?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q) ||
        (p.technologies || []).some((t) => t.toLowerCase().includes(q))
      )
    })
  }, [projects, selectedCategory, query])

  const displayed = filtered.slice(0, 6)

  return (
    <section id="projects" className="py-14 sm:py-20 border-t border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <SectionHeader
            index="03"
            eyebrow="Selected Work"
            title="Featured Projects & Case Studies."
            subtitle="Explore real systems, architecture decisions, problem statements, and technical outcomes."
          />
          <Link
            to="/projects"
            className="btn-secondary shrink-0 self-start lg:self-auto mb-4 lg:mb-14"
          >
            Browse Full Archive
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Filters + Search */}
        <Reveal className="mb-10 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-mono-tech uppercase tracking-wider border transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[var(--border-strong)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative md:w-72 shrink-0">
            <Search className="w-4 h-4 text-[var(--text-subtle)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects or stack..."
              aria-label="Search projects"
              className="input-field pl-10 py-2 text-sm"
            />
          </div>
        </Reveal>

        {displayed.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayed.map((project, idx) => (
              <Reveal key={project.id} delay={idx * 0.05}>
                <ProjectCard project={project} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="surface-card rounded-2xl p-12 text-center">
            <p className="font-display text-lg text-[var(--text)]">No matching projects yet</p>
            <p className="text-sm text-[var(--text-subtle)] mt-2">
              {projects.length === 0
                ? 'Add your first project from the Admin Dashboard (/admin).'
                : 'Try clearing the search query or selecting another category.'}
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
