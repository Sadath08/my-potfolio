import React, { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { api } from '../../services/api'
import { useToast } from '../../components/Toast'
import { useCrudList } from '../../hooks/useCrudList'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { AdminFileUpload, AdminModal, FieldLabel, StatusPill } from '../../components/admin/AdminFields'
import { CERTIFICATION_KINDS } from '../../constants'

const EMPTY = {
  title: '', kind: 'certification', issuer: '', issue_date: '', description: '',
  verification_url: '', attachment_url: '', attachment_type: '', display_order: 0, is_published: true,
}

export function AdminCertifications() {
  const { notify } = useToast()
  const { items, save, deleteTarget, setDeleteTarget, confirmDelete } = useCrudList({
    list: api.getAdminCertifications,
    create: api.createCertification,
    update: api.updateCertification,
    remove: api.deleteCertification,
    dataKey: 'certifications',
    entityLabel: 'Entry',
  })
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY)

  const openEdit = (x) => {
    setEditingId(x.id)
    setForm(x)
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    try {
      await save(editingId, form)
      setModalOpen(false)
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-cyan)]">Credentials</p>
          <h1 className="font-display text-3xl font-semibold mt-1">Certifications &amp; Achievements</h1>
        </div>
        <button type="button" onClick={() => { setEditingId(null); setForm(EMPTY); setModalOpen(true) }} className="btn-primary py-2.5 px-5 text-sm">
          <Plus className="w-4 h-4" />
          Add Entry
        </button>
      </div>

      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="surface-card rounded-2xl p-10 text-center text-sm text-[var(--text-subtle)]">
            No certifications or achievements yet.
          </div>
        ) : (
          items.map((x) => (
            <div key={x.id} className="surface-card rounded-2xl p-5 flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-[10px] font-mono-tech uppercase px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent-border)]">
                    {x.kind}
                  </span>
                  <h3 className="font-display font-semibold">{x.title}</h3>
                  <StatusPill active={x.is_published} />
                </div>
                <p className="text-sm text-[var(--text-muted)]">
                  {x.issuer} {x.issue_date ? `· ${x.issue_date}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => openEdit(x)} className="p-2 rounded-lg hover:bg-[var(--surface-hover)] cursor-pointer"><Pencil className="w-4 h-4" /></button>
                <button type="button" onClick={() => setDeleteTarget(x)} className="p-2 rounded-lg hover:bg-red-500/15 text-red-400 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))
        )}
      </div>

      <AdminModal open={modalOpen} title={editingId ? 'Edit Entry' : 'Add Entry'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          <div><FieldLabel required>Title</FieldLabel><input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" /></div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <FieldLabel>Type</FieldLabel>
              <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })} className="input-field">
                {CERTIFICATION_KINDS.map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
            </div>
            <div><FieldLabel>Issuer / Event</FieldLabel><input value={form.issuer} onChange={(e) => setForm({ ...form, issuer: e.target.value })} className="input-field" /></div>
            <div><FieldLabel>Date</FieldLabel><input value={form.issue_date} onChange={(e) => setForm({ ...form, issue_date: e.target.value })} placeholder="2025" className="input-field" /></div>
          </div>
          <div><FieldLabel>Verification URL</FieldLabel><input type="url" value={form.verification_url || ''} onChange={(e) => setForm({ ...form, verification_url: e.target.value })} placeholder="https://..." className="input-field" /></div>
          <AdminFileUpload
            label="Certificate Image or PDF"
            folder="certificates"
            accept="image/*,.pdf"
            value={form.attachment_url}
            onChange={(url) => setForm({ ...form, attachment_url: url, attachment_type: url ? form.attachment_type : '' })}
            onUploaded={(asset) => setForm((prev) => ({ ...prev, attachment_url: asset.url, attachment_type: asset.file_type }))}
          />
          <div><FieldLabel>Description</FieldLabel><textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" /></div>
          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} className="accent-[var(--accent)]" />
            Published
          </label>
          <div className="flex justify-end gap-3 pt-4 border-t border-[var(--border)]">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary py-2 px-4 text-sm">Cancel</button>
            <button type="submit" className="btn-primary py-2 px-5 text-sm">Save</button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog open={!!deleteTarget} title="Delete entry?" description={`Remove "${deleteTarget?.title}"?`} confirmLabel="Delete" onConfirm={confirmDelete} onCancel={() => setDeleteTarget(null)} />
    </div>
  )
}
