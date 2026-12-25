import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Cpu,
  Eye,
  FileCheck2,
  FileWarning,
  FolderKanban,
  Mail,
  Plus,
} from 'lucide-react'
import { api } from '../../services/api'
import { formatDate } from '../../hooks/useApp'
import { StatusPill } from '../../components/admin/AdminFields'

export function AdminOverview() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .getOverview()
      .then(setData)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="py-20 text-center text-sm font-mono-tech text-[var(--text-subtle)]">
        Loading overview...
      </div>
    )
  }

  const s = data?.stats || {}

  const cards = [
    {
      label: 'Published Projects',
      value: `${s.published_projects ?? 0} / ${s.total_projects ?? 0}`,
      icon: FolderKanban,
      to: '/admin/projects',
    },
    { label: 'Project Views', value: s.total_views ?? 0, icon: Eye, to: '/admin/projects' },
    { label: 'Skills Listed', value: s.total_skills ?? 0, icon: Cpu, to: '/admin/skills' },
    {
      label: 'Unread Messages',
      value: s.unread_messages ?? 0,
      icon: Mail,
      to: '/admin/messages',
      highlight: (s.unread_messages ?? 0) > 0,
    },
  ]

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-cyan)]">
            Dashboard
          </p>
          <h1 className="font-display text-3xl font-semibold mt-1">Portfolio Overview</h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/admin/projects" className="btn-primary py-2.5 px-4 text-sm">
            <Plus className="w-4 h-4" />
            Manage Projects
          </Link>
          <Link to="/admin/profile" className="btn-secondary py-2.5 px-4 text-sm">
            Edit Profile
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(({ label, value, icon: Icon, to, highlight }) => (
          <Link
            key={label}
            to={to}
            className="surface-card rounded-2xl p-5 flex flex-col justify-between hover:border-[var(--accent-border)]"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-subtle)]">
                {label}
              </span>
              <Icon
                className={`w-4 h-4 ${
                  highlight ? 'text-[var(--accent-cyan)]' : 'text-[var(--text-subtle)]'
                }`}
              />
            </div>
            <span className="font-display text-3xl font-semibold">{value}</span>
          </Link>
        ))}
      </div>

      {/* Resume Status Banner */}
      <div className="surface-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          {s.has_published_resume ? (
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-emerald-400">
              <FileCheck2 className="w-5 h-5" />
            </div>
          ) : (
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-400">
              <FileWarning className="w-5 h-5" />
            </div>
          )}
          <div>
            <p className="font-medium text-sm">
              {s.has_published_resume
                ? 'A published PDF resume is live on your portfolio.'
                : 'No published resume uploaded yet.'}
            </p>
            <p className="text-xs text-[var(--text-subtle)]">
              Previous resume versions remain private unless explicitly published.
            </p>
          </div>
        </div>
        <Link to="/admin/resume" className="btn-secondary py-2 px-4 text-xs shrink-0">
          Manage Resume
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Recent Projects & Messages */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold">Recent Projects</h2>
            <Link to="/admin/projects" className="text-xs text-[var(--accent-cyan)] hover:underline">
              View all
            </Link>
          </div>
          <div className="divide-y divide-[var(--border)]">
            {(data?.recent_projects || []).length === 0 ? (
              <p className="text-sm text-[var(--text-subtle)] py-4">No projects yet.</p>
            ) : (
              data.recent_projects.map((p) => (
                <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{p.title}</p>
                    <p className="text-xs text-[var(--text-subtle)]">{p.category}</p>
                  </div>
                  <StatusPill active={p.is_published} />
                </div>
              ))
            )}
          </div>
        </div>

        <div className="surface-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold">Recent Messages</h2>
            <Link to="/admin/messages" className="text-xs text-[var(--accent-cyan)] hover:underline">
              Open inbox
            </Link>
          </div>
          <div className="divide-y divide-[var(--border)]">
            {(data?.recent_messages || []).length === 0 ? (
              <p className="text-sm text-[var(--text-subtle)] py-4">No messages received yet.</p>
            ) : (
              data.recent_messages.map((m) => (
                <div key={m.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{m.subject}</p>
                    <p className="text-xs text-[var(--text-subtle)] truncate">
                      {m.name} &middot; {formatDate(m.created_at)}
                    </p>
                  </div>
                  <StatusPill
                    active={m.status === 'unread'}
                    activeLabel="Unread"
                    inactiveLabel={m.status}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
