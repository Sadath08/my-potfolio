import React, { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { api } from '../../services/api'
import { useToast } from '../../components/Toast'
import { useCrudList } from '../../hooks/useCrudList'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { AdminFileUpload, AdminModal, FieldLabel, StatusPill } from '../../components/admin/AdminFields'

const EMPTY = {
  title: '', abstract: '', publication_venue: '', domain: '', authors: '',
  publication_date: '', doi_url: '', pdf_url: '', display_order: 0, is_published: true,
}

export function AdminPublications() {
  const { notify } = useToast()
  const { items, save, deleteTarget, setDeleteTarget, confirmDelete } = useCrudList({
    list: api.getAdminPublications,
    create: api.createPublication,
    update: api.updatePublication,
    remove: api.deletePublication,
    dataKey: 'publications',
    entityLabel: 'Publication',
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
          <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-cyan)]">Research</p>
          <h1 className="font-display text-3xl font-semibold mt-1">Research &amp; Publications</h1>
        </div>
        <button type="button" onClick={() => { setEditingId(null); setForm(EMPTY); setModalOpen(true) }} className="btn-primary py-2.5 px-5 text-sm">
          <Plus className="w-4 h-4" />
          Add Publication
        </button>
      </div>

      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="surface-card rounded-2xl p-10 text-center text-sm text-[var(--text-subtle)]">
            No publications added yet.
          </div>
        ) : (
          items.map((x) => (
            <div key={x.id} className="surface-card rounded-2xl p-5 flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h3 className="font-display font-semibold">{x.title}</h3>
                  <StatusPill active={x.is_published} />
                </div>
                <p className="text-sm text-[var(--text-muted)]">{x.authors}</p>
                <p className="text-xs font-mono-tech text-[var(--text-subtle)] mt-1">
                  {x.publication_venue} {x.publication_date ? `· ${x.publication_date}` : ''}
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

      <AdminModal open={modalOpen} title={editingId ? 'Edit Publication' : 'Add Publication'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          <div><FieldLabel required>Title</FieldLabel><input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" /></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><FieldLabel>Authors</FieldLabel><input value={form.authors} onChange={(e) => setForm({ ...form, authors: e.target.value })} className="input-field" /></div>
            <div><FieldLabel>Research Domain</FieldLabel><input value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })} className="input-field" /></div>
            <div><FieldLabel>Journal / Conference / Venue</FieldLabel><input value={form.publication_venue} onChange={(e) => setForm({ ...form, publication_venue: e.target.value })} className="input-field" /></div>
            <div><FieldLabel>Publication Date</FieldLabel><input value={form.publication_date} onChange={(e) => setForm({ ...form, publication_date: e.target.value })} className="input-field" /></div>
          </div>
          <div><FieldLabel>Abstract</FieldLabel><textarea rows={4} value={form.abstract} onChange={(e) => setForm({ ...form, abstract: e.target.value })} className="input-field" /></div>
          <div><FieldLabel>DOI / Publication URL</FieldLabel><input type="url" value={form.doi_url || ''} onChange={(e) => setForm({ ...form, doi_url: e.target.value })} placeholder="https://doi.org/..." className="input-field" /></div>
          <AdminFileUpload label="Paper PDF Attachment" folder="documents" accept=".pdf" value={form.pdf_url} onChange={(url) => setForm({ ...form, pdf_url: url })} />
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

      <ConfirmDialog open={!!deleteTarget} title="Delete publication?" description={`Remove "${deleteTarget?.title}"?`} confirmLabel="Delete" onConfirm={confirmDelete} onCancel={() => setDeleteTarget(null)} />
    </div>
  )
}
