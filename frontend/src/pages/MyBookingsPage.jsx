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
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900">My bookings</h1>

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
            className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={reload}
              className="rounded-lg bg-red-600 px-3 py-1.5 font-semibold text-white hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && bookings.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-sm text-slate-600">{BOOKING_MESSAGES.EMPTY}</p>
            <Link
              to={ROUTES.HOME}
              className="mt-4 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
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
