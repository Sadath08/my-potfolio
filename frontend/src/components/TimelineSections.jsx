import React from 'react'
import { Briefcase, GraduationCap, MapPin } from 'lucide-react'
import { Reveal, SectionHeader } from './UI'

export function ExperienceSection({ experiences = [] }) {
  return (
    <section id="experience" className="py-14 sm:py-20 border-t border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <SectionHeader
          index="04"
          eyebrow="Experience"
          title="Career Timeline."
          subtitle="Roles, engineering ownership, and practical contributions — managed dynamically through the admin dashboard."
        />

        {experiences.length === 0 ? (
          <Reveal>
            <div className="surface-card rounded-2xl p-10 text-center max-w-2xl">
              <Briefcase className="w-7 h-7 text-[var(--accent-cyan)] mx-auto mb-3 opacity-80" />
              <p className="font-display text-lg text-[var(--text)]">No experience entries added yet</p>
              <p className="text-sm text-[var(--text-subtle)] mt-2">
                Add internships, roles, freelance work, or leadership positions from{' '}
                <span className="font-mono-tech text-[var(--text-muted)]">/admin</span>.
              </p>
            </div>
          </Reveal>
        ) : (
          <div className="relative pl-6 sm:pl-10 border-l border-[var(--border-strong)] space-y-10 max-w-4xl">
            {experiences.map((exp, idx) => (
              <Reveal key={exp.id} delay={idx * 0.06} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[31px] sm:-left-[47px] top-1.5 w-3.5 h-3.5 rounded-full border-2 border-[var(--accent)] bg-[var(--bg)]"
                />
                <div className="surface-card rounded-2xl p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent-cyan)]">
                      {exp.start_date} — {exp.is_current ? 'Present' : exp.end_date || 'Present'}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-mono-tech uppercase tracking-wider border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-muted)]">
                      {exp.employment_type}
                    </span>
                  </div>

                  <h3 className="font-display text-2xl font-semibold text-[var(--text)]">
                    {exp.job_title}
                  </h3>
                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[var(--text-muted)]">
                    <span className="font-medium text-[var(--text)]">{exp.organization}</span>
                    {exp.location && (
                      <span className="inline-flex items-center gap-1 text-[var(--text-subtle)]">
                        <MapPin className="w-3.5 h-3.5" />
                        {exp.location}
                      </span>
                    )}
                  </div>

                  {exp.description && (
                    <p className="mt-4 text-sm sm:text-base text-[var(--text-muted)] leading-relaxed whitespace-pre-line">
                      {exp.description}
                    </p>
                  )}

                  {(exp.responsibilities || []).length > 0 && (
                    <ul className="mt-4 space-y-2">
                      {exp.responsibilities.map((item, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-[var(--text-muted)]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] mt-2 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {(exp.technologies || []).length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {exp.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="px-2.5 py-1 rounded-md text-[11px] font-mono-tech border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-muted)]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export function EducationSection({ education = [] }) {
  return (
    <section id="education" className="py-14 sm:py-20 border-t border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <SectionHeader
          index="05"
          eyebrow="Education"
          title="Academic Background."
          subtitle="Degrees, foundations, and academic milestones."
        />

        {education.length === 0 ? (
          <Reveal>
            <div className="surface-card rounded-2xl p-10 text-center max-w-2xl">
              <GraduationCap className="w-7 h-7 text-[var(--accent-cyan)] mx-auto mb-3 opacity-80" />
              <p className="font-display text-lg text-[var(--text)]">No education entries added yet</p>
              <p className="text-sm text-[var(--text-subtle)] mt-2">
                Add your academic timeline anytime in{' '}
                <span className="font-mono-tech text-[var(--text-muted)]">/admin</span>.
              </p>
            </div>
          </Reveal>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {education.map((edu, idx) => (
              <Reveal key={edu.id} delay={idx * 0.05}>
                <div className="surface-card rounded-2xl p-7 h-full flex flex-col">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] flex items-center justify-center text-[var(--accent-cyan)]">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <span className="font-mono-tech text-xs text-[var(--text-subtle)]">
                      {edu.start_year} — {edu.graduation_year || 'Present'}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-semibold text-[var(--text)]">
                    {edu.degree}
                  </h3>
                  {edu.field_of_study && (
                    <p className="text-sm text-[var(--accent-cyan)] mt-1">{edu.field_of_study}</p>
                  )}
                  <p className="text-sm text-[var(--text-muted)] mt-1 font-medium">
                    {edu.institution}
                  </p>

                  {edu.description && (
                    <p className="mt-4 text-sm text-[var(--text-muted)] leading-relaxed">
                      {edu.description}
                    </p>
                  )}

                  {(edu.achievements || []).length > 0 && (
                    <ul className="mt-4 pt-4 border-t border-[var(--border)] space-y-2">
                      {edu.achievements.map((ach, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-[var(--text-muted)]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-cyan)] mt-2 shrink-0" />
                          <span>{ach}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
