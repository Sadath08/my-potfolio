import React, { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { ArrowDown, ArrowUp, Eye, EyeOff, Save } from 'lucide-react'
import { api } from '../../services/api'
import { useToast } from '../../components/Toast'

export function AdminSections() {
  const { notify } = useToast()
  const { onDataChanged } = useOutletContext() || {}
  const [sections, setSections] = useState([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api
      .getSections()
      .then((res) => setSections(res.sections || []))
      .catch((err) => notify(err.message, 'error'))
  }, [])

  const toggle = (id) => {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, is_visible: !s.is_visible } : s)),
    )
  }

  const move = (idx, dir) => {
    const next = idx + dir
    if (next < 0 || next >= sections.length) return
    const copy = [...sections]
    const [item] = copy.splice(idx, 1)
    copy.splice(next, 0, item)
    setSections(copy.map((s, i) => ({ ...s, display_order: i + 1 })))
  }

  const save = async () => {
    setSaving(true)
    try {
      const res = await api.updateSections(sections)
      setSections(res.sections || sections)
      notify('Section visibility & order saved.')
      if (onDataChanged) onDataChanged()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-cyan)]">Layout Control</p>
          <h1 className="font-display text-3xl font-semibold mt-1">Public Sections</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Control which sections appear on your homepage and in what order.
          </p>
        </div>
        <button type="button" disabled={saving} onClick={save} className="btn-primary py-2.5 px-5 text-sm">
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Layout'}
        </button>
      </div>

      <div className="space-y-2.5">
        {sections.map((s, idx) => (
          <div key={s.id} className="surface-card rounded-xl p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex flex-col">
                <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} className="p-0.5 text-[var(--text-subtle)] hover:text-[var(--text)] disabled:opacity-25 cursor-pointer">
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => move(idx, 1)} disabled={idx === sections.length - 1} className="p-0.5 text-[var(--text-subtle)] hover:text-[var(--text)] disabled:opacity-25 cursor-pointer">
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
              <div>
                <p className="font-medium text-sm">{s.label}</p>
                <p className="font-mono-tech text-[11px] text-[var(--text-subtle)]">#{s.key}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => toggle(s.id)}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono-tech uppercase tracking-wider border cursor-pointer ${
                s.is_visible
                  ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-400'
                  : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-subtle)]'
              }`}
            >
              {s.is_visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              {s.is_visible ? 'Visible' : 'Hidden'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
