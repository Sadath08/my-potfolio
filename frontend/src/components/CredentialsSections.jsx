import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Award, BookOpen, Download, ExternalLink, Eye, FileText, X } from 'lucide-react'
import { Reveal, SectionHeader } from './UI'
import { api, resolveAssetUrl } from '../services/api'
import { formatDate, formatFileSize } from '../hooks/useApp'

export function CertificationsSection({ certifications = [] }) {
  return (
    <section id="certifications" className="py-14 sm:py-20 border-t border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <SectionHeader
          index="06"
          eyebrow="Awards & Recognition"
          title="Achievements & Certifications."
          subtitle="Hackathon recognitions, awards, technical certifications, and competitive milestones."
        />

        {certifications.length === 0 ? (
          <Reveal>
            <div className="surface-card rounded-2xl p-10 text-center max-w-2xl">
              <Award className="w-7 h-7 text-[var(--accent-cyan)] mx-auto mb-3 opacity-80" />
              <p className="font-display text-lg text-[var(--text)]">No certifications added yet</p>
              <p className="text-sm text-[var(--text-subtle)] mt-2">
                Upload certificates or PDF proofs anytime from{' '}
                <span className="font-mono-tech text-[var(--text-muted)]">/admin</span>.
              </p>
            </div>
          </Reveal>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {certifications.map((cert, idx) => {
              const attach = resolveAssetUrl(cert.attachment_url)
              return (
                <Reveal key={cert.id} delay={idx * 0.04}>
                  <div className="surface-card rounded-2xl p-6 h-full flex flex-col">
                    {attach && cert.attachment_type === 'image' && (
                      <div className="mb-4 rounded-xl overflow-hidden border border-[var(--border)] aspect-[16/10] bg-[var(--bg-elevated)]">
                        <img
                          src={attach}
                          alt={cert.title}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="px-2.5 py-0.5 rounded-md text-[10px] font-mono-tech uppercase tracking-wider border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
                        {cert.kind || 'certification'}
                      </span>
                      <span className="font-mono-tech text-xs text-[var(--text-subtle)]">
                        {cert.issue_date}
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-semibold text-[var(--text)] leading-snug">
                      {cert.title}
                    </h3>
                    {cert.issuer && (
                      <p className="text-sm text-[var(--text-muted)] mt-1">{cert.issuer}</p>
                    )}
                    {cert.description && (
                      <p className="text-sm text-[var(--text-subtle)] mt-3 leading-relaxed flex-1">
                        {cert.description}
                      </p>
                    )}

                    <div className="mt-5 pt-4 border-t border-[var(--border)] flex flex-wrap items-center gap-3">
                      {cert.verification_url && (
                        <a
                          href={cert.verification_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-mono-tech uppercase tracking-wider text-[var(--accent-cyan)] hover:underline"
                        >
                          Verify
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {attach && (
                        <a
                          href={attach}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-mono-tech uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--text)]"
                        >
                          <FileText className="w-3 h-3" />
                          View Attachment
                        </a>
                      )}
                    </div>
                  </div>
                </Reveal>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

export function PublicationsSection({ publications = [] }) {
  return (
    <section id="publications" className="py-14 sm:py-20 border-t border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <SectionHeader
          index="07"
          eyebrow="Research"
          title="Research & Publications."
          subtitle="Academic papers, technical preprints, and investigative writing."
        />

        {publications.length === 0 ? (
          <Reveal>
            <div className="surface-card rounded-2xl p-10 text-center max-w-2xl">
              <BookOpen className="w-7 h-7 text-[var(--accent-cyan)] mx-auto mb-3 opacity-80" />
              <p className="font-display text-lg text-[var(--text)]">No publications listed yet</p>
              <p className="text-sm text-[var(--text-subtle)] mt-2">
                Add papers, abstracts, DOIs, and PDF attachments in{' '}
                <span className="font-mono-tech text-[var(--text-muted)]">/admin</span>, or hide
                this section from the Sections manager.
              </p>
            </div>
          </Reveal>
        ) : (
          <div className="space-y-5 max-w-4xl">
            {publications.map((pub, idx) => {
              const pdf = resolveAssetUrl(pub.pdf_url)
              return (
                <Reveal key={pub.id} delay={idx * 0.05}>
                  <article className="surface-card rounded-2xl p-6 sm:p-8">
                    <div className="flex flex-wrap items-center gap-3 mb-3 text-xs font-mono-tech">
                      {pub.domain && (
                        <span className="px-2.5 py-0.5 rounded border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)] uppercase tracking-wider">
                          {pub.domain}
                        </span>
                      )}
                      {pub.publication_date && (
                        <span className="text-[var(--text-subtle)]">{pub.publication_date}</span>
                      )}
                    </div>

                    <h3 className="font-display text-xl sm:text-2xl font-semibold text-[var(--text)] leading-snug">
                      {pub.title}
                    </h3>
                    {pub.authors && (
                      <p className="text-sm text-[var(--text-muted)] mt-2">{pub.authors}</p>
                    )}
                    {pub.publication_venue && (
                      <p className="text-xs font-mono-tech text-[var(--accent-cyan)] mt-1">
                        {pub.publication_venue}
                      </p>
                    )}
                    {pub.abstract && (
                      <p className="text-sm text-[var(--text-muted)] mt-4 leading-relaxed">
                        {pub.abstract}
                      </p>
                    )}

                    <div className="mt-5 pt-4 border-t border-[var(--border)] flex flex-wrap gap-3">
                      {pub.doi_url && (
                        <a
                          href={pub.doi_url}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-secondary py-2 px-4 text-xs"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          DOI / Publication
                        </a>
                      )}
                      {pdf && (
                        <a
                          href={pdf}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-primary py-2 px-4 text-xs"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          Read PDF
                        </a>
                      )}
                    </div>
                  </article>
                </Reveal>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

export function ResumeSection({ resume }) {
  const [previewOpen, setPreviewOpen] = useState(false)

  return (
    <section id="resume" className="py-14 sm:py-20 border-t border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal>
          <div className="surface-card rounded-3xl p-8 sm:p-11 lg:p-12 relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 w-80 h-80 rounded-full opacity-15 blur-[90px]"
              style={{ background: 'var(--accent)' }}
            />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-7">
              <div className="max-w-2xl">
                <span className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-cyan)]">
                  08 — Curriculum Vitae
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-2.5 text-[var(--text)]">
                  Resume &amp; Technical Profile.
                </h2>
                {resume ? (
                  <div className="mt-3 space-y-1.5">
                    <p className="text-[var(--text-muted)] text-sm sm:text-base">
                      Preview my latest resume right here or download a copy as PDF.
                    </p>
                    <p className="font-mono-tech text-xs text-[var(--text-subtle)]">
                      {resume.original_filename} &middot; {formatFileSize(resume.file_size)} &middot;
                      Updated {formatDate(resume.uploaded_at)}
                    </p>
                  </div>
                ) : (
                  <p className="mt-3 text-[var(--text-muted)]">
                    No published resume has been uploaded yet. Upload a PDF in the Admin Dashboard
                    to enable instant browser viewing and download.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {resume ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setPreviewOpen(true)}
                      className="btn-secondary px-6 py-3 text-sm"
                    >
                      <Eye className="w-4 h-4" />
                      Preview Resume
                    </button>
                    <a
                      href={api.resumeDownloadUrl(false)}
                      className="btn-primary px-6 py-3 text-sm"
                    >
                      <Download className="w-4 h-4" />
                      Download PDF
                    </a>
                  </>
                ) : (
                  <span className="px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] text-xs font-mono-tech uppercase tracking-wider text-[var(--text-subtle)]">
                    Upload via /admin/resume
                  </span>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      {/* In-Page PDF Preview Modal */}
      <AnimatePresence>
        {previewOpen && resume && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label="Resume Preview"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPreviewOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.2 }}
              className="relative z-10 surface-card rounded-2xl w-full max-w-5xl h-[88vh] flex flex-col overflow-hidden"
            >
              <div className="px-5 py-3.5 border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-3 shrink-0 bg-[var(--bg-elevated)]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="w-4 h-4 text-[var(--accent-cyan)] shrink-0" />
                  <span className="font-display font-semibold text-sm truncate">
                    {resume.original_filename}
                  </span>
                  <span className="hidden sm:inline font-mono-tech text-[11px] text-[var(--text-subtle)]">
                    ({formatFileSize(resume.file_size)})
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={api.resumeDownloadUrl(true)}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary py-1.5 px-3 text-xs"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open in Tab
                  </a>
                  <a
                    href={api.resumeDownloadUrl(false)}
                    className="btn-primary py-1.5 px-3 text-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </a>
                  <button
                    type="button"
                    onClick={() => setPreviewOpen(false)}
                    aria-label="Close resume preview"
                    className="w-8 h-8 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-hover)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 bg-zinc-950">
                <iframe
                  src={`${api.resumeDownloadUrl(true)}#toolbar=1&navpanes=0`}
                  title="Syed Sadath Khadri Resume Preview"
                  className="w-full h-full border-0"
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  )
}
