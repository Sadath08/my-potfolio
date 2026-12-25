import React, { useMemo, useState } from 'react'
import { Reveal, SectionHeader } from './UI'
import { SkillIcon } from './SkillIcon'
import { SKILL_CATEGORIES } from '../constants'

export function SkillsSection({ skills = [] }) {
  const [activeCategory, setActiveCategory] = useState('All')

  const grouped = useMemo(() => {
    const map = new Map()
    for (const skill of skills) {
      const cat = skill.category || 'Other'
      if (!map.has(cat)) map.set(cat, [])
      map.get(cat).push(skill)
    }
    return Array.from(map.entries()).sort(([a], [b]) => {
      const ia = SKILL_CATEGORIES.indexOf(a)
      const ib = SKILL_CATEGORIES.indexOf(b)
      if (ia === -1 && ib === -1) return a.localeCompare(b)
      if (ia === -1) return 1
      if (ib === -1) return -1
      return ia - ib
    })
  }, [skills])

  if (!skills.length) return null

  const visibleGroups =
    activeCategory === 'All' ? grouped : grouped.filter(([cat]) => cat === activeCategory)

  return (
    <section id="skills" className="py-14 sm:py-20 border-t border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <SectionHeader
          index="02"
          eyebrow="Technical Stack"
          title="Tools & domains I build with."
          subtitle="Structured across languages, engineering layers, intelligence systems, and infrastructure."
        />

        {/* Category Filter Tabs */}
        <Reveal className="mb-10 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCategory('All')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono-tech uppercase tracking-wider transition-colors cursor-pointer border ${
              activeCategory === 'All'
                ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                : 'border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)] bg-[var(--surface)]'
            }`}
          >
            All ({skills.length})
          </button>
          {grouped.map(([cat, list]) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-mono-tech uppercase tracking-wider transition-colors cursor-pointer border ${
                activeCategory === cat
                  ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                  : 'border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)] bg-[var(--surface)]'
              }`}
            >
              {cat} ({list.length})
            </button>
          ))}
        </Reveal>

        {/* Architectural Category Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleGroups.map(([category, items], idx) => (
            <Reveal key={category} delay={idx * 0.04}>
              <div className="surface-card rounded-2xl p-6 h-full flex flex-col">
                <div className="flex items-center justify-between mb-5 pb-3 border-b border-[var(--border)]">
                  <h3 className="font-display font-semibold text-base text-[var(--text)]">
                    {category}
                  </h3>
                  <span className="font-mono-tech text-[11px] text-[var(--text-subtle)]">
                    {String(items.length).padStart(2, '0')}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {items.map((skill) => (
                    <div
                      key={skill.id}
                      className="group flex items-center gap-2.5 px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] hover:border-[var(--accent-border)] transition-colors"
                    >
                      <span className="text-[var(--accent-cyan)] group-hover:text-[var(--accent)] transition-colors">
                        <SkillIcon name={skill.icon} className="w-4 h-4" />
                      </span>
                      <div className="flex flex-col leading-tight">
                        <span className="text-sm font-medium text-[var(--text)]">{skill.name}</span>
                        {skill.proficiency && (
                          <span className="text-[10px] font-mono-tech uppercase tracking-wider text-[var(--text-subtle)]">
                            {skill.proficiency}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
