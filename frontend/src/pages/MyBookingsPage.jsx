import { useState } from 'react'
import { Link } from 'react-router-dom'
import AlertBanner from '../components/AlertBanner.jsx'
import BookingCard from '../components/BookingCard.jsx'
import EventGridSkeleton from '../components/EventGridSkeleton.jsx'
import Navbar from '../components/Navbar.jsx'
import Pagination from '../components/Pagination.jsx'
import { BOOKING_MESSAGES, BOOKINGS_PAGE_SIZE, ROUTES } from '../constants.js'
import { useMyBookings } from '../hooks/useMyBookings.js'

/** Paginated list of the logged-in user's bookings with cancellation support. */
export default function MyBookingsPage() {
  const { bookings, count, page, loading, error, setPage, reload, cancel } = useMyBookings()
  const [feedback, setFeedback] = useState(null)

  async function handleCancel(booking) {
    setFeedback(null)
    const outcome = await cancel(booking)
    if (outcome.ok) {
      setFeedback({ variant: 'success', message: BOOKING_MESSAGES.CANCEL_SUCCESS })
    } else {
      setFeedback({ variant: 'error', message: outcome.error })
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div>
          <p className="font-display text-xs font-semibold uppercase tracking-widest text-brand-600">
            Reservations
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            My bookings
          </h1>
        </div>

        {feedback && (
          <AlertBanner
            variant={feedback.variant}
            message={feedback.message}
            onDismiss={() => setFeedback(null)}
          />
        )}

        {loading && (
          <div data-testid="bookings-skeleton">
            <EventGridSkeleton />
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            className="card-shadow flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50/90 p-5 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={reload}
              className="self-start rounded-lg bg-red-600 px-3.5 py-1.5 font-semibold text-white transition-colors duration-150 hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300 sm:self-auto"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && bookings.length === 0 && (
          <div className="card-shadow rounded-2xl border border-slate-100 bg-white p-10 text-center">
            <p className="text-sm text-slate-600">{BOOKING_MESSAGES.EMPTY}</p>
            <Link
              to={ROUTES.EVENTS}
              className="mt-4 inline-block rounded-lg bg-gradient-to-r from-brand-600 to-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-shadow hover:shadow-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
            >
              Browse events
            </Link>
          </div>
        )}

        {!loading && !error && bookings.length > 0 && (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {bookings.map((booking) => (
                <BookingCard key={booking.id} booking={booking} onCancel={handleCancel} />
              ))}
            </div>
            <Pagination
              page={page}
              totalCount={count}
              pageSize={BOOKINGS_PAGE_SIZE}
              onPageChange={setPage}
            />
          </>
        )}
      </main>
    </div>
  )
}
