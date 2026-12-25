import React, { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { api } from '../../services/api'
import { useToast } from '../../components/Toast'
import { useCrudList } from '../../hooks/useCrudList'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { AVAILABLE_ICON_NAMES, SkillIcon } from '../../components/SkillIcon'
import { AdminModal, FieldLabel, StatusPill } from '../../components/admin/AdminFields'
import { SKILL_CATEGORIES } from '../../constants'

const EMPTY = {
  name: '',
  category: SKILL_CATEGORIES[0],
  icon: 'Code2',
  proficiency: '',
  display_order: 0,
  is_published: true,
}

export function AdminSkills() {
  const { notify } = useToast()
  const { items: skills, save, deleteTarget, setDeleteTarget, confirmDelete } = useCrudList({
    list: api.getAdminSkills,
    create: api.createSkill,
    update: api.updateSkill,
    remove: api.deleteSkill,
    dataKey: 'skills',
    entityLabel: 'Skill',
  })
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY)

  const openEdit = (s) => {
    setEditingId(s.id)
    setForm({
      name: s.name,
      category: s.category,
      icon: s.icon || 'Code2',
      proficiency: s.proficiency || '',
      display_order: s.display_order || 0,
      is_published: s.is_published,
    })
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
          <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-cyan)]">Capabilities</p>
          <h1 className="font-display text-3xl font-semibold mt-1">Technical Skills</h1>
        </div>
        <button type="button" onClick={() => { setEditingId(null); setForm(EMPTY); setModalOpen(true) }} className="btn-primary py-2.5 px-5 text-sm">
          <Plus className="w-4 h-4" />
          Add Skill
        </button>
      </div>

      <div className="surface-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border)] bg-[var(--bg-elevated)] font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-subtle)]">
              <tr>
                <th className="py-3.5 px-4">Skill</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Level</th>
                <th className="py-3.5 px-4">Order</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {skills.map((s) => (
                <tr key={s.id}>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5 font-medium">
                      <span className="text-[var(--accent-cyan)]">
                        <SkillIcon name={s.icon} className="w-4 h-4" />
                      </span>
                      {s.name}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs text-[var(--text-muted)]">{s.category}</td>
                  <td className="py-3 px-4 text-xs text-[var(--text-subtle)]">{s.proficiency || '—'}</td>
                  <td className="py-3 px-4 font-mono-tech text-xs">{s.display_order}</td>
                  <td className="py-3 px-4"><StatusPill active={s.is_published} /></td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button type="button" onClick={() => openEdit(s)} className="p-2 rounded-lg hover:bg-[var(--surface-hover)] cursor-pointer"><Pencil className="w-4 h-4" /></button>
                    <button type="button" onClick={() => setDeleteTarget(s)} className="p-2 rounded-lg hover:bg-red-500/15 text-red-400 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AdminModal open={modalOpen} title={editingId ? 'Edit Skill' : 'Add Skill'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <FieldLabel required>Skill Name</FieldLabel>
            <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel required>Category</FieldLabel>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field">
                {SKILL_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <FieldLabel>Icon</FieldLabel>
              <select value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} className="input-field">
                {AVAILABLE_ICON_NAMES.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <FieldLabel>Proficiency (optional)</FieldLabel>
              <input type="text" value={form.proficiency} onChange={(e) => setForm({ ...form, proficiency: e.target.value })} placeholder="e.g. Core, Working" className="input-field" />
            </div>
            <div>
              <FieldLabel>Display Order</FieldLabel>
              <input type="number" value={form.display_order} onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })} className="input-field" />
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} className="accent-[var(--accent)]" />
            Published
          </label>
          <div className="flex justify-end gap-3 pt-4 border-t border-[var(--border)]">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary py-2 px-4 text-sm">Cancel</button>
            <button type="submit" className="btn-primary py-2 px-5 text-sm">Save Skill</button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog open={!!deleteTarget} title="Delete skill?" description={`Remove "${deleteTarget?.name}" from your technical stack?`} confirmLabel="Delete" onConfirm={confirmDelete} onCancel={() => setDeleteTarget(null)} />
    </div>
  )
}
