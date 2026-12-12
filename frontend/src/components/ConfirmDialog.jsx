import { useId } from 'react'
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap.js'

function ConfirmDialogContent({ title, message, submitting, onConfirm, onCancel }) {
  const titleId = useId()
  const dialogRef = useDialogFocusTrap(onCancel)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-900/5 focus:outline-none"
      >
        <h2 id={titleId} className="font-display text-lg font-bold text-slate-900">
          {title}
        </h2>
        <p className="mt-2 text-sm text-slate-600">{message}</p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={submitting}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300 disabled:opacity-60"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  )
}

/** Accessible confirmation dialog with focus trap and Escape dismissal. */
export default function ConfirmDialog({
  isOpen,
  title,
  message,
  submitting = false,
  onConfirm,
  onCancel,
}) {
  if (!isOpen) {
    return null
  }
  return (
    <ConfirmDialogContent
      title={title}
      message={message}
      submitting={submitting}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  )
}
