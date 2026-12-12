import { useState } from 'react'
import { Calendar, MapPin, Ticket } from 'lucide-react'
import { BOOKING_STATUS } from '../constants.js'
import { canCancel } from '../utils/bookingRules.js'
import { formatDateTime, formatPrice } from '../utils/formatters.js'

/** Display a user's booking with status badge and two-step cancellation confirmation. */
export default function BookingCard({ booking, onCancel }) {
  const [confirming, setConfirming] = useState(false)
  const isCancelled = booking.status === BOOKING_STATUS.CANCELLED
  const cancellable = canCancel(booking)
  const event = booking?.event && typeof booking.event === 'object' ? booking.event : null

  const badgeClass = isCancelled
    ? 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200'
    : 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200'
  const badgeLabel = isCancelled ? 'Cancelled' : 'Confirmed'

  return (
    <article className="card-shadow card-shadow-hover flex flex-col justify-between rounded-2xl border border-slate-100 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${badgeClass}`}>
            {badgeLabel}
          </span>
          <span className="rounded-md bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] text-slate-400">
            {event?.code ?? ''}
          </span>
        </div>

        <h2 className="font-display text-lg font-bold leading-snug text-slate-900">
          {event?.name ?? 'Event'}
        </h2>

        <div className="mt-3 space-y-1.5 text-sm text-slate-600">
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-brand-400" aria-hidden="true" />
            <span>{event?.venue ?? ''}</span>
          </p>
          <p className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-brand-400" aria-hidden="true" />
            <span>{event?.starts_at ? formatDateTime(event.starts_at) : ''}</span>
          </p>
          <p className="flex items-center gap-2">
            <Ticket className="h-4 w-4 shrink-0 text-brand-400" aria-hidden="true" />
            <span>{booking.tickets} tickets</span>
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="font-display text-base font-bold text-slate-900">
          {formatPrice(booking.total_price)}
        </span>

        {cancellable && !confirming && (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-700 transition-colors duration-150 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
          >
            Cancel booking
          </button>
        )}

        {cancellable && confirming && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setConfirming(false)
                onCancel(booking)
              }}
              className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
            >
              Confirm cancel
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
            >
              Keep
            </button>
          </div>
        )}
      </div>
    </article>
  )
}
