import React, { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { api, resolveAssetUrl } from '../../services/api'
import { useToast } from '../../components/Toast'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import {
  AdminFileUpload,
  AdminModal,
  FieldLabel,
  StatusPill,
} from '../../components/admin/AdminFields'
import { PROJECT_CATEGORIES } from '../../constants'

const EMPTY_FORM = {
  title: '',
  short_description: '',
  detailed_explanation: '',
  cover_image: '',
  technologies: '',
  category: 'Web Development',
  problem_statement: '',
  objectives: '',
  methodology: '',
  proposed_solution: '',
  key_features: '',
  architecture_images: [],
  screenshots: [],
  implementation_details: '',
  results_outcomes: '',
  document_url: '',
  github_url: '',
  live_url: '',
  status: 'Completed',
  project_date: '',
  is_featured: false,
  is_published: true,
}

export function AdminProjects() {
  const { notify } = useToast()
  const { onDataChanged } = useOutletContext() || {}
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.getAdminProjects()
      setProjects(res.projects || [])
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const openNew = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setModalOpen(true)
  }

  const openEdit = (p) => {
    setEditingId(p.id)
    setForm({
      title: p.title || '',
      short_description: p.short_description || '',
      detailed_explanation: p.detailed_explanation || '',
      cover_image: p.cover_image || '',
      technologies: (p.technologies || []).join(', '),
      category: p.category || 'Web Development',
      problem_statement: p.problem_statement || '',
      objectives: p.objectives || '',
      methodology: p.methodology || '',
      proposed_solution: p.proposed_solution || '',
      key_features: (p.key_features || []).join('\n'),
      architecture_images: p.architecture_images || [],
      screenshots: p.screenshots || [],
      implementation_details: p.implementation_details || '',
      results_outcomes: p.results_outcomes || '',
      document_url: p.document_url || '',
      github_url: p.github_url || '',
      live_url: p.live_url || '',
      status: p.status || 'Completed',
      project_date: p.project_date || '',
      is_featured: Boolean(p.is_featured),
      is_published: Boolean(p.is_published),
    })
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      ...form,
      technologies: form.technologies
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      key_features: form.key_features
        .split('\n')
        .map((t) => t.trim())
        .filter(Boolean),
    }
    try {
      if (editingId) {
        await api.updateProject(editingId, payload)
        notify('Project updated successfully.')
      } else {
        await api.createProject(payload)
        notify('Project created successfully.')
      }
      setModalOpen(false)
      await load()
      if (onDataChanged) onDataChanged()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  const toggleFlag = async (p, key) => {
    try {
      await api.updateProject(p.id, { [key]: !p[key] })
      await load()
      if (onDataChanged) onDataChanged()
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  const moveProject = async (idx, dir) => {
    const nextIdx = idx + dir
    if (nextIdx < 0 || nextIdx >= projects.length) return
    const copy = [...projects]
    const [item] = copy.splice(idx, 1)
    copy.splice(nextIdx, 0, item)
    setProjects(copy)
    try {
      await api.reorderProjects(copy.map((p) => p.id))
      notify('Display order saved.', 'info', 1800)
      if (onDataChanged) onDataChanged()
    } catch (err) {
      notify(err.message, 'error')
      load()
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    try {
      await api.deleteProject(deleteTarget.id)
      notify('Project deleted.')
      setDeleteTarget(null)
      await load()
      if (onDataChanged) onDataChanged()
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  const filtered = projects.filter((p) => {
    const q = search.trim().toLowerCase()
    if (!q) return true
    return p.title?.toLowerCase().includes(q) || p.category?.toLowerCase().includes(q)
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-cyan)]">
            Showcase
          </p>
          <h1 className="font-display text-3xl font-semibold mt-1">Projects</h1>
        </div>
        <button type="button" onClick={openNew} className="btn-primary py-2.5 px-5 text-sm">
          <Plus className="w-4 h-4" />
          New Project
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-[var(--text-subtle)] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter projects..."
          className="input-field pl-10 py-2 text-sm"
        />
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-[var(--text-subtle)]">Loading projects...</div>
      ) : filtered.length === 0 ? (
        <div className="surface-card rounded-2xl p-12 text-center">
          <p className="font-display text-lg">No projects found</p>
          <p className="text-sm text-[var(--text-subtle)] mt-1">
            Click &ldquo;New Project&rdquo; to create your first case study.
          </p>
        </div>
      ) : (
        <div className="surface-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border)] bg-[var(--bg-elevated)] font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-subtle)]">
                <tr>
                  <th className="py-3.5 px-4">Order</th>
                  <th className="py-3.5 px-4">Project</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filtered.map((p, idx) => (
                  <tr key={p.id} className="hover:bg-[var(--surface-hover)]/50 transition-colors">
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveProject(idx, -1)}
                          disabled={idx === 0 || !!search}
                          className="p-1 rounded hover:bg-[var(--surface-hover)] disabled:opacity-30 cursor-pointer"
                          title="Move up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveProject(idx, 1)}
                          disabled={idx === filtered.length - 1 || !!search}
                          className="p-1 rounded hover:bg-[var(--surface-hover)] disabled:opacity-30 cursor-pointer"
                          title="Move down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3 min-w-[220px]">
                        <div className="w-12 h-9 rounded-lg overflow-hidden border border-[var(--border)] bg-[var(--bg-elevated)] shrink-0">
                          {p.cover_image && (
                            <img
                              src={resolveAssetUrl(p.cover_image)}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium truncate max-w-xs">{p.title}</p>
                          <p className="text-xs text-[var(--text-subtle)] truncate">
                            /projects/{p.slug} &middot; {p.views_count || 0} views
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-xs text-[var(--text-muted)]">
                      {p.category}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <StatusPill active={p.is_published} />
                        {p.is_featured && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono-tech uppercase bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent-border)]">
                            <Sparkles className="w-2.5 h-2.5" />
                            Featured
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => toggleFlag(p, 'is_featured')}
                          title={p.is_featured ? 'Unfeature' : 'Feature project'}
                          className={`p-2 rounded-lg hover:bg-[var(--surface-hover)] cursor-pointer ${
                            p.is_featured ? 'text-[var(--accent)]' : 'text-[var(--text-subtle)]'
                          }`}
                        >
                          <Sparkles className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleFlag(p, 'is_published')}
                          title={p.is_published ? 'Unpublish' : 'Publish'}
                          className="p-2 rounded-lg hover:bg-[var(--surface-hover)] text-[var(--text-muted)] cursor-pointer"
                        >
                          {p.is_published ? (
                            <Eye className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <EyeOff className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          title="Edit"
                          className="p-2 rounded-lg hover:bg-[var(--surface-hover)] text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          title="Delete"
                          className="p-2 rounded-lg hover:bg-red-500/15 text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      <AdminModal
        open={modalOpen}
        wide
        title={editingId ? 'Edit Project' : 'Create Project'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <FieldLabel required>Project Title</FieldLabel>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <FieldLabel>Category</FieldLabel>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input-field"
              >
                {PROJECT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel>Status</FieldLabel>
                <input
                  type="text"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  placeholder="Completed"
                  className="input-field"
                />
              </div>
              <div>
                <FieldLabel>Date / Year</FieldLabel>
                <input
                  type="text"
                  value={form.project_date}
                  onChange={(e) => setForm({ ...form, project_date: e.target.value })}
                  placeholder="2025"
                  className="input-field"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <FieldLabel>Short Description (card summary)</FieldLabel>
              <textarea
                rows={2}
                value={form.short_description}
                onChange={(e) => setForm({ ...form, short_description: e.target.value })}
                className="input-field"
              />
            </div>

            <div className="sm:col-span-2">
              <FieldLabel>Technologies (comma-separated)</FieldLabel>
              <input
                type="text"
                value={form.technologies}
                onChange={(e) => setForm({ ...form, technologies: e.target.value })}
                placeholder="React, Flask, PostgreSQL, Docker"
                className="input-field"
              />
            </div>

            <div>
              <FieldLabel>GitHub Repository URL</FieldLabel>
              <input
                type="url"
                value={form.github_url}
                onChange={(e) => setForm({ ...form, github_url: e.target.value })}
                placeholder="https://github.com/..."
                className="input-field"
              />
            </div>

            <div>
              <FieldLabel>Live Demo URL</FieldLabel>
              <input
                type="url"
                value={form.live_url}
                onChange={(e) => setForm({ ...form, live_url: e.target.value })}
                placeholder="https://..."
                className="input-field"
              />
            </div>
          </div>

          {/* Uploads */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-[var(--border)]">
            <AdminFileUpload
              label="Cover Image"
              folder="images"
              accept="image/*"
              value={form.cover_image}
              onChange={(url) => setForm({ ...form, cover_image: url })}
            />
            <AdminFileUpload
              label="Project Document (PDF / DOC / PPTX)"
              folder="documents"
              accept=".pdf,.doc,.docx,.pptx"
              value={form.document_url}
              onChange={(url) => setForm({ ...form, document_url: url })}
            />
          </div>

          {/* Architecture & Screenshots multi-uploads */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-[var(--border)]">
            <div className="space-y-2">
              <AdminFileUpload
                label="Add Architecture / Workflow Diagram"
                folder="diagrams"
                accept="image/*,.pdf"
                onUploaded={(asset) =>
                  setForm((prev) => ({
                    ...prev,
                    architecture_images: [...prev.architecture_images, asset.url],
                  }))
                }
              />
              {form.architecture_images.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {form.architecture_images.map((url, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] text-xs"
                    >
                      Diagram {i + 1}
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            architecture_images: prev.architecture_images.filter((_, idx) => idx !== i),
                          }))
                        }
                        className="text-red-400 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <AdminFileUpload
                label="Add Screenshot"
                folder="images"
                accept="image/*"
                onUploaded={(asset) =>
                  setForm((prev) => ({
                    ...prev,
                    screenshots: [...prev.screenshots, asset.url],
                  }))
                }
              />
              {form.screenshots.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {form.screenshots.map((url, i) => (
                    <div key={i} className="relative w-16 h-11 rounded overflow-hidden border border-[var(--border)]">
                      <img src={resolveAssetUrl(url)} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            screenshots: prev.screenshots.filter((_, idx) => idx !== i),
                          }))
                        }
                        className="absolute top-0.5 right-0.5 bg-black/80 text-white rounded-full p-0.5 cursor-pointer"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Case Study Fields */}
          <div className="space-y-4 pt-4 border-t border-[var(--border)]">
            <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-cyan)]">
              Detailed Case Study Sections
            </p>
            <div>
              <FieldLabel>Project Overview / Detailed Explanation</FieldLabel>
              <textarea
                rows={3}
                value={form.detailed_explanation}
                onChange={(e) => setForm({ ...form, detailed_explanation: e.target.value })}
                className="input-field"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel>Problem Statement</FieldLabel>
                <textarea
                  rows={3}
                  value={form.problem_statement}
                  onChange={(e) => setForm({ ...form, problem_statement: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <FieldLabel>Objectives</FieldLabel>
                <textarea
                  rows={3}
                  value={form.objectives}
                  onChange={(e) => setForm({ ...form, objectives: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <FieldLabel>Proposed Methodology</FieldLabel>
                <textarea
                  rows={3}
                  value={form.methodology}
                  onChange={(e) => setForm({ ...form, methodology: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <FieldLabel>Proposed Solution</FieldLabel>
                <textarea
                  rows={3}
                  value={form.proposed_solution}
                  onChange={(e) => setForm({ ...form, proposed_solution: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
            <div>
              <FieldLabel>Key Features (one per line)</FieldLabel>
              <textarea
                rows={3}
                value={form.key_features}
                onChange={(e) => setForm({ ...form, key_features: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <FieldLabel>Implementation Details</FieldLabel>
              <textarea
                rows={3}
                value={form.implementation_details}
                onChange={(e) => setForm({ ...form, implementation_details: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <FieldLabel>Results &amp; Outcomes</FieldLabel>
              <textarea
                rows={3}
                value={form.results_outcomes}
                onChange={(e) => setForm({ ...form, results_outcomes: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-4 border-t border-[var(--border)]">
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                className="accent-[var(--accent)]"
              />
              Published publicly
            </label>
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                className="accent-[var(--accent)]"
              />
              Featured project
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-[var(--border)]">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="btn-secondary py-2.5 px-5 text-sm"
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary py-2.5 px-6 text-sm">
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Project'}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete project?"
        description={`"${deleteTarget?.title}" will be permanently removed from your portfolio.`}
        confirmLabel="Delete Project"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
