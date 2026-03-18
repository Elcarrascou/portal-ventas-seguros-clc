// Skeleton loaders — para estados de carga

function SkeletonBase({ className = '' }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-gray-100 ${className}`}
      aria-hidden="true"
    />
  )
}

/** Skeleton para una card de producto */
export function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4" aria-hidden="true">
      <SkeletonBase className="h-10 w-10 rounded-xl" />
      <SkeletonBase className="h-5 w-3/4" />
      <SkeletonBase className="h-3 w-full" />
      <SkeletonBase className="h-3 w-5/6" />
      <SkeletonBase className="h-3 w-4/6" />
      <div className="pt-2 space-y-2">
        <SkeletonBase className="h-3 w-1/3" />
        <SkeletonBase className="h-6 w-1/2" />
      </div>
      <SkeletonBase className="h-10 w-full rounded-full" />
    </div>
  )
}

/** Grid de skeletons de productos */
export function SkeletonProductGrid({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  )
}

/** Skeleton para una fila de tabla */
export function SkeletonTableRow({ cols = 5 }: { cols?: number }) {
  return (
    <tr aria-hidden="true">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <SkeletonBase className="h-4 w-full" />
        </td>
      ))}
    </tr>
  )
}

/** Skeleton para tabla completa */
export function SkeletonTable({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden" aria-hidden="true">
      {/* Header */}
      <div className="px-4 py-3 bg-gray-50 grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
        {Array.from({ length: cols }).map((_, i) => (
          <SkeletonBase key={i} className="h-3" />
        ))}
      </div>
      {/* Rows */}
      <table className="w-full">
        <tbody>
          {Array.from({ length: rows }).map((_, i) => (
            <SkeletonTableRow key={i} cols={cols} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Skeleton para una stat card del dashboard */
export function SkeletonStatCard() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3" aria-hidden="true">
      <div className="flex items-center justify-between">
        <SkeletonBase className="h-3 w-24" />
        <SkeletonBase className="h-9 w-9 rounded-xl" />
      </div>
      <SkeletonBase className="h-7 w-1/2" />
      <SkeletonBase className="h-3 w-3/4" />
    </div>
  )
}

export default SkeletonBase
