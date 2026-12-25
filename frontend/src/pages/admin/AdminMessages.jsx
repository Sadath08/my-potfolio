import React, { useEffect, useState } from 'react'
import { Archive, Check, Mail, MailOpen, Trash2 } from 'lucide-react'
import { api } from '../../services/api'
import { useToast } from '../../components/Toast'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { formatDate } from '../../hooks/useApp'

const STATUS_TABS = ['', 'unread', 'read', 'replied', 'archived']

export function AdminMessages() {
  const { notify } = useToast()
  const [messages, setMessages] = useState([])
  const [filter, setFilter] = useState('')
  const [selected, setSelected] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const load = async (status = filter) => {
    const res = await api.getAdminMessages(status)
    setMessages(res.messages || [])
  }

  useEffect(() => {
    load(filter).catch((err) => notify(err.message, 'error'))
  }, [filter])

  const updateStatus = async (msg, status) => {
    try {
      await api.updateMessageStatus(msg.id, status)
      notify(`Marked as ${status}.`, 'info', 1800)
      await load()
      if (selected?.id === msg.id) setSelected({ ...msg, status })
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  const handleDelete = async () => {
    try {
      await api.deleteMessage(deleteTarget.id)
      notify('Message deleted.')
      if (selected?.id === deleteTarget.id) setSelected(null)
      setDeleteTarget(null)
      await load()
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-cyan)]">Inbox</p>
        <h1 className="font-display text-3xl font-semibold mt-1">Contact Messages</h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab || 'all'}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono-tech uppercase tracking-wider border cursor-pointer ${
              filter === tab
                ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]'
            }`}
          >
            {tab || 'All'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-2.5">
          {messages.length === 0 ? (
            <div className="surface-card rounded-2xl p-8 text-center text-sm text-[var(--text-subtle)]">
              No messages in this view.
            </div>
          ) : (
            messages.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setSelected(m)
                  if (m.status === 'unread') updateStatus(m, 'read')
                }}
                className={`w-full text-left surface-card rounded-xl p-4 transition-colors cursor-pointer ${
                  selected?.id === m.id ? 'border-[var(--accent)]' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-medium text-sm truncate flex items-center gap-1.5">
                    {m.status === 'unread' && <span className="w-2 h-2 rounded-full bg-[var(--accent-cyan)]" />}
                    {m.name}
                  </span>
                  <span className="text-[10px] font-mono-tech uppercase text-[var(--text-subtle)]">
                    {m.status}
                  </span>
                </div>
                <p className="text-sm text-[var(--text)] truncate">{m.subject}</p>
                <p className="text-xs text-[var(--text-subtle)] mt-1">{formatDate(m.created_at)}</p>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-7">
          {selected ? (
            <div className="surface-card rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[var(--border)]">
                <div>
                  <h2 className="font-display text-xl font-semibold">{selected.subject}</h2>
                  <p className="text-sm text-[var(--text-muted)] mt-1">
                    From <span className="text-[var(--text)]">{selected.name}</span> &lt;
                    <a href={`mailto:${selected.email}`} className="text-[var(--accent-cyan)] hover:underline">
                      {selected.email}
                    </a>
                    &gt;
                  </p>
                  <p className="text-xs font-mono-tech text-[var(--text-subtle)] mt-1">
                    {formatDate(selected.created_at)}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded text-[10px] font-mono-tech uppercase border border-[var(--border)] bg-[var(--bg-elevated)]">
                  {selected.status}
                </span>
              </div>

              <div className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed whitespace-pre-line min-h-[120px]">
                {selected.message}
              </div>

              <div className="flex flex-wrap gap-2 pt-4 border-t border-[var(--border)]">
                <a href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(selected.subject)}`} className="btn-primary py-2 px-4 text-xs">
                  <Mail className="w-3.5 h-3.5" />
                  Reply via Email
                </a>
                <button type="button" onClick={() => updateStatus(selected, 'replied')} className="btn-secondary py-2 px-3 text-xs">
                  <Check className="w-3.5 h-3.5" />
                  Mark Replied
                </button>
                <button type="button" onClick={() => updateStatus(selected, 'read')} className="btn-secondary py-2 px-3 text-xs">
                  <MailOpen className="w-3.5 h-3.5" />
                  Read
                </button>
                <button type="button" onClick={() => updateStatus(selected, 'archived')} className="btn-secondary py-2 px-3 text-xs">
                  <Archive className="w-3.5 h-3.5" />
                  Archive
                </button>
                <button type="button" onClick={() => setDeleteTarget(selected)} className="ml-auto p-2 rounded-lg text-red-400 hover:bg-red-500/15 cursor-pointer" aria-label="Delete message">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="surface-card rounded-2xl p-14 text-center text-sm text-[var(--text-subtle)]">
              Select a message to read and manage it.
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog open={!!deleteTarget} title="Delete message?" description="This contact submission will be permanently deleted." confirmLabel="Delete" onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} />
    </div>
  )
}
