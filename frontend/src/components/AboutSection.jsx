import React from 'react'
import { Compass, Target, Layers, Quote } from 'lucide-react'
import { Reveal, SectionHeader } from './UI'

export function AboutSection({ profile }) {
  const stats = [
    { label: 'Projects Completed', value: profile?.stat_projects || '—' },
    { label: 'Technologies Used', value: profile?.stat_technologies || '—' },
    { label: 'Experience', value: profile?.stat_experience || '—' },
    { label: 'Awards & Honors', value: profile?.stat_certifications || '—' },
  ]

  return (
    <section id="about" className="py-14 sm:py-20 relative border-t border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <SectionHeader
          index="01"
          eyebrow="About Me"
          title="Engineering with clarity, curiosity, and purpose."
          subtitle={profile?.about_intro}
        />

        {/* Balanced equal-height 2-column layout — zero empty vertical gap */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Narrative Card */}
          <Reveal className="lg:col-span-7 flex">
            <div className="surface-card rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-5 w-full">
              <div className="space-y-5">
                <div>
                  <h3 className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--accent-cyan)] mb-2 flex items-center gap-2">
                    <Compass className="w-3.5 h-3.5" />
                    Background
                  </h3>
                  <p className="text-sm sm:text-[0.95rem] text-[var(--text-muted)] leading-relaxed whitespace-pre-line">
                    {profile?.background ||
                      'Update your academic and engineering background in the Admin Dashboard.'}
                  </p>
                </div>

                {profile?.career_goals && (
                  <div className="pt-4 border-t border-[var(--border)]">
                    <h3 className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--accent-cyan)] mb-2 flex items-center gap-2">
                      <Target className="w-3.5 h-3.5" />
                      Career Direction
                    </h3>
                    <p className="text-sm sm:text-[0.95rem] text-[var(--text-muted)] leading-relaxed">
                      {profile.career_goals}
                    </p>
                  </div>
                )}
              </div>

              {profile?.philosophy && (
                <div className="pt-4 border-t border-[var(--border)] flex gap-3.5">
                  <Quote className="w-4 h-4 text-[var(--accent)] shrink-0 mt-1" />
                  <div>
                    <p className="font-display text-base text-[var(--text)] leading-snug">
                      {profile.philosophy}
                    </p>
                    <span className="text-[10px] font-mono-tech uppercase tracking-widest text-[var(--text-subtle)] mt-1.5 block">
                      Engineering Philosophy
                    </span>
                  </div>
                </div>
              )}
            </div>
          </Reveal>

          {/* Right Structured Capabilities Card */}
          <Reveal delay={0.08} className="lg:col-span-5 flex flex-col gap-5">
            <div className="surface-card rounded-2xl p-6 flex-1">
              <h3 className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--accent-cyan)] mb-3.5 flex items-center gap-2">
                <Layers className="w-3.5 h-3.5" />
                Areas of Specialization
              </h3>
              <ul className="space-y-1.5">
                {(profile?.specializations || []).length > 0 ? (
                  profile.specializations.map((spec) => (
                    <li
                      key={spec}
                      className="flex items-center gap-2.5 text-sm text-[var(--text)] py-1.5 border-b border-[var(--border)] last:border-b-0"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0" />
                      {spec}
                    </li>
                  ))
                ) : (
                  <li className="text-sm text-[var(--text-subtle)]">
                    Add your specializations in /admin.
                  </li>
                )}
              </ul>
            </div>

            {(profile?.technical_interests || []).length > 0 && (
              <div className="surface-card rounded-2xl p-5">
                <h3 className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--text-subtle)] mb-3">
                  Technical Interests
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {profile.technical_interests.map((interest) => (
                    <span
                      key={interest}
                      className="px-2.5 py-1 text-xs rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-muted)]"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </Reveal>
        </div>

        {/* Compact Statistics Strip */}
        <Reveal delay={0.1} className="mt-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="surface-card rounded-xl px-5 py-4 flex flex-col justify-between"
              >
                <span className="font-display text-2xl sm:text-3xl font-semibold text-[var(--text)] tracking-tight">
                  {stat.value}
                </span>
                <span className="mt-1 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--text-subtle)]">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
