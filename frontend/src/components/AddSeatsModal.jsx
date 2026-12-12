import { useId, useState } from 'react'
import { X } from 'lucide-react'
import { ADMIN_EVENT_MESSAGES } from '../constants.js'
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap.js'

function AddSeatsDialog({ event, submitting, error, onConfirm, onClose }) {
  const [seats, setSeats] = useState('')
  const [validationError, setValidationError] = useState('')
  const titleId = useId()
  const dialogRef = useDialogFocusTrap(onClose)

  function handleSubmit(e) {
    e.preventDefault()
    const num = Number(seats)
    if (seats === '' || !Number.isInteger(num) || num < 1) {
      setValidationError(ADMIN_EVENT_MESSAGES.SEATS_INVALID)
      return
    }
    setValidationError('')
    onConfirm(num)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-900/5 focus:outline-none"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="font-display text-lg font-bold text-slate-900">
            Add seats: {event.name}
          </h2>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-2 text-sm text-slate-600">
          Current seats available: <span className="font-semibold">{event.seats_available}</span>
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="add-seats-input" className="block text-sm font-medium text-slate-700">
              Seats to add
            </label>
            <input
              id="add-seats-input"
              type="number"
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm transition-shadow focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
            />
            {validationError && (
              <p className="mt-1 text-xs text-red-600">{validationError}</p>
            )}
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-gradient-to-r from-brand-600 to-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-shadow hover:shadow-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 disabled:opacity-60 disabled:shadow-none"
            >
              {submitting ? 'Adding...' : 'Add seats'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

/** Accessible modal dialog for adding seats to an existing event. */
export default function AddSeatsModal({
  isOpen,
  event,
  submitting = false,
  error = '',
  onConfirm,
  onClose,
}) {
  if (!isOpen || !event) {
    return null
  }
  return (
    <AddSeatsDialog
      key={event.id}
      event={event}
      submitting={submitting}
      error={error}
      onConfirm={onConfirm}
      onClose={onClose}
    />
  )
}
