import { EVENTS_PAGE_SIZE } from '../constants.js'

/** Render Previous/Next pagination controls when more than one page exists. */
export default function Pagination({
  page,
  totalCount,
  pageSize = EVENTS_PAGE_SIZE,
  onPageChange,
}) {
  const totalPages = Math.ceil(totalCount / pageSize)
  if (totalPages <= 1) {
    return null
  }

  return (
    <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-slate-200 disabled:hover:bg-transparent disabled:hover:text-slate-700"
      >
        Previous
      </button>
      <span className="font-display text-sm font-semibold text-slate-700">
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-slate-200 disabled:hover:bg-transparent disabled:hover:text-slate-700"
      >
        Next
      </button>
    </div>
  )
}
