import { formatAed } from "@/lib/format";

/** Last 7 days of sales as columns. One series, so no legend; hover or tap a day for its figure. */
export function SalesChart({ days }: { days: { label: string; date: string; total: number; orders: number }[] }) {
  const max = Math.max(...days.map((d) => d.total), 1);
  const peak = days.reduce((a, d, i) => (d.total > days[a].total ? i : a), 0);
  return (
    <figure className="flex flex-col gap-3">
      <div className="relative flex h-40 items-end gap-2 border-b border-line" role="img" aria-label="Sales for the last 7 days">
        {days.map((d, i) => {
          const h = d.total ? Math.max(6, (d.total / max) * 100) : 0;
          const showValue = (i === peak && d.total > 0) || i === days.length - 1;
          return (
            <div key={d.date} tabIndex={0} className="group relative flex h-full flex-1 flex-col items-center justify-end outline-none">
              {showValue && (
                <span className="mb-1 text-[11px] font-semibold tabular-nums text-fg">{d.total ? formatAed(d.total).replace("AED ", "") : "0"}</span>
              )}
              <span
                className="w-full max-w-6 rounded-t-[4px] bg-[var(--c-chart)] transition-opacity group-hover:opacity-80"
                style={{ height: `${h}%` }}
              />
              {/* tooltip */}
              <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-lg border border-line bg-surface-2 px-2.5 py-1.5 text-[11px] shadow-lg group-hover:block group-focus:block">
                <b className="block text-fg">{formatAed(d.total)}</b>
                <span className="text-muted">{d.date} · {d.orders} order{d.orders === 1 ? "" : "s"}</span>
              </span>
            </div>
          );
        })}
      </div>
      <div className="flex gap-2">
        {days.map((d) => (
          <span key={d.date} className="flex-1 text-center text-[11px] text-muted">{d.label}</span>
        ))}
      </div>
      <table className="sr-only">
        <caption>Sales by day</caption>
        <thead><tr><th>Day</th><th>Sales</th><th>Orders</th></tr></thead>
        <tbody>
          {days.map((d) => (
            <tr key={d.date}><td>{d.date}</td><td>{formatAed(d.total)}</td><td>{d.orders}</td></tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
