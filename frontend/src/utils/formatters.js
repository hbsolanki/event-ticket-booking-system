import { EVENT_CATEGORY_LABELS } from '../constants.js'

const priceFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const dateTimeFormatter = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

/** Format a numeric or decimal-string price in INR using the en-IN locale. */
export function formatPrice(value) {
  return priceFormatter.format(Number(value))
}

/** Format an ISO timestamp into a readable local date and time string. */
export function formatDateTime(isoString) {
  if (!isoString) {
    return ''
  }
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) {
    return ''
  }
  return dateTimeFormatter.format(date)
}

/** Return the human-readable label for an event category. */
export function categoryLabel(category) {
  return EVENT_CATEGORY_LABELS[category] || category
}
