import { useState } from 'react'
import { bookTickets } from '../api/bookingsApi.js'
import AlertBanner from '../components/AlertBanner.jsx'
import BookingModal from '../components/BookingModal.jsx'
import EventCard from '../components/EventCard.jsx'
import EventFilters from '../components/EventFilters.jsx'
import EventGridSkeleton from '../components/EventGridSkeleton.jsx'
import Navbar from '../components/Navbar.jsx'
import Pagination from '../components/Pagination.jsx'
import { BOOKING_MESSAGES, EVENT_MESSAGES, EVENTS_PAGE_SIZE } from '../constants.js'
import { useEvents } from '../hooks/useEvents.js'

/** Events discovery dashboard with search filters, loading skeleton, and pagination. */
export default function EventsPage() {
  const {
    events,
    count,
    page,
    loading,
    error,
    fieldErrors,
    setPage,
    applyFilters,
    resetFilters,
    reload,
  } = useEvents(EVENTS_PAGE_SIZE)

  const [selectedEvent, setSelectedEvent] = useState(null)
  const [submittingBooking, setSubmittingBooking] = useState(false)
  const [bookingError, setBookingError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  function openBookingModal(event) {
    setBookingError('')
    setSelectedEvent(event)
  }

  function closeBookingModal() {
    setBookingError('')
    setSelectedEvent(null)
  }

  async function handleConfirmBooking(tickets) {
    if (!selectedEvent) {
      return
    }
    setSubmittingBooking(true)
    setBookingError('')
    try {
      await bookTickets(selectedEvent.id, tickets)
      setSelectedEvent(null)
      setSuccessMessage(BOOKING_MESSAGES.BOOK_SUCCESS(tickets, selectedEvent.name))
      reload()
    } catch (err) {
      const data = err?.response?.data
      const ticketErr = Array.isArray(data?.tickets) ? data.tickets[0] : data?.tickets
      setBookingError(ticketErr || data?.detail || BOOKING_MESSAGES.BOOK_FAILED)
    } finally {
      setSubmittingBooking(false)
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="border-b border-slate-200/70 bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <p className="font-display text-xs font-semibold uppercase tracking-widest text-brand-100">
            EventHub
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-white sm:text-4xl">
            Upcoming events
          </h1>
          <p className="mt-2 max-w-xl text-sm text-brand-100">
            Browse concerts, conferences, sports and theatre — then book in seconds.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">

        {successMessage && (
          <AlertBanner
            variant="success"
            message={successMessage}
            onDismiss={() => setSuccessMessage('')}
          />
        )}

        <EventFilters
          onApply={applyFilters}
          onReset={resetFilters}
          serverErrors={fieldErrors}
        />

        {loading && <EventGridSkeleton />}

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

        {!loading && !error && events.length === 0 && (
          <div className="card-shadow rounded-2xl border border-slate-100 bg-white p-10 text-center">
            <p className="text-sm text-slate-600">{EVENT_MESSAGES.EMPTY}</p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
            >
              Reset filters
            </button>
          </div>
        )}

        {!loading && !error && events.length > 0 && (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <EventCard key={event.id} event={event} onBook={openBookingModal} />
              ))}
            </div>
            <Pagination
              page={page}
              totalCount={count}
              pageSize={EVENTS_PAGE_SIZE}
              onPageChange={setPage}
            />
          </>
        )}
      </main>

      <BookingModal
        isOpen={Boolean(selectedEvent)}
        event={selectedEvent}
        submitting={submittingBooking}
        error={bookingError}
        onConfirm={handleConfirmBooking}
        onClose={closeBookingModal}
      />
    </div>
  )
}
