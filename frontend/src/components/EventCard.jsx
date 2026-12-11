import { Calendar, MapPin, Ticket } from 'lucide-react'
import { EVENT_MESSAGES, LOW_SEAT_THRESHOLD } from '../constants.js'
import { categoryLabel, formatDateTime, formatPrice } from '../utils/formatters.js'

const CATEGORY_STYLES = {
  concert: 'bg-purple-100 text-purple-800',
  conference: 'bg-blue-100 text-blue-800',
  sports: 'bg-emerald-100 text-emerald-800',
  theatre: 'bg-amber-100 text-amber-800',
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
  const badgeClass = CATEGORY_STYLES[event.category] || 'bg-slate-100 text-slate-800'

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}>
            {categoryLabel(event.category)}
          </span>
          <span className="text-xs font-mono text-slate-400">{event.code}</span>
        </div>

        <h2 className="text-lg font-bold text-slate-900">{event.name}</h2>

        <div className="mt-3 space-y-1.5 text-sm text-slate-600">
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <span>{event.venue}</span>
          </p>
          <p className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <span>{formatDateTime(event.starts_at)}</span>
          </p>
          <p className="flex items-center gap-2">
            <Ticket className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <span>{event.seats_available} seats left</span>
          </p>
        </div>

        {showFewSeatsHint && (
          <p className="mt-2 text-xs font-medium text-amber-700">{EVENT_MESSAGES.FEW_SEATS}</p>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-base font-bold text-slate-900">
          {formatPrice(event.ticket_price)}
        </span>
        <button
          type="button"
          disabled={isDisabled}
          onClick={() => onBook(event)}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
        >
          {buttonLabel}
        </button>
      </div>
    </article>
  )
}
