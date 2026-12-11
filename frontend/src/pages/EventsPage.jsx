import EventCard from '../components/EventCard.jsx'
import EventFilters from '../components/EventFilters.jsx'
import EventGridSkeleton from '../components/EventGridSkeleton.jsx'
import Navbar from '../components/Navbar.jsx'
import Pagination from '../components/Pagination.jsx'
import { EVENT_MESSAGES, EVENTS_PAGE_SIZE } from '../constants.js'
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

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900">Upcoming events</h1>

        <EventFilters
          onApply={applyFilters}
          onReset={resetFilters}
          serverErrors={fieldErrors}
        />

        {loading && <EventGridSkeleton />}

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

        {!loading && !error && events.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-sm text-slate-600">{EVENT_MESSAGES.EMPTY}</p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Reset filters
            </button>
          </div>
        )}

        {!loading && !error && events.length > 0 && (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <EventCard key={event.id} event={event} onBook={() => {}} />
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
    </div>
  )
}
