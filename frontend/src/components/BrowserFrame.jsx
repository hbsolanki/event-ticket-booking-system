/** Browser window mockup frame wrapping a product screenshot with proper image attributes. */
export default function BrowserFrame({
  src,
  alt,
  url = 'eventhub.app',
  width = 1100,
  height = 688,
  lazy = true,
  className = '',
}) {
  return (
    <div
      className={`card-shadow overflow-hidden rounded-2xl border border-slate-200/80 bg-white ${className}`}
    >
      <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/90 px-4 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
        </div>
        <div className="mx-auto flex-1 max-w-sm rounded-md border border-slate-200/80 bg-white px-3 py-1 text-center font-mono text-[11px] text-slate-500">
          {url}
        </div>
      </div>
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={lazy ? 'lazy' : undefined}
        className="block h-auto w-full object-cover"
      />
    </div>
  )
}
