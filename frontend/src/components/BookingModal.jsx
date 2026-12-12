import { useId, useState } from 'react'
import { Minus, Plus, X } from 'lucide-react'
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap.js'
import { formatPrice } from '../utils/formatters.js'

function BookingModalDialog({ event, submitting, error, onConfirm, onClose }) {
  const [tickets, setTickets] = useState(1)
  const titleId = useId()
  const dialogRef = useDialogFocusTrap(onClose)

  const maxSeats = Math.max(1, event.seats_available)
  const totalPrice = Number(event.ticket_price) * tickets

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
            Book tickets: {event.name}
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
          Price per ticket: <span className="font-semibold">{formatPrice(event.ticket_price)}</span>
          {' · '}
          {event.seats_available} available
        </p>

        <div className="mt-5 flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 p-4">
          <span className="text-sm font-medium text-slate-700">Tickets</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Decrease tickets"
              disabled={tickets <= 1 || submitting}
              onClick={() => setTickets((t) => Math.max(1, t - 1))}
              className="rounded-lg border border-slate-200 bg-white p-1.5 text-brand-600 transition-colors hover:border-brand-300 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <span data-testid="ticket-count" className="min-w-6 text-center font-display text-base font-bold text-slate-900">
              {tickets}
            </span>
            <button
              type="button"
              aria-label="Increase tickets"
              disabled={tickets >= maxSeats || submitting}
              onClick={() => setTickets((t) => Math.min(maxSeats, t + 1))}
              className="rounded-lg border border-slate-200 bg-white p-1.5 text-brand-600 transition-colors hover:border-brand-300 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-slate-600">Estimated total</span>
          <span data-testid="booking-total" className="font-display text-lg font-bold text-slate-900">
            {formatPrice(totalPrice)}
          </span>
        </div>

        {error && (
          <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => onConfirm(tickets)}
            className="rounded-lg bg-gradient-to-r from-brand-600 to-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-shadow hover:shadow-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none"
          >
            {submitting ? 'Confirming...' : 'Confirm booking'}
          </button>
        </div>
      </div>
    </div>
  )
}

/** Accessible ticket-booking dialog with focus trap, live total, and server error display. */
export default function BookingModal({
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
    <BookingModalDialog
      key={event.id}
      event={event}
      submitting={submitting}
      error={error}
      onConfirm={onConfirm}
      onClose={onClose}
    />
  )
}
