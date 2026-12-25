import React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, X } from 'lucide-react'

export function ConfirmDialog({
  open,
  title = 'Confirm action',
  description = 'Are you sure you want to continue? This action cannot be undone.',
  confirmLabel = 'Confirm',
  destructive = true,
  loading = false,
  onConfirm,
  onCancel,
}) {
  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.18 }}
            className="relative surface-card rounded-2xl max-w-md w-full p-6 z-10"
          >
            <div className="flex items-start justify-between gap-4 mb-3">
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{
                    background: destructive ? 'rgba(239,68,68,0.14)' : 'var(--accent-soft)',
                    color: destructive ? '#f87171' : 'var(--accent)',
                  }}
                >
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <h3 id="confirm-title" className="font-display text-lg font-semibold">
                  {title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onCancel}
                className="text-[var(--text-subtle)] hover:text-[var(--text)] cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed mb-6">{description}</p>
            <div className="flex items-center justify-end gap-3">
              <button type="button" onClick={onCancel} className="btn-secondary py-2 px-4 text-sm">
                Cancel
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={onConfirm}
                className="btn-primary py-2 px-4 text-sm"
                style={destructive ? { background: '#dc2626' } : undefined}
              >
                {loading ? 'Working...' : confirmLabel}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
