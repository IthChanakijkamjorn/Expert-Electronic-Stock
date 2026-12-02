export function PageHeadSkeleton({ actions = 1 }: { actions?: number }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="skeleton h-9 w-56" />
      <div className="flex gap-2">
        {Array.from({ length: actions }, (_, i) => (
          <div key={i} className="skeleton h-10 w-28 !rounded-full" />
        ))}
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 8, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="card flex flex-col gap-3 p-4" aria-hidden>
      <div className="flex gap-4">
        {Array.from({ length: cols }, (_, c) => (
          <div key={c} className="skeleton h-4 flex-1 opacity-80" />
        ))}
      </div>
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="flex gap-4 border-t border-zinc-100 pt-3" style={{ opacity: 1 - r * 0.08 }}>
          {Array.from({ length: cols }, (_, c) => (
            <div key={c} className={`skeleton h-4 flex-1 ${c === 0 ? "max-w-32" : ""}`} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function CardGridSkeleton({ count = 8, tall }: { count?: number; tall?: boolean }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={`skeleton !rounded-3xl ${tall ? "h-56" : "h-20"}`} style={{ opacity: 1 - i * 0.06 }} />
      ))}
    </div>
  );
}

export function ListPageSkeleton({ actions = 1, rows, cols, search }: { actions?: number; rows?: number; cols?: number; search?: boolean }) {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <PageHeadSkeleton actions={actions} />
      {search && <div className="skeleton h-11 w-full max-w-sm !rounded-full" />}
      <TableSkeleton rows={rows} cols={cols} />
    </div>
  );
}

export function GridPageSkeleton({ actions = 1, count, tall, search }: { actions?: number; count?: number; tall?: boolean; search?: boolean }) {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <PageHeadSkeleton actions={actions} />
      {search && <div className="skeleton h-11 w-full max-w-sm !rounded-full" />}
      <CardGridSkeleton count={count} tall={tall} />
    </div>
  );
}
