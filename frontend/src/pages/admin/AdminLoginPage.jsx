import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, KeyRound, Lock, ShieldCheck, AlertCircle } from 'lucide-react'
import { api } from '../../services/api'
import { useToast } from '../../components/Toast'
import { useDocumentMeta } from '../../hooks/useApp'

export function AdminLoginPage({ onAuthenticated }) {
  const navigate = useNavigate()
  const { notify } = useToast()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pin, setPin] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [hasAdmin, setHasAdmin] = useState(true)
  const [pinRequired, setPinRequired] = useState(false)

  useDocumentMeta({ title: 'Admin Sign In — Portfolio CMS' })

  useEffect(() => {
    api
      .getAuthStatus()
      .then((res) => {
        setHasAdmin(res.has_admin)
        setPinRequired(Boolean(res.pin_required))
      })
      .catch(() => {})
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await api.login(email, password, pin)
      notify('Welcome back to your dashboard.')
      onAuthenticated(res.admin)
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err.message || 'Authentication failed.')
      if (err.message?.toLowerCase().includes('pin')) {
        setPinRequired(true)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-5 bg-[var(--bg)] bg-editorial-grid relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[680px] h-[360px] rounded-full opacity-15 blur-[110px]"
        style={{ background: 'var(--accent)' }}
      />

      <div className="relative z-10 w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-mono-tech uppercase tracking-wider text-[var(--text-subtle)] hover:text-[var(--text)] mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Public Site
        </Link>

        <div className="surface-card rounded-2xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] flex items-center justify-center text-[var(--accent-cyan)]">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-semibold">Portfolio Admin</h1>
              <p className="text-xs text-[var(--text-subtle)]">
                {pinRequired ? 'Protected by password + PIN' : 'Protected management console'}
              </p>
            </div>
          </div>

          {!hasAdmin && (
            <div className="mb-5 p-4 rounded-xl border border-amber-500/45 bg-amber-500/12 text-amber-600 dark:text-amber-300 text-xs leading-relaxed flex gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
              <div>
                <p className="font-semibold mb-1">No admin account configured yet</p>
                <p>
                  Run <code className="font-mono-tech">flask create-admin</code> inside{' '}
                  <code className="font-mono-tech">backend/</code> or set{' '}
                  <code className="font-mono-tech">ADMIN_EMAIL</code> and{' '}
                  <code className="font-mono-tech">ADMIN_PASSWORD</code> in{' '}
                  <code className="font-mono-tech">backend/.env</code>.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-5 p-3 rounded-xl border border-red-500/40 bg-red-500/10 text-red-500 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-mono-tech uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
              >
                Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="sadaths@gmail.com"
                className="input-field"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-mono-tech uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="input-field"
              />
            </div>

            {pinRequired && (
              <div>
                <label
                  htmlFor="admin-pin"
                  className="flex items-center gap-1.5 text-xs font-mono-tech uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                >
                  <KeyRound className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
                  Portal Security PIN
                </label>
                <input
                  id="admin-pin"
                  type="password"
                  inputMode="numeric"
                  pattern="\d{4,8}"
                  maxLength={8}
                  required
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="4–8 digit PIN"
                  className="input-field tracking-[0.35em] font-mono-tech"
                />
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2">
              <ShieldCheck className="w-4 h-4" />
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
