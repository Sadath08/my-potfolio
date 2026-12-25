import React, { useEffect, useRef, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { CheckCircle2, Download, Eye, FileText, Lock, Trash2, Upload } from 'lucide-react'
import { api } from '../../services/api'
import { useToast } from '../../components/Toast'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { formatDate, formatFileSize } from '../../hooks/useApp'
import { FieldLabel, StatusPill } from '../../components/admin/AdminFields'

export function AdminResume() {
  const { notify } = useToast()
  const { onDataChanged } = useOutletContext() || {}
  const fileRef = useRef(null)
  const [resumes, setResumes] = useState([])
  const [notes, setNotes] = useState('')
  const [publishNow, setPublishNow] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const load = async () => {
    const res = await api.getAdminResumes()
    setResumes(res.resumes || [])
  }

  useEffect(() => {
    load().catch((err) => notify(err.message, 'error'))
  }, [])

  const handleUpload = async (e) => {
    e.preventDefault()
    const file = fileRef.current?.files?.[0]
    if (!file) {
      notify('Please choose a PDF file.', 'error')
      return
    }
    setUploading(true)
    try {
      await api.uploadResume(file, notes, publishNow)
      notify('Resume uploaded successfully.')
      setNotes('')
      if (fileRef.current) fileRef.current.value = ''
      await load()
      if (onDataChanged) onDataChanged()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setUploading(false)
    }
  }

  const handlePublish = async (id) => {
    try {
      await api.publishResume(id)
      notify('Published resume updated.')
      await load()
      if (onDataChanged) onDataChanged()
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  const handleDelete = async () => {
    try {
      await api.deleteResume(deleteTarget.id)
      notify('Resume version deleted.')
      setDeleteTarget(null)
      await load()
      if (onDataChanged) onDataChanged()
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-cyan)]">
          Documents
        </p>
        <h1 className="font-display text-3xl font-semibold mt-1">Resume Management</h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          Only one resume version is public at a time. Previous versions stay private and cannot be
          accessed without admin authentication.
        </p>
      </div>

      {/* Upload Form */}
      <form onSubmit={handleUpload} className="surface-card rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold flex items-center gap-2">
          <Upload className="w-4 h-4 text-[var(--accent-cyan)]" />
          Upload New PDF Resume
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <FieldLabel required>PDF File</FieldLabel>
            <input ref={fileRef} type="file" accept="application/pdf,.pdf" required className="input-field py-2 text-sm" />
          </div>
          <div>
            <FieldLabel>Version Notes (private)</FieldLabel>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Tailored for ML Engineer roles"
              className="input-field"
            />
          </div>
        </div>
        <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={publishNow}
            onChange={(e) => setPublishNow(e.target.checked)}
            className="accent-[var(--accent)]"
          />
          Publish immediately (replaces current public resume)
        </label>
        <div>
          <button type="submit" disabled={uploading} className="btn-primary py-2.5 px-6 text-sm">
            {uploading ? 'Uploading...' : 'Upload Resume'}
          </button>
        </div>
      </form>

      {/* Version History */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-semibold">Uploaded Versions</h2>
        {resumes.length === 0 ? (
          <div className="surface-card rounded-2xl p-10 text-center text-sm text-[var(--text-subtle)]">
            No resumes uploaded yet.
          </div>
        ) : (
          resumes.map((r) => (
            <div key={r.id} className="surface-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5 min-w-0">
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${r.is_published ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-400' : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-subtle)]'}`}>
                  {r.is_published ? <FileText className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-sm truncate">{r.original_filename}</p>
                    <StatusPill active={r.is_published} activeLabel="Public Live" inactiveLabel="Private" />
                  </div>
                  <p className="text-xs font-mono-tech text-[var(--text-subtle)] mt-1">
                    {formatFileSize(r.file_size)} &middot; Uploaded {formatDate(r.uploaded_at)}
                  </p>
                  {r.notes && <p className="text-xs text-[var(--text-muted)] mt-1">{r.notes}</p>}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href={api.adminResumeDownloadUrl(r.id, true)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary py-1.5 px-3 text-xs"
                >
                  <Eye className="w-3.5 h-3.5" />
                  View
                </a>
                <a
                  href={api.adminResumeDownloadUrl(r.id, false)}
                  className="btn-secondary py-1.5 px-3 text-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </a>
                {!r.is_published && (
                  <button
                    type="button"
                    onClick={() => handlePublish(r.id)}
                    className="btn-primary py-1.5 px-3 text-xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Publish
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDeleteTarget(r)}
                  className="p-2 rounded-lg hover:bg-red-500/15 text-red-400 cursor-pointer"
                  aria-label="Delete resume version"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete resume version?"
        description={`Permanently delete "${deleteTarget?.original_filename}" from the server?`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
