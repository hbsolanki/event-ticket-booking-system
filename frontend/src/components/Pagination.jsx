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
        className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Previous
      </button>
      <span className="text-sm text-slate-600">
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Next
      </button>
    </div>
  )
}
