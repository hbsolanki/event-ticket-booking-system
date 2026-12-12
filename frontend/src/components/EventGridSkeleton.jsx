/** Render loading placeholder cards for the events grid. */
export default function EventGridSkeleton({ count = 6 }) {
  return (
    <div
      data-testid="events-skeleton"
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="card-shadow h-56 animate-pulse rounded-2xl border border-slate-100 bg-white p-5"
        >
          <div className="h-4 w-20 rounded bg-slate-200" />
          <div className="mt-4 h-6 w-3/4 rounded bg-slate-200" />
          <div className="mt-4 space-y-2">
            <div className="h-4 w-1/2 rounded bg-slate-100" />
            <div className="h-4 w-2/3 rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  )
}
