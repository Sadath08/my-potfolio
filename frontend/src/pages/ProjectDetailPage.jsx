import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileText,
  Github,
  Layers,
  Sparkles,
} from 'lucide-react'
import { api, resolveAssetUrl } from '../services/api'
import { LoadingScreen, Reveal } from '../components/UI'
import { useDocumentMeta } from '../hooks/useApp'

function CaseSection({ number, title, children }) {
  if (!children) return null
  return (
    <Reveal className="surface-card rounded-2xl p-7 sm:p-9">
      <div className="flex items-center gap-3 mb-4 font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-cyan)]">
        <span className="text-[var(--accent)]">{number}</span>
        <span>{title}</span>
      </div>
      <div className="text-[var(--text-muted)] leading-relaxed whitespace-pre-line text-sm sm:text-base">
        {children}
      </div>
    </Reveal>
  )
}

export function ProjectDetailPage({ profile }) {
  const { slug } = useParams()
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    api
      .getProjectDetail(slug)
      .then((res) => {
        if (active) setProject(res.project)
      })
      .catch((err) => {
        if (active) setError(err.message || 'Project not found.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [slug])

  useDocumentMeta({
    title: project
      ? `${project.title} — ${profile?.name || 'Portfolio'}`
      : `Project Details — ${profile?.name || 'Portfolio'}`,
    description: project?.short_description,
    ogImage: resolveAssetUrl(project?.cover_image),
  })

  if (loading) return <LoadingScreen />

  if (error || !project) {
    return (
      <div className="pt-36 pb-24 max-w-2xl mx-auto px-5 text-center">
        <h1 className="font-display text-3xl font-semibold mb-3">Project not found</h1>
        <p className="text-[var(--text-muted)] mb-8">{error || 'This project may be unpublished.'}</p>
        <Link to="/projects" className="btn-primary">
          <ArrowLeft className="w-4 h-4" />
          Back to Projects
        </Link>
      </div>
    )
  }

  const cover = resolveAssetUrl(project.cover_image)
  const docUrl = resolveAssetUrl(project.document_url)

  return (
    <article className="pt-28 pb-24">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 text-xs font-mono-tech uppercase tracking-wider text-[var(--text-subtle)] hover:text-[var(--text)] mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          All Projects
        </Link>

        {/* Hero Header */}
        <header className="mb-10">
          <div className="flex flex-wrap items-center gap-2.5 mb-5">
            <span className="px-3 py-1 rounded-md text-xs font-mono-tech uppercase tracking-wider border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
              {project.category}
            </span>
            <span className="px-3 py-1 rounded-md text-xs font-mono-tech uppercase tracking-wider border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]">
              {project.status}
            </span>
            {project.is_featured && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-md text-xs font-mono-tech uppercase tracking-wider bg-[var(--accent)] text-white">
                <Sparkles className="w-3 h-3" />
                Featured
              </span>
            )}
            {project.project_date && (
              <span className="inline-flex items-center gap-1.5 text-xs font-mono-tech text-[var(--text-subtle)] ml-1">
                <Calendar className="w-3.5 h-3.5" />
                {project.project_date}
              </span>
            )}
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-[var(--text)]">
            {project.title}
          </h1>

          <p className="mt-5 text-lg text-[var(--text-muted)] leading-relaxed max-w-3xl">
            {project.short_description}
          </p>

          {/* Action Links */}
          <div className="mt-7 flex flex-wrap gap-3">
            {project.live_url && (
              <a href={project.live_url} target="_blank" rel="noreferrer" className="btn-primary">
                <ExternalLink className="w-4 h-4" />
                Live Demonstration
              </a>
            )}
            {project.github_url && (
              <a href={project.github_url} target="_blank" rel="noreferrer" className="btn-secondary">
                <Github className="w-4 h-4" />
                GitHub Repository
              </a>
            )}
            {docUrl && (
              <a href={docUrl} target="_blank" rel="noreferrer" className="btn-secondary">
                <FileText className="w-4 h-4" />
                Project Document
              </a>
            )}
          </div>
        </header>

        {/* Cover Image */}
        {cover && (
          <Reveal className="mb-10 surface-card rounded-2xl overflow-hidden aspect-[16/9]">
            <img src={cover} alt={project.title} className="w-full h-full object-cover" />
          </Reveal>
        )}

        {/* Technologies */}
        {(project.technologies || []).length > 0 && (
          <Reveal className="surface-card rounded-2xl p-6 mb-6">
            <div className="flex items-center gap-2 font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--text-subtle)] mb-3">
              <Layers className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
              Technologies &amp; Tools
            </div>
            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="px-3 py-1.5 rounded-lg text-xs font-mono-tech border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text)]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </Reveal>
        )}

        {/* Structured Case Study Sections */}
        <div className="space-y-6">
          <CaseSection number="01" title="Project Overview">
            {project.detailed_explanation}
          </CaseSection>

          <CaseSection number="02" title="Problem Statement">
            {project.problem_statement}
          </CaseSection>

          <CaseSection number="03" title="Objectives">
            {project.objectives}
          </CaseSection>

          <CaseSection number="04" title="Proposed Methodology">
            {project.methodology}
          </CaseSection>

          <CaseSection number="05" title="Proposed Solution">
            {project.proposed_solution}
          </CaseSection>

          {(project.key_features || []).length > 0 && (
            <Reveal className="surface-card rounded-2xl p-7 sm:p-9">
              <div className="flex items-center gap-3 mb-5 font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-cyan)]">
                <span className="text-[var(--accent)]">06</span>
                <span>Key Features</span>
              </div>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {project.key_features.map((feat, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 p-3.5 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] text-sm text-[var(--text)]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[var(--accent-cyan)] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}

          {(project.architecture_images || []).length > 0 && (
            <Reveal className="surface-card rounded-2xl p-7 sm:p-9">
              <div className="flex items-center gap-3 mb-5 font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-cyan)]">
                <span className="text-[var(--accent)]">07</span>
                <span>Architecture &amp; Workflow Diagrams</span>
              </div>
              <div className="grid grid-cols-1 gap-5">
                {project.architecture_images.map((src, i) => {
                  const url = resolveAssetUrl(src)
                  const isPdf = url.toLowerCase().endsWith('.pdf')
                  return isPdf ? (
                    <a
                      key={i}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary justify-start"
                    >
                      <FileText className="w-4 h-4" />
                      Open Architecture Diagram PDF #{i + 1}
                    </a>
                  ) : (
                    <div
                      key={i}
                      className="rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--bg-elevated)]"
                    >
                      <img
                        src={url}
                        alt={`${project.title} architecture ${i + 1}`}
                        loading="lazy"
                        className="w-full h-auto"
                      />
                    </div>
                  )
                })}
              </div>
            </Reveal>
          )}

          <CaseSection number="08" title="Implementation Details">
            {project.implementation_details}
          </CaseSection>

          <CaseSection number="09" title="Results & Outcomes">
            {project.results_outcomes}
          </CaseSection>

          {(project.screenshots || []).length > 0 && (
            <Reveal className="surface-card rounded-2xl p-7 sm:p-9">
              <div className="flex items-center gap-3 mb-5 font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-cyan)]">
                <span className="text-[var(--accent)]">10</span>
                <span>Screenshots</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {project.screenshots.map((src, i) => (
                  <div
                    key={i}
                    className="rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--bg-elevated)]"
                  >
                    <img
                      src={resolveAssetUrl(src)}
                      alt={`${project.title} screenshot ${i + 1}`}
                      loading="lazy"
                      className="w-full h-auto"
                    />
                  </div>
                ))}
              </div>
            </Reveal>
          )}
        </div>
      </div>
    </article>
  )
}
