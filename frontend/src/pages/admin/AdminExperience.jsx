import React, { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { api } from '../../services/api'
import { useToast } from '../../components/Toast'
import { useCrudList } from '../../hooks/useCrudList'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { AdminModal, FieldLabel, StatusPill } from '../../components/admin/AdminFields'

const EMPTY = {
  organization: '', job_title: '', employment_type: 'Full-time', location: '',
  start_date: '', end_date: '', is_current: false, description: '',
  responsibilities: '', technologies: '', display_order: 0, is_published: true,
}

export function AdminExperience() {
  const { notify } = useToast()
  const { items, save, deleteTarget, setDeleteTarget, confirmDelete } = useCrudList({
    list: api.getAdminExperience,
    create: api.createExperience,
    update: api.updateExperience,
    remove: api.deleteExperience,
    dataKey: 'experiences',
    entityLabel: 'Experience',
  })
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY)

  const openEdit = (x) => {
    setEditingId(x.id)
    setForm({
      ...x,
      responsibilities: (x.responsibilities || []).join('\n'),
      technologies: (x.technologies || []).join(', '),
    })
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    const payload = {
      ...form,
      responsibilities: form.responsibilities.split('\n').map((s) => s.trim()).filter(Boolean),
      technologies: form.technologies.split(',').map((s) => s.trim()).filter(Boolean),
    }
    try {
      await save(editingId, payload)
      setModalOpen(false)
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-cyan)]">Timeline</p>
          <h1 className="font-display text-3xl font-semibold mt-1">Experience</h1>
        </div>
        <button type="button" onClick={() => { setEditingId(null); setForm(EMPTY); setModalOpen(true) }} className="btn-primary py-2.5 px-5 text-sm">
          <Plus className="w-4 h-4" />
          Add Experience
        </button>
      </div>

      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="surface-card rounded-2xl p-10 text-center text-sm text-[var(--text-subtle)]">
            No experience entries yet. Add your authentic roles or internships here.
          </div>
        ) : (
          items.map((x) => (
            <div key={x.id} className="surface-card rounded-2xl p-5 flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h3 className="font-display font-semibold text-base">{x.job_title}</h3>
                  <StatusPill active={x.is_published} />
                </div>
                <p className="text-sm text-[var(--text-muted)]">{x.organization} &middot; {x.employment_type}</p>
                <p className="text-xs font-mono-tech text-[var(--text-subtle)] mt-1">
                  {x.start_date} — {x.is_current ? 'Present' : x.end_date || 'Present'}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button type="button" onClick={() => openEdit(x)} className="p-2 rounded-lg hover:bg-[var(--surface-hover)] cursor-pointer"><Pencil className="w-4 h-4" /></button>
                <button type="button" onClick={() => setDeleteTarget(x)} className="p-2 rounded-lg hover:bg-red-500/15 text-red-400 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))
        )}
      </div>

      <AdminModal open={modalOpen} title={editingId ? 'Edit Experience' : 'Add Experience'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><FieldLabel required>Job Title</FieldLabel><input required value={form.job_title} onChange={(e) => setForm({ ...form, job_title: e.target.value })} className="input-field" /></div>
            <div><FieldLabel required>Organization</FieldLabel><input required value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} className="input-field" /></div>
            <div><FieldLabel>Employment Type</FieldLabel><input value={form.employment_type} onChange={(e) => setForm({ ...form, employment_type: e.target.value })} className="input-field" placeholder="Full-time / Internship" /></div>
            <div><FieldLabel>Location</FieldLabel><input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="input-field" placeholder="Remote / City" /></div>
            <div><FieldLabel required>Start Date</FieldLabel><input required value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} className="input-field" placeholder="Jan 2024" /></div>
            <div><FieldLabel>End Date</FieldLabel><input value={form.end_date} disabled={form.is_current} onChange={(e) => setForm({ ...form, end_date: e.target.value })} className="input-field" placeholder="Dec 2024" /></div>
          </div>
          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={form.is_current} onChange={(e) => setForm({ ...form, is_current: e.target.checked })} className="accent-[var(--accent)]" />
            Currently working here
          </label>
          <div><FieldLabel>Description</FieldLabel><textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" /></div>
          <div><FieldLabel>Responsibilities (one per line)</FieldLabel><textarea rows={3} value={form.responsibilities} onChange={(e) => setForm({ ...form, responsibilities: e.target.value })} className="input-field" /></div>
          <div><FieldLabel>Technologies (comma-separated)</FieldLabel><input value={form.technologies} onChange={(e) => setForm({ ...form, technologies: e.target.value })} className="input-field" /></div>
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

      <ConfirmDialog open={!!deleteTarget} title="Delete experience?" description={`Remove "${deleteTarget?.job_title}" at "${deleteTarget?.organization}"?`} confirmLabel="Delete" onConfirm={confirmDelete} onCancel={() => setDeleteTarget(null)} />
    </div>
  )
}
