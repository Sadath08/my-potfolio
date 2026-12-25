import React, { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { KeyRound, Save, ShieldCheck, Trash2 } from 'lucide-react'
import { api } from '../../services/api'
import { useToast } from '../../components/Toast'
import { AdminFileUpload, FieldLabel } from '../../components/admin/AdminFields'

export function AdminProfile() {
  const { notify } = useToast()
  const { onDataChanged, admin, onAdminUpdated } = useOutletContext() || {}
  const [form, setForm] = useState(null)
  const [saving, setSaving] = useState(false)
  const [pw, setPw] = useState({ current_password: '', new_password: '' })
  const [pinForm, setPinForm] = useState({ current_password: '', pin: '' })
  const [pinBusy, setPinBusy] = useState(false)

  useEffect(() => {
    api
      .getProfile()
      .then((res) => {
        const p = res.profile || {}
        setForm({
          ...p,
          technical_interests: (p.technical_interests || []).join('\n'),
          specializations: (p.specializations || []).join('\n'),
        })
      })
      .catch((err) => notify(err.message, 'error'))
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      ...form,
      technical_interests: form.technical_interests
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      specializations: form.specializations
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    }
    try {
      await api.updateProfile(payload)
      notify('Profile & SEO settings saved.')
      if (onDataChanged) onDataChanged()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    try {
      await api.changePassword(pw)
      setPw({ current_password: '', new_password: '' })
      notify('Password updated successfully.')
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  const handleSavePin = async (e) => {
    e.preventDefault()
    setPinBusy(true)
    try {
      const res = await api.setPin(pinForm)
      setPinForm({ current_password: '', pin: '' })
      if (res.admin && onAdminUpdated) onAdminUpdated(res.admin)
      notify(res.message || 'Portal login PIN updated.')
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setPinBusy(false)
    }
  }

  const handleRemovePin = async () => {
    if (!pinForm.current_password) {
      notify('Enter your current password above to remove the PIN.', 'error')
      return
    }
    setPinBusy(true)
    try {
      const res = await api.removePin({ current_password: pinForm.current_password })
      setPinForm({ current_password: '', pin: '' })
      if (res.admin && onAdminUpdated) onAdminUpdated(res.admin)
      notify(res.message || 'Portal login PIN removed.')
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setPinBusy(false)
    }
  }

  if (!form) {
    return <div className="py-16 text-center text-sm text-[var(--text-subtle)]">Loading profile...</div>
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-cyan)]">Identity</p>
        <h1 className="font-display text-3xl font-semibold mt-1">Profile, Socials &amp; SEO</h1>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Hero Identity */}
        <div className="surface-card rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold">Hero &amp; Identity</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel required>Full Name</FieldLabel>
              <input value={form.name || ''} onChange={set('name')} className="input-field" />
            </div>
            <div>
              <FieldLabel required>Professional Title</FieldLabel>
              <input value={form.title || ''} onChange={set('title')} className="input-field" />
            </div>
            <div className="sm:col-span-2">
              <FieldLabel>Hero Headline (line breaks supported)</FieldLabel>
              <textarea rows={2} value={form.headline || ''} onChange={set('headline')} className="input-field" />
            </div>
            <div className="sm:col-span-2">
              <FieldLabel>Supporting Text</FieldLabel>
              <textarea rows={2} value={form.supporting_text || ''} onChange={set('supporting_text')} className="input-field" />
            </div>
            <div className="sm:col-span-2">
              <FieldLabel>Short Statement</FieldLabel>
              <textarea rows={2} value={form.short_statement || ''} onChange={set('short_statement')} className="input-field" />
            </div>
            <div>
              <FieldLabel>Availability Badge Text</FieldLabel>
              <input value={form.availability_text || ''} onChange={set('availability_text')} className="input-field" />
            </div>
            <div>
              <FieldLabel>Location</FieldLabel>
              <input value={form.location || ''} onChange={set('location')} className="input-field" />
            </div>
          </div>

          <AdminFileUpload
            label="Profile Portrait Image"
            folder="profiles"
            accept="image/*"
            value={form.profile_image_url}
            onChange={(url) => setForm({ ...form, profile_image_url: url })}
          />
        </div>

        {/* About */}
        <div className="surface-card rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold">About Me</h2>
          <div>
            <FieldLabel>Professional Introduction</FieldLabel>
            <textarea rows={3} value={form.about_intro || ''} onChange={set('about_intro')} className="input-field" />
          </div>
          <div>
            <FieldLabel>Background</FieldLabel>
            <textarea rows={4} value={form.background || ''} onChange={set('background')} className="input-field" />
          </div>
          <div>
            <FieldLabel>Career Goals</FieldLabel>
            <textarea rows={2} value={form.career_goals || ''} onChange={set('career_goals')} className="input-field" />
          </div>
          <div>
            <FieldLabel>Personal Philosophy</FieldLabel>
            <textarea rows={2} value={form.philosophy || ''} onChange={set('philosophy')} className="input-field" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel>Specializations (one per line)</FieldLabel>
              <textarea rows={4} value={form.specializations || ''} onChange={set('specializations')} className="input-field" />
            </div>
            <div>
              <FieldLabel>Technical Interests (one per line)</FieldLabel>
              <textarea rows={4} value={form.technical_interests || ''} onChange={set('technical_interests')} className="input-field" />
            </div>
          </div>
        </div>

        {/* Editable Statistics */}
        <div className="surface-card rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold">Statistics Area</h2>
          <p className="text-xs text-[var(--text-subtle)]">Enter your authentic numbers (e.g. 12+, 20+, 3 yrs) or leave as —.</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <FieldLabel>Projects Completed</FieldLabel>
              <input value={form.stat_projects || ''} onChange={set('stat_projects')} className="input-field" />
            </div>
            <div>
              <FieldLabel>Technologies Used</FieldLabel>
              <input value={form.stat_technologies || ''} onChange={set('stat_technologies')} className="input-field" />
            </div>
            <div>
              <FieldLabel>Years Experience</FieldLabel>
              <input value={form.stat_experience || ''} onChange={set('stat_experience')} className="input-field" />
            </div>
            <div>
              <FieldLabel>Certifications</FieldLabel>
              <input value={form.stat_certifications || ''} onChange={set('stat_certifications')} className="input-field" />
            </div>
          </div>
        </div>

        {/* Socials & Contact */}
        <div className="surface-card rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold">Contact &amp; Social Links</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel>Public Email</FieldLabel>
              <input type="email" value={form.email || ''} onChange={set('email')} className="input-field" />
            </div>
            <div>
              <FieldLabel>Phone Number</FieldLabel>
              <input type="text" value={form.phone || ''} onChange={set('phone')} placeholder="+91 ..." className="input-field" />
            </div>
            <div>
              <FieldLabel>GitHub URL</FieldLabel>
              <input type="url" value={form.github_url || ''} onChange={set('github_url')} placeholder="https://github.com/..." className="input-field" />
            </div>
            <div>
              <FieldLabel>LinkedIn URL</FieldLabel>
              <input type="url" value={form.linkedin_url || ''} onChange={set('linkedin_url')} placeholder="https://linkedin.com/in/..." className="input-field" />
            </div>
            <div>
              <FieldLabel>X / Twitter URL</FieldLabel>
              <input type="url" value={form.twitter_url || ''} onChange={set('twitter_url')} placeholder="https://x.com/..." className="input-field" />
            </div>
            <div>
              <FieldLabel>Website / Blog URL</FieldLabel>
              <input type="url" value={form.website_url || ''} onChange={set('website_url')} placeholder="https://..." className="input-field" />
            </div>
          </div>
        </div>

        {/* SEO */}
        <div className="surface-card rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold">SEO &amp; Open Graph</h2>
          <div>
            <FieldLabel>SEO Page Title</FieldLabel>
            <input value={form.seo_title || ''} onChange={set('seo_title')} className="input-field" />
          </div>
          <div>
            <FieldLabel>Meta Description</FieldLabel>
            <textarea rows={2} value={form.seo_description || ''} onChange={set('seo_description')} className="input-field" />
          </div>
          <AdminFileUpload
            label="Open Graph Social Share Image"
            folder="images"
            accept="image/*"
            value={form.og_image_url}
            onChange={(url) => setForm({ ...form, og_image_url: url })}
            helper="Optional preview image used when sharing your portfolio link on social platforms."
          />
        </div>

        <button type="submit" disabled={saving} className="btn-primary py-3 px-7">
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Profile & Settings'}
        </button>
      </form>

      {/* Security / Change Password */}
      <form onSubmit={handlePasswordChange} className="surface-card rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-[var(--accent-cyan)]" />
          Change Admin Password
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel required>Current Password</FieldLabel>
            <input type="password" required value={pw.current_password} onChange={(e) => setPw({ ...pw, current_password: e.target.value })} className="input-field" />
          </div>
          <div>
            <FieldLabel required>New Password (min 8 chars)</FieldLabel>
            <input type="password" required minLength={8} value={pw.new_password} onChange={(e) => setPw({ ...pw, new_password: e.target.value })} className="input-field" />
          </div>
        </div>
        <button type="submit" className="btn-secondary py-2 px-5 text-sm">
          Update Password
        </button>
      </form>

      {/* Portal Security PIN */}
      <form onSubmit={handleSavePin} className="surface-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[var(--accent-cyan)]" />
            Portal Login PIN
          </h2>
          <span
            className={`px-2.5 py-0.5 rounded text-[10px] font-mono-tech uppercase tracking-wider border ${
              admin?.has_pin
                ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-500'
                : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-subtle)]'
            }`}
          >
            {admin?.has_pin ? 'PIN Active' : 'No PIN Set'}
          </span>
        </div>
        <p className="text-xs text-[var(--text-muted)]">
          Set a 4–8 digit PIN here. Once created, the Admin Sign-In screen will require your email,
          password, <strong>and</strong> this PIN to open the portal.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel required>Current Password</FieldLabel>
            <input
              type="password"
              required
              value={pinForm.current_password}
              onChange={(e) => setPinForm({ ...pinForm, current_password: e.target.value })}
              className="input-field"
              placeholder="Confirm your password"
            />
          </div>
          <div>
            <FieldLabel required>{admin?.has_pin ? 'New PIN (4–8 digits)' : 'Create PIN (4–8 digits)'}</FieldLabel>
            <input
              type="password"
              inputMode="numeric"
              pattern="\d{4,8}"
              maxLength={8}
              required
              value={pinForm.pin}
              onChange={(e) =>
                setPinForm({ ...pinForm, pin: e.target.value.replace(/\D/g, '') })
              }
              className="input-field tracking-[0.35em] font-mono-tech"
              placeholder="e.g. 2468"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={pinBusy} className="btn-primary py-2 px-5 text-sm">
            {admin?.has_pin ? 'Update PIN' : 'Enable Login PIN'}
          </button>
          {admin?.has_pin && (
            <button
              type="button"
              disabled={pinBusy}
              onClick={handleRemovePin}
              className="inline-flex items-center gap-1.5 py-2 px-4 rounded-lg text-xs text-red-400 border border-red-500/30 hover:bg-red-500/10 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Remove PIN
            </button>
          )}
        </div>
      </form>
    </div>
  )
}
