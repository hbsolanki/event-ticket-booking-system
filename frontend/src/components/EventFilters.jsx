import { useState } from 'react'

const INITIAL_FILTERS = {
  name: '',
  venue: '',
  category: '',
  date_from: '',
  date_to: '',
  min_price: '',
  max_price: '',
}

const CATEGORIES = [
  { value: '', label: 'All' },
  { value: 'concert', label: 'Concert' },
  { value: 'conference', label: 'Conference' },
  { value: 'sports', label: 'Sports' },
  { value: 'theatre', label: 'Theatre' },
]

export default function EventFilters({ onApply, onReset, serverErrors = {} }) {
  const [values, setValues] = useState(INITIAL_FILTERS)
  const [errors, setErrors] = useState({})

  function updateField(field, value) {
    setValues((prev) => ({ ...prev, [field]: value }))
  }

  function validate() {
    const next = {}
    if (values.min_price !== '' && values.max_price !== '') {
      if (Number(values.min_price) > Number(values.max_price)) {
        next.min_price = 'Min price cannot exceed max price'
      }
    }
    if (values.date_from && values.date_to && values.date_from > values.date_to) {
      next.date_from = 'Date from cannot be after date to'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!validate()) {
      return
    }
    const filled = {}
    for (const [key, val] of Object.entries(values)) {
      if (val !== '') {
        filled[key] = val
      }
    }
    onApply(filled)
  }

  function handleReset() {
    setValues(INITIAL_FILTERS)
    setErrors({})
    onReset()
  }

  function fieldError(field) {
    if (errors[field]) {
      return errors[field]
    }
    const serverErr = serverErrors[field]
    return Array.isArray(serverErr) ? serverErr[0] : serverErr
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="filter-name" className="block text-xs font-medium text-slate-600">
            Event name
          </label>
          <input
            id="filter-name"
            type="text"
            value={values.name}
            onChange={(e) => updateField('name', e.target.value)}
            placeholder="Search name..."
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>

        <div>
          <label htmlFor="filter-venue" className="block text-xs font-medium text-slate-600">
            Venue
          </label>
          <input
            id="filter-venue"
            type="text"
            value={values.venue}
            onChange={(e) => updateField('venue', e.target.value)}
            placeholder="Search venue..."
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>

        <div>
          <label htmlFor="filter-category" className="block text-xs font-medium text-slate-600">
            Category
          </label>
          <select
            id="filter-category"
            value={values.category}
            onChange={(e) => updateField('category', e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="filter-min-price" className="block text-xs font-medium text-slate-600">
              Min price
            </label>
            <input
              id="filter-min-price"
              type="number"
              value={values.min_price}
              onChange={(e) => updateField('min_price', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
            {fieldError('min_price') && (
              <p className="mt-1 text-xs text-red-600">{fieldError('min_price')}</p>
            )}
          </div>
          <div>
            <label htmlFor="filter-max-price" className="block text-xs font-medium text-slate-600">
              Max price
            </label>
            <input
              id="filter-max-price"
              type="number"
              value={values.max_price}
              onChange={(e) => updateField('max_price', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>
        </div>

        <div>
          <label htmlFor="filter-date-from" className="block text-xs font-medium text-slate-600">
            Date from
          </label>
          <input
            id="filter-date-from"
            type="date"
            value={values.date_from}
            onChange={(e) => updateField('date_from', e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
          {fieldError('date_from') && (
            <p className="mt-1 text-xs text-red-600">{fieldError('date_from')}</p>
          )}
        </div>

        <div>
          <label htmlFor="filter-date-to" className="block text-xs font-medium text-slate-600">
            Date to
          </label>
          <input
            id="filter-date-to"
            type="date"
            value={values.date_to}
            onChange={(e) => updateField('date_to', e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>

        <div className="flex items-end gap-2 sm:col-span-2">
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          >
            Apply
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-200"
          >
            Reset
          </button>
        </div>
      </div>
    </form>
  )
}
