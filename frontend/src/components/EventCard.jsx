import { Calendar, MapPin, Ticket } from 'lucide-react'
import { EVENT_MESSAGES, LOW_SEAT_THRESHOLD } from '../constants.js'
import { categoryLabel, formatDateTime, formatPrice } from '../utils/formatters.js'

const CATEGORY_STYLES = {
  concert:
    'bg-gradient-to-r from-brand-100 to-brand-50 text-brand-700 ring-1 ring-inset ring-brand-200',
  conference:
    'bg-gradient-to-r from-sky-100 to-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200',
  sports:
    'bg-gradient-to-r from-emerald-100 to-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200',
  theatre:
    'bg-gradient-to-r from-accent-400/20 to-accent-400/10 text-accent-600 ring-1 ring-inset ring-accent-400/30',
}

/** Display a single event summary card with availability status and book action. */
export default function EventCard({ event, onBook }) {
  const isDisabled = event.is_sold_out || event.has_started
  let buttonLabel = 'Book'
  if (event.is_sold_out) {
    buttonLabel = 'Sold out'
  } else if (event.has_started) {
    buttonLabel = 'Started'
  }

  const showFewSeatsHint =
    !event.is_sold_out &&
    event.seats_available > 0 &&
    event.seats_available <= LOW_SEAT_THRESHOLD
  const badgeClass =
    CATEGORY_STYLES[event.category] || 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200'

  return (
    <article className="card-shadow card-shadow-hover group flex flex-col justify-between rounded-2xl border border-slate-100 bg-white p-5 transition-all duration-200 hover:-translate-y-1">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${badgeClass}`}>
            {categoryLabel(event.category)}
          </span>
          <span className="rounded-md bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] text-slate-400">
            {event.code}
          </span>
        </div>

        <h2 className="font-display text-lg font-bold leading-snug text-slate-900">
          {event.name}
        </h2>

        <div className="mt-3 space-y-1.5 text-sm text-slate-600">
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-brand-400" aria-hidden="true" />
            <span>{event.venue}</span>
          </p>
          <p className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-brand-400" aria-hidden="true" />
            <span>{formatDateTime(event.starts_at)}</span>
          </p>
          <p className="flex items-center gap-2">
            <Ticket className="h-4 w-4 shrink-0 text-brand-400" aria-hidden="true" />
            <span>{event.seats_available} seats left</span>
          </p>
        </div>

        {showFewSeatsHint && (
          <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-accent-400/10 px-2 py-0.5 text-xs font-medium text-accent-600">
            {EVENT_MESSAGES.FEW_SEATS}
          </p>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="font-display text-base font-bold text-slate-900">
          {formatPrice(event.ticket_price)}
        </span>
        <button
          type="button"
          disabled={isDisabled}
          onClick={() => onBook(event)}
          className="rounded-lg bg-gradient-to-r from-brand-600 to-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:shadow-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 disabled:cursor-not-allowed disabled:bg-none disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
        >
          {buttonLabel}
        </button>
      </div>
    </article>
  )
}
