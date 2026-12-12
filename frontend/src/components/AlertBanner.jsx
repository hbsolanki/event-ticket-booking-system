import { AlertCircle, CheckCircle2 } from 'lucide-react'

/** Inline status or error banner with optional dismiss button. */
export default function AlertBanner({ variant = 'success', message, onDismiss }) {
  if (!message) {
    return null
  }

  const isError = variant === 'error'
  const styles = isError
    ? 'border-red-200 bg-red-50 text-red-700'
    : 'border-emerald-200 bg-emerald-50 text-emerald-800'
  const Icon = isError ? AlertCircle : CheckCircle2

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`card-shadow flex items-center justify-between gap-3 rounded-xl border p-4 text-sm ${styles}`}
    >
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="rounded px-1.5 py-0.5 text-xs font-semibold underline hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
        >
          Dismiss
        </button>
      )}
    </div>
  )
}
