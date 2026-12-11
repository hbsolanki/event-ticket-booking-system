const CATEGORY_LABELS = {
  concert: 'Concert',
  conference: 'Conference',
  sports: 'Sports',
  theatre: 'Theatre',
}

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

export function formatPrice(value) {
  return priceFormatter.format(Number(value))
}

export function formatDateTime(isoString) {
  return dateTimeFormatter.format(new Date(isoString))
}

export function categoryLabel(category) {
  return CATEGORY_LABELS[category] || category
}
