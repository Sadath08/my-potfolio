import React, { useState } from 'react'
import { Check, Copy, Github, Linkedin, Mail, MapPin, Phone, Send } from 'lucide-react'
import { Reveal, SectionHeader } from './UI'
import { api } from '../services/api'
import { buildMailtoHref } from '../constants'
import { useToast } from './Toast'

export function ContactSection({ profile }) {
  const { notify } = useToast()
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    website_hp: '', // Honeypot anti-spam field
  })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [copied, setCopied] = useState(false)

  const updateField = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }))
    if (submitted) setSubmitted(false)
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const copyEmail = async () => {
    if (!profile?.email) return
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      notify('Email copied to clipboard', 'info', 2200)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      notify('Could not copy automatically', 'error')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setSubmitting(true)
    try {
      const res = await api.submitContact(form)
      setSubmitted(true)
      setForm({ name: '', email: '', subject: '', message: '', website_hp: '' })
      notify(res.message || 'Message sent successfully!')
    } catch (err) {
      if (err.fields) setErrors(err.fields)
      notify(err.message || 'Failed to send message.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const mailtoHref = buildMailtoHref(profile?.email)

  return (
    <section id="contact" className="py-14 sm:py-20 border-t border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <SectionHeader
          index="09"
          eyebrow="Get in Touch"
          title={
            <>
              Have an interesting idea?
              <span className="block gradient-text">Let&apos;s build something meaningful.</span>
            </>
          }
          subtitle="Reach out directly via email or use the form below for engineering roles, AI collaborations, or project inquiries."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Contact Details */}
          <Reveal className="lg:col-span-5 space-y-5">
            <div className="surface-card rounded-2xl p-7 space-y-6">
              {profile?.email && (
                <div>
                  <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--text-subtle)] block mb-2">
                    Direct Email
                  </span>
                  <div className="flex items-center justify-between gap-3">
                    <a
                      href={mailtoHref}
                      className="font-display text-lg font-medium text-[var(--text)] hover:text-[var(--accent-cyan)] transition-colors truncate"
                    >
                      {profile.email}
                    </a>
                    <button
                      type="button"
                      onClick={copyEmail}
                      className="w-9 h-9 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] hover:border-[var(--accent-border)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] shrink-0 cursor-pointer"
                      aria-label="Copy email address"
                      title="Copy email"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  <a
                    href={mailtoHref}
                    className="btn-primary w-full mt-4 py-2.5 px-4 text-xs font-mono-tech uppercase tracking-[0.14em]"
                  >
                    <Mail className="w-4 h-4" />
                    Email Me Directly
                  </a>
                </div>
              )}

              {profile?.phone && (
                <div className="pt-5 border-t border-[var(--border)]">
                  <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--text-subtle)] block mb-2">
                    Phone
                  </span>
                  <a
                    href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-2 text-[var(--text)] hover:text-[var(--accent-cyan)] transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[var(--accent-cyan)]" />
                    {profile.phone}
                  </a>
                </div>
              )}

              {profile?.location && (
                <div className="pt-5 border-t border-[var(--border)]">
                  <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--text-subtle)] block mb-2">
                    Location
                  </span>
                  <p className="inline-flex items-center gap-2 text-[var(--text)]">
                    <MapPin className="w-4 h-4 text-[var(--accent-cyan)]" />
                    {profile.location}
                  </p>
                </div>
              )}

              {(profile?.github_url || profile?.linkedin_url) && (
                <div className="pt-5 border-t border-[var(--border)] flex flex-wrap gap-3">
                  {profile.linkedin_url && (
                    <a
                      href={profile.linkedin_url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary py-2.5 px-4 text-sm flex-1"
                    >
                      <Linkedin className="w-4 h-4" />
                      LinkedIn
                    </a>
                  )}
                  {profile.github_url && (
                    <a
                      href={profile.github_url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary py-2.5 px-4 text-sm flex-1"
                    >
                      <Github className="w-4 h-4" />
                      GitHub
                    </a>
                  )}
                </div>
              )}

              <div className="pt-5 border-t border-[var(--border)] flex items-start gap-3 text-sm text-[var(--text-subtle)]">
                <Mail className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                <p>
                  Messages are validated server-side and stored securely in the portfolio inbox.
                </p>
              </div>
            </div>
          </Reveal>

          {/* Contact Form */}
          <Reveal delay={0.1} className="lg:col-span-7">
            <form onSubmit={handleSubmit} className="surface-card rounded-2xl p-7 sm:p-9 space-y-5">
              {/* Honeypot field hidden from human users */}
              <input
                type="text"
                name="website_hp"
                value={form.website_hp}
                onChange={(e) => setForm({ ...form, website_hp: e.target.value })}
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                aria-hidden="true"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-mono-tech uppercase tracking-wider text-[var(--text-muted)] mb-2">
                    Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={updateField('name')}
                    placeholder="Your name"
                    className="input-field"
                  />
                  {errors.name && <p className="text-xs text-red-400 mt-1.5">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-xs font-mono-tech uppercase tracking-wider text-[var(--text-muted)] mb-2">
                    Email *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={updateField('email')}
                    placeholder="you@example.com"
                    className="input-field"
                  />
                  {errors.email && <p className="text-xs text-red-400 mt-1.5">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-xs font-mono-tech uppercase tracking-wider text-[var(--text-muted)] mb-2">
                  Subject *
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={form.subject}
                  onChange={updateField('subject')}
                  placeholder="Project inquiry, opportunity, or collaboration"
                  className="input-field"
                />
                {errors.subject && <p className="text-xs text-red-400 mt-1.5">{errors.subject}</p>}
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-mono-tech uppercase tracking-wider text-[var(--text-muted)] mb-2">
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={form.message}
                  onChange={updateField('message')}
                  placeholder="Share context about what you're building or how we can work together..."
                  className="input-field resize-y"
                />
                {errors.message && <p className="text-xs text-red-400 mt-1.5">{errors.message}</p>}
              </div>

              {submitted && (
                <div className="p-3.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 text-emerald-300 text-sm">
                  Your message has been delivered. Thank you for reaching out!
                </div>
              )}

              <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto px-7 py-3">
                <Send className="w-4 h-4" />
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
