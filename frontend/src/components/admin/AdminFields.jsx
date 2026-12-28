import React, { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Eye, EyeOff, Upload, X, Loader2, FileText } from 'lucide-react'
import { api, resolveAssetUrl } from '../../services/api'
import { useToast } from '../Toast'

export function AdminFileUpload({
  label,
  folder = 'images',
  accept = 'image/*',
  value,
  onChange,
  onUploaded,
  helper,
}) {
  const { notify } = useToast()
  const inputRef = useRef(null)
  const [uploading, setUploading] = useState(false)

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const res = await api.uploadAsset(file, folder)
      const asset = res.asset
      if (onChange) onChange(asset.url)
      if (onUploaded) onUploaded(asset)
      notify(`Uploaded ${asset.original_filename}`)
    } catch (err) {
      notify(err.message || 'Upload failed', 'error')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const previewUrl = resolveAssetUrl(value)
  const isImage =
    previewUrl && !previewUrl.toLowerCase().match(/\.(pdf|doc|docx|pptx)$/)

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-xs font-mono-tech uppercase tracking-wider text-[var(--text-muted)]">
          {label}
        </label>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="btn-secondary py-2 px-4 text-xs"
        >
          {uploading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Upload className="w-3.5 h-3.5" />
          )}
          {uploading ? 'Uploading...' : value ? 'Replace File' : 'Upload File'}
        </button>

        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleFile}
          className="hidden"
        />

        {value && (
          <button
            type="button"
            onClick={() => onChange && onChange('')}
            className="text-xs text-red-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            Remove
          </button>
        )}
      </div>

      {helper && <p className="text-[11px] text-[var(--text-subtle)]">{helper}</p>}

      {value && (
        <div className="mt-2">
          {isImage ? (
            <div className="w-40 h-24 rounded-lg overflow-hidden border border-[var(--border)] bg-[var(--bg-elevated)]">
              <img src={previewUrl} alt="Upload preview" className="w-full h-full object-cover" />
            </div>
          ) : (
            <a
              href={previewUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] text-xs text-[var(--accent-cyan)] hover:underline"
            >
              <FileText className="w-3.5 h-3.5" />
              View uploaded document
            </a>
          )}
        </div>
      )}
    </div>
  )
}

export function AdminModal({ open, title, onClose, children, wide = false }) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90] flex items-start sm:items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className={`relative z-10 surface-card rounded-2xl w-full ${
              wide ? 'max-w-4xl' : 'max-w-2xl'
            } my-auto max-h-[90vh] flex flex-col overflow-hidden`}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)] shrink-0">
              <h3 className="font-display text-lg font-semibold">{title}</h3>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-lg hover:bg-[var(--surface-hover)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto flex-1">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export function FieldLabel({ children, required }) {
  return (
    <label className="block text-xs font-mono-tech uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
      {children} {required && <span className="text-[var(--accent-cyan)]">*</span>}
    </label>
  )
}

export function StatusPill({ active, activeLabel = 'Published', inactiveLabel = 'Draft' }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono-tech uppercase tracking-wider border ${
        active
          ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-400'
          : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-subtle)]'
      }`}
    >
      {active ? activeLabel : inactiveLabel}
    </span>
  )
}

export function PasswordInput({ className = '', ...props }) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="relative">
      <input
        {...props}
        type={visible ? 'text' : 'password'}
        className={`input-field pr-11 ${className}`}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide value' : 'Show value'}
        title={visible ? 'Hide' : 'Show'}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-md flex items-center justify-center text-[var(--text-subtle)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer"
      >
        {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  )
}
