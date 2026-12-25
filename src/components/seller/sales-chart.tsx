import { formatAed } from "@/lib/format";

/** Last 7 days of sales. Every bar has its figure; today is the gold one. */
export function SalesChart({ days }: { days: { label: string; date: string; total: number; orders: number }[] }) {
  const max = Math.max(...days.map((d) => d.total), 1);
  return (
    <figure>
      <div aria-hidden="true" className="flex gap-2">
        {days.map((d, i) => {
          const today = i === days.length - 1;
          return (
            <div key={d.date} title={`${d.date}: ${formatAed(d.total)}, ${d.orders} order${d.orders === 1 ? "" : "s"}`} className="flex min-w-0 flex-1 flex-col text-center">
              <div className="flex h-[130px] flex-col justify-end md:h-[220px]">
                <span className={`text-xs leading-[18px] tabular-nums ${today ? "font-bold" : "text-fg2"}`}>{Math.round(d.total).toLocaleString("en-AE")}</span>
                <span className={`bar-up w-full flex-none rounded-t-md ${today ? "bg-gold" : "bg-ctl"}`} style={{ height: `max(3px, ${(d.total / max) * 84}%)` }} />
              </div>
              <span className={`border-t border-line pt-1.5 text-xs leading-[18px] ${today ? "font-bold" : "text-fg2"}`}>{d.label}</span>
            </div>
          );
        })}
      </div>
      <table className="sr-only">
        <caption>Sales, last 7 days</caption>
        <thead><tr><th>Day</th><th>Sales</th><th>Orders</th></tr></thead>
        <tbody>{days.map((d) => <tr key={d.date}><td>{d.date}</td><td>{formatAed(d.total)}</td><td>{d.orders}</td></tr>)}</tbody>
      </table>
    </figure>
  );
}
