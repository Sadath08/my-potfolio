import React, { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { api } from '../../services/api'
import { useToast } from '../../components/Toast'
import { useCrudList } from '../../hooks/useCrudList'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { AdminModal, FieldLabel, StatusPill } from '../../components/admin/AdminFields'

const EMPTY = {
  institution: '', degree: '', field_of_study: '', start_year: '',
  graduation_year: '', achievements: '', description: '', display_order: 0, is_published: true,
}

export function AdminEducation() {
  const { notify } = useToast()
  const { items, save, deleteTarget, setDeleteTarget, confirmDelete } = useCrudList({
    list: api.getAdminEducation,
    create: api.createEducation,
    update: api.updateEducation,
    remove: api.deleteEducation,
    dataKey: 'education',
    entityLabel: 'Education entry',
  })
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY)

  const openEdit = (x) => {
    setEditingId(x.id)
    setForm({ ...x, achievements: (x.achievements || []).join('\n') })
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    const payload = {
      ...form,
      achievements: form.achievements.split('\n').map((s) => s.trim()).filter(Boolean),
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
          <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-cyan)]">Academic</p>
          <h1 className="font-display text-3xl font-semibold mt-1">Education</h1>
        </div>
        <button type="button" onClick={() => { setEditingId(null); setForm(EMPTY); setModalOpen(true) }} className="btn-primary py-2.5 px-5 text-sm">
          <Plus className="w-4 h-4" />
          Add Education
        </button>
      </div>

      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="surface-card rounded-2xl p-10 text-center text-sm text-[var(--text-subtle)]">
            No education entries yet.
          </div>
        ) : (
          items.map((x) => (
            <div key={x.id} className="surface-card rounded-2xl p-5 flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-display font-semibold">{x.degree}</h3>
                  <StatusPill active={x.is_published} />
                </div>
                <p className="text-sm text-[var(--text-muted)]">{x.institution}</p>
                <p className="text-xs font-mono-tech text-[var(--text-subtle)] mt-1">
                  {x.start_year} — {x.graduation_year || 'Present'}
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

      <AdminModal open={modalOpen} title={editingId ? 'Edit Education' : 'Add Education'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          <div><FieldLabel required>Institution</FieldLabel><input required value={form.institution} onChange={(e) => setForm({ ...form, institution: e.target.value })} className="input-field" /></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><FieldLabel required>Degree</FieldLabel><input required value={form.degree} onChange={(e) => setForm({ ...form, degree: e.target.value })} className="input-field" /></div>
            <div><FieldLabel>Field of Study</FieldLabel><input value={form.field_of_study} onChange={(e) => setForm({ ...form, field_of_study: e.target.value })} className="input-field" /></div>
            <div><FieldLabel required>Start Year</FieldLabel><input required value={form.start_year} onChange={(e) => setForm({ ...form, start_year: e.target.value })} className="input-field" /></div>
            <div><FieldLabel>Graduation Year</FieldLabel><input value={form.graduation_year} onChange={(e) => setForm({ ...form, graduation_year: e.target.value })} className="input-field" /></div>
          </div>
          <div><FieldLabel>Description</FieldLabel><textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" /></div>
          <div><FieldLabel>Relevant Achievements (one per line)</FieldLabel><textarea rows={3} value={form.achievements} onChange={(e) => setForm({ ...form, achievements: e.target.value })} className="input-field" /></div>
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

      <ConfirmDialog open={!!deleteTarget} title="Delete education?" description={`Remove "${deleteTarget?.degree}" from "${deleteTarget?.institution}"?`} confirmLabel="Delete" onConfirm={confirmDelete} onCancel={() => setDeleteTarget(null)} />
    </div>
  )
}
