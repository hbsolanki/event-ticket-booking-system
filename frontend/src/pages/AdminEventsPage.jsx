import { useState } from 'react'
import { Pencil, Plus, PlusCircle, Trash2 } from 'lucide-react'
import AddSeatsModal from '../components/AddSeatsModal.jsx'
import AlertBanner from '../components/AlertBanner.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import EventForm from '../components/EventForm.jsx'
import EventGridSkeleton from '../components/EventGridSkeleton.jsx'
import Navbar from '../components/Navbar.jsx'
import Pagination from '../components/Pagination.jsx'
import { ADMIN_EVENT_MESSAGES, EVENTS_PAGE_SIZE } from '../constants.js'
import { useAdminEvents } from '../hooks/useAdminEvents.js'
import { formatDateTime, formatPrice } from '../utils/formatters.js'

/** Admin dashboard for creating, editing, deleting, and adding seats to events. */
export default function AdminEventsPage() {
  const {
    events,
    count,
    page,
    loading,
    error,
    setPage,
    reload,
    create,
    update,
    remove,
    addSeats,
  } = useAdminEvents(EVENTS_PAGE_SIZE)

  const [formMode, setFormMode] = useState(null)
  const [editingEvent, setEditingEvent] = useState(null)
  const [formSubmitting, setFormSubmitting] = useState(false)
  const [formErrors, setFormErrors] = useState({})
  const [seatsTarget, setSeatsTarget] = useState(null)
  const [seatsSubmitting, setSeatsSubmitting] = useState(false)
  const [seatsError, setSeatsError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteSubmitting, setDeleteSubmitting] = useState(false)
  const [feedback, setFeedback] = useState(null)

  function openCreate() {
    setFormErrors({})
    setEditingEvent(null)
    setFormMode('create')
  }

  function openEdit(event) {
    setFormErrors({})
    setEditingEvent(event)
    setFormMode('edit')
  }

  async function handleFormSubmit(payload) {
    setFormSubmitting(true)
    setFormErrors({})
    const outcome =
      formMode === 'edit' && editingEvent
        ? await update(editingEvent.id, payload)
        : await create(payload)
    setFormSubmitting(false)

    if (outcome.ok) {
      setFeedback({
        variant: 'success',
        message: formMode === 'edit' ? ADMIN_EVENT_MESSAGES.UPDATED : ADMIN_EVENT_MESSAGES.CREATED,
      })
      setFormMode(null)
      setEditingEvent(null)
    } else {
      setFormErrors(outcome.fieldErrors || {})
      if (outcome.error && Object.keys(outcome.fieldErrors || {}).length === 0) {
        setFeedback({ variant: 'error', message: outcome.error })
      }
    }
  }

  async function handleAddSeats(seats) {
    if (!seatsTarget) {
      return
    }
    setSeatsSubmitting(true)
    setSeatsError('')
    const outcome = await addSeats(seatsTarget.id, seats)
    setSeatsSubmitting(false)

    if (outcome.ok) {
      setFeedback({ variant: 'success', message: ADMIN_EVENT_MESSAGES.SEATS_ADDED(seats) })
      setSeatsTarget(null)
    } else {
      const seatErr = outcome.fieldErrors?.seats
      setSeatsError(
        (Array.isArray(seatErr) ? seatErr[0] : seatErr) || outcome.error,
      )
    }
  }

  async function handleDelete() {
    if (!deleteTarget) {
      return
    }
    setDeleteSubmitting(true)
    const outcome = await remove(deleteTarget.id)
    setDeleteSubmitting(false)
    setDeleteTarget(null)

    if (outcome.ok) {
      setFeedback({ variant: 'success', message: ADMIN_EVENT_MESSAGES.DELETED })
    } else {
      setFeedback({ variant: 'error', message: outcome.error })
    }
  }

  return (
    <div className="min-h-screen">
      <div aria-hidden={Boolean(seatsTarget || deleteTarget)}>
        <Navbar />
        <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-display text-xs font-semibold uppercase tracking-widest text-brand-600">
              Admin Console
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Manage events
            </h1>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-brand-600 to-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-shadow hover:shadow-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New event</span>
          </button>
        </div>

        {feedback && (
          <AlertBanner
            variant={feedback.variant}
            message={feedback.message}
            onDismiss={() => setFeedback(null)}
          />
        )}

        {formMode && (
          <EventForm
            key={editingEvent ? editingEvent.id : 'create'}
            initialEvent={editingEvent}
            submitting={formSubmitting}
            serverErrors={formErrors}
            onSubmit={handleFormSubmit}
            onCancel={() => {
              setFormMode(null)
              setEditingEvent(null)
            }}
          />
        )}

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
            <p className="text-sm text-slate-600">{ADMIN_EVENT_MESSAGES.EMPTY}</p>
          </div>
        )}

        {!loading && !error && events.length > 0 && (
          <>
            <div className="card-shadow overflow-x-auto rounded-2xl border border-slate-100 bg-white">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50/80 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Code</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Seats</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {events.map((event) => (
                    <tr key={event.id}>
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">{event.code}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">{event.name}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {formatDateTime(event.starts_at)}
                      </td>
                      <td className="px-4 py-3 text-slate-900">
                        {formatPrice(event.ticket_price)}
                      </td>
                      <td className="px-4 py-3 text-slate-700">{event.seats_available}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEdit(event)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSeatsError('')
                              setSeatsTarget(event)
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-brand-200 px-2.5 py-1 text-xs font-medium text-brand-700 transition-colors duration-150 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
                          >
                            <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Add seats</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(event)}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 transition-colors duration-150 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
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

      <AddSeatsModal
        isOpen={Boolean(seatsTarget)}
        event={seatsTarget}
        submitting={seatsSubmitting}
        error={seatsError}
        onConfirm={handleAddSeats}
        onClose={() => setSeatsTarget(null)}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete event"
        message={
          deleteTarget
            ? `Are you sure you want to delete ${deleteTarget.name}?`
            : ''
        }
        submitting={deleteSubmitting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
