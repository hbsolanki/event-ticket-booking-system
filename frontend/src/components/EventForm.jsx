import { useState } from 'react'
import { EVENT_CATEGORIES } from '../constants.js'

function toLocalDateTimeValue(isoString) {
  if (!isoString) {
    return ''
  }
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) {
    return ''
  }
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function EventFormFields({
  initialEvent = null,
  submitting = false,
  serverErrors = {},
  onSubmit,
  onCancel,
}) {
  const isEdit = Boolean(initialEvent)
  const [values, setValues] = useState(() => ({
    code: initialEvent?.code ?? '',
    name: initialEvent?.name ?? '',
    venue: initialEvent?.venue ?? '',
    category: initialEvent?.category ?? EVENT_CATEGORIES[0].value,
    starts_at: toLocalDateTimeValue(initialEvent?.starts_at),
    ticket_price: initialEvent?.ticket_price ?? '',
    seats_available: initialEvent?.seats_available ?? '',
  }))
  const [errors, setErrors] = useState({})

  function updateField(field, value) {
    setValues((prev) => ({ ...prev, [field]: value }))
  }

  function fieldError(field) {
    if (errors[field]) {
      return errors[field]
    }
    const serverErr = serverErrors[field]
    return Array.isArray(serverErr) ? serverErr[0] : serverErr
  }

  function validate() {
    const next = {}
    if (!values.code.trim()) {
      next.code = 'Code is required'
    }
    if (!values.name.trim()) {
      next.name = 'Name is required'
    }
    if (!values.venue.trim()) {
      next.venue = 'Venue is required'
    }
    if (!values.starts_at) {
      next.starts_at = 'Start time is required'
    } else if (!isEdit && new Date(values.starts_at).getTime() <= Date.now()) {
      next.starts_at = 'Start time must be in the future'
    }
    if (values.ticket_price === '') {
      next.ticket_price = 'Ticket price is required'
    } else if (Number(values.ticket_price) < 0) {
      next.ticket_price = 'Price cannot be negative'
    }
    if (!isEdit) {
      const seatsNum = Number(values.seats_available)
      if (values.seats_available === '' || !Number.isInteger(seatsNum) || seatsNum < 0) {
        next.seats_available = 'Seats must be a whole number of at least 0'
      }
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) {
      return
    }
    const payload = {
      code: values.code.trim(),
      name: values.name.trim(),
      venue: values.venue.trim(),
      category: values.category,
      starts_at: new Date(values.starts_at).toISOString(),
      ticket_price: String(values.ticket_price),
    }
    if (!isEdit) {
      payload.seats_available = Number(values.seats_available)
    }
    onSubmit(payload)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="card-shadow space-y-4 rounded-2xl border border-slate-100 bg-white p-6"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="event-code" className="block text-sm font-medium text-slate-700">
            Code
          </label>
          <input
            id="event-code"
            type="text"
            value={values.code}
            onChange={(e) => updateField('code', e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {fieldError('code') && (
            <p className="mt-1 text-xs text-red-600">{fieldError('code')}</p>
          )}
        </div>

        <div>
          <label htmlFor="event-name" className="block text-sm font-medium text-slate-700">
            Name
          </label>
          <input
            id="event-name"
            type="text"
            value={values.name}
            onChange={(e) => updateField('name', e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {fieldError('name') && (
            <p className="mt-1 text-xs text-red-600">{fieldError('name')}</p>
          )}
        </div>

        <div>
          <label htmlFor="event-venue" className="block text-sm font-medium text-slate-700">
            Venue
          </label>
          <input
            id="event-venue"
            type="text"
            value={values.venue}
            onChange={(e) => updateField('venue', e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {fieldError('venue') && (
            <p className="mt-1 text-xs text-red-600">{fieldError('venue')}</p>
          )}
        </div>

        <div>
          <label htmlFor="event-category" className="block text-sm font-medium text-slate-700">
            Category
          </label>
          <select
            id="event-category"
            value={values.category}
            onChange={(e) => updateField('category', e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            {EVENT_CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="event-starts-at" className="block text-sm font-medium text-slate-700">
            Starts at
          </label>
          <input
            id="event-starts-at"
            type="datetime-local"
            value={values.starts_at}
            onChange={(e) => updateField('starts_at', e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {fieldError('starts_at') && (
            <p className="mt-1 text-xs text-red-600">{fieldError('starts_at')}</p>
          )}
        </div>

        <div>
          <label htmlFor="event-price" className="block text-sm font-medium text-slate-700">
            Ticket price
          </label>
          <input
            id="event-price"
            type="number"
            step="0.01"
            value={values.ticket_price}
            onChange={(e) => updateField('ticket_price', e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {fieldError('ticket_price') && (
            <p className="mt-1 text-xs text-red-600">{fieldError('ticket_price')}</p>
          )}
        </div>

        {!isEdit && (
          <div>
            <label htmlFor="event-seats" className="block text-sm font-medium text-slate-700">
              Seats available
            </label>
            <input
              id="event-seats"
              type="number"
              value={values.seats_available}
              onChange={(e) => updateField('seats_available', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            {fieldError('seats_available') && (
              <p className="mt-1 text-xs text-red-600">{fieldError('seats_available')}</p>
            )}
          </div>
        )}
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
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
          {submitting ? 'Saving...' : isEdit ? 'Save changes' : 'Create event'}
        </button>
      </div>
    </form>
  )
}

/** Create/edit event form with client validation and server field-error display. */
export default function EventForm(props) {
  return <EventFormFields key={props.initialEvent?.id ?? 'create'} {...props} />
}
