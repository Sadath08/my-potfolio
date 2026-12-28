import React, { useEffect, useState } from 'react'
import {
  Archive,
  Bell,
  Check,
  ExternalLink,
  MailOpen,
  Reply,
  Send,
  Trash2,
} from 'lucide-react'
import { api } from '../../services/api'
import { useToast } from '../../components/Toast'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { formatDate } from '../../hooks/useApp'

const STATUS_TABS = ['', 'unread', 'read', 'replied', 'archived']

export function AdminMessages() {
  const { notify } = useToast()
  const [messages, setMessages] = useState([])
  const [emailConfigured, setEmailConfigured] = useState(true)
  const [filter, setFilter] = useState('')
  const [selected, setSelected] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [sendingReply, setSendingReply] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const load = async (status = filter) => {
    const res = await api.getAdminMessages(status)
    setMessages(res.messages || [])
    if (typeof res.email_configured === 'boolean') {
      setEmailConfigured(res.email_configured)
    }
  }

  useEffect(() => {
    load(filter).catch((err) => notify(err.message, 'error'))
  }, [filter])

  const selectMessage = async (m) => {
    setSelected(m)
    setReplyText(m.reply_text || '')
    if (m.status === 'unread') {
      try {
        const res = await api.updateMessageStatus(m.id, 'read')
        setSelected(res.message_item)
        await load()
      } catch {
        // non-blocking
      }
    }
  }

  const updateStatus = async (msg, status) => {
    try {
      const res = await api.updateMessageStatus(msg.id, status)
      notify(`Marked as ${status}.`, 'info', 1800)
      await load()
      if (selected?.id === msg.id) setSelected(res.message_item || { ...msg, status })
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  const handleSendReply = async (e) => {
    e.preventDefault()
    if (!selected || replyText.trim().length < 2) return
    setSendingReply(true)
    try {
      const res = await api.replyToMessage(selected.id, replyText.trim())
      setSelected(res.message_item)
      await load()
      notify(res.message, res.emailed ? 'success' : 'info', 4500)
    } catch (err) {
      notify(err.message || 'Failed to save reply.', 'error')
    } finally {
      setSendingReply(false)
    }
  }

  const handleDelete = async () => {
    try {
      await api.deleteMessage(deleteTarget.id)
      notify('Message deleted.')
      if (selected?.id === deleteTarget.id) {
        setSelected(null)
        setReplyText('')
      }
      setDeleteTarget(null)
      await load()
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-cyan)]">
            Inbox
          </p>
          <h1 className="font-display text-3xl font-semibold mt-1">Contact Messages</h1>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono-tech ${
            emailConfigured
              ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-500'
              : 'border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-300'
          }`}
        >
          <Bell className="w-3.5 h-3.5" />
          {emailConfigured ? 'Email alerts active' : 'SMTP email alerts not set'}
        </span>
      </div>

      {!emailConfigured && (
        <div className="p-4 rounded-xl border border-amber-500/35 bg-amber-500/10 text-xs leading-relaxed text-[var(--text-muted)]">
          To get email notifications in <strong>sadaths640@gmail.com</strong> and send replies
          directly from here, set <code className="font-mono-tech">SMTP_USER</code>,{' '}
          <code className="font-mono-tech">SMTP_PASSWORD</code> (Gmail App Password), and{' '}
          <code className="font-mono-tech">NOTIFY_EMAIL</code> in your server environment variables
          (Vercel Project Settings or <code className="font-mono-tech">backend/.env</code>).
          Messages and replies are always saved permanently in your inbox.
        </div>
      )}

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
        {/* Message List */}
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
                onClick={() => selectMessage(m)}
                className={`w-full text-left surface-card rounded-xl p-4 transition-colors cursor-pointer ${
                  selected?.id === m.id ? 'border-[var(--accent)]' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-medium text-sm truncate flex items-center gap-1.5">
                    {m.status === 'unread' && (
                      <span className="w-2 h-2 rounded-full bg-[var(--accent-cyan)]" />
                    )}
                    {m.name}
                  </span>
                  <span
                    className={`text-[10px] font-mono-tech uppercase px-1.5 py-0.5 rounded border ${
                      m.status === 'replied'
                        ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-500'
                        : 'border-[var(--border)] text-[var(--text-subtle)]'
                    }`}
                  >
                    {m.status}
                  </span>
                </div>
                <p className="text-sm text-[var(--text)] truncate">{m.subject}</p>
                <div className="flex items-center justify-between text-xs text-[var(--text-subtle)] mt-1">
                  <span>{formatDate(m.created_at)}</span>
                  {m.reply_text && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-emerald-500 font-mono-tech">
                      <Reply className="w-3 h-3" />
                      Replied
                    </span>
                  )}
                </div>
              </button>
            ))
          )}
        </div>

        {/* Message Detail & Persistent Reply Thread */}
        <div className="lg:col-span-7">
          {selected ? (
            <div className="surface-card rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[var(--border)]">
                <div>
                  <h2 className="font-display text-xl font-semibold">{selected.subject}</h2>
                  <p className="text-sm text-[var(--text-muted)] mt-1">
                    From <span className="text-[var(--text)]">{selected.name}</span> &lt;
                    <a
                      href={`mailto:${selected.email}`}
                      className="text-[var(--accent-cyan)] hover:underline"
                    >
                      {selected.email}
                    </a>
                    &gt;
                  </p>
                  <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs font-mono-tech text-[var(--text-subtle)]">
                    <span>{formatDate(selected.created_at)}</span>
                    {selected.email_notified && (
                      <span className="text-emerald-500">&middot; Email alert sent</span>
                    )}
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded text-[10px] font-mono-tech uppercase border border-[var(--border)] bg-[var(--bg-elevated)]">
                  {selected.status}
                </span>
              </div>

              {/* Original Visitor Message (always kept) */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 text-sm sm:text-base text-[var(--text)] leading-relaxed whitespace-pre-line">
                {selected.message}
              </div>

              {/* Saved Reply Thread */}
              {selected.reply_text && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono-tech text-emerald-500">
                    <span className="inline-flex items-center gap-1.5">
                      <Reply className="w-3.5 h-3.5" />
                      Your Reply
                    </span>
                    {selected.replied_at && (
                      <span className="text-[var(--text-subtle)]">
                        {formatDate(selected.replied_at)}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[var(--text)] leading-relaxed whitespace-pre-line">
                    {selected.reply_text}
                  </p>
                </div>
              )}

              {/* Inline Reply Composer */}
              <form onSubmit={handleSendReply} className="space-y-3 pt-2 border-t border-[var(--border)]">
                <label
                  htmlFor="admin-reply-text"
                  className="block text-xs font-mono-tech uppercase tracking-wider text-[var(--text-muted)]"
                >
                  {selected.reply_text ? 'Update / Send Another Reply' : 'Write a Reply'}
                </label>
                <textarea
                  id="admin-reply-text"
                  rows={4}
                  required
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Reply to ${selected.name}... (kept permanently with this message)`}
                  className="input-field resize-y"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="submit"
                    disabled={sendingReply}
                    className="btn-primary py-2 px-4 text-xs"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {sendingReply
                      ? 'Saving...'
                      : emailConfigured
                        ? 'Send Reply & Save'
                        : 'Save Reply'}
                  </button>
                  <a
                    href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(selected.subject)}`}
                    className="btn-secondary py-2 px-3 text-xs"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open in Email App
                  </a>
                  <button
                    type="button"
                    onClick={() => updateStatus(selected, 'replied')}
                    className="btn-secondary py-2 px-3 text-xs"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Mark Replied
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStatus(selected, 'read')}
                    className="btn-secondary py-2 px-3 text-xs"
                  >
                    <MailOpen className="w-3.5 h-3.5" />
                    Read
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStatus(selected, 'archived')}
                    className="btn-secondary py-2 px-3 text-xs"
                  >
                    <Archive className="w-3.5 h-3.5" />
                    Archive
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(selected)}
                    className="ml-auto p-2 rounded-lg text-red-400 hover:bg-red-500/15 cursor-pointer"
                    aria-label="Delete message"
                    title="Delete message permanently"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="surface-card rounded-2xl p-14 text-center text-sm text-[var(--text-subtle)]">
              Select a message to read and reply. Messages stay in your inbox even after replying.
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete message?"
        description="This contact submission and any saved reply will be permanently deleted."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
