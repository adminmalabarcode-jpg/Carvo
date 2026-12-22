import Link from "next/link";
import { IconPlus } from "@/components/icons";
import { Card, Empty, PageHead, Pill } from "@/components/seller/bits";
import { IconSearch } from "@/components/icons";
import { formatAed } from "@/lib/format";
import { requireAdmin } from "@/lib/admin";
import { SHOP_STATUS, type Shop } from "@/lib/seller";

export const metadata = { title: "Sellers — Souq Auto Admin" };

const FILTERS = [
  { key: "all", label: "All" },
  { key: "active", label: "Live" },
  { key: "pending", label: "In review" },
  { key: "suspended", label: "Paused" },
  { key: "rejected", label: "Rejected" },
];

export default async function Sellers(props: PageProps<"/admin/sellers">) {
  const sp = await props.searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().toLowerCase() : "";
  const f = FILTERS.find((x) => x.key === sp.f)?.key ?? "all";
  const { db } = await requireAdmin("/admin/sellers");
  const [{ data: sellers }, { data: ships }, { data: prods }] = await Promise.all([
    db.from("sellers").select("id, name, emirate, status, plan_id, commission_pct, rating, initials, created_at, seller_plans(name, commission_pct)").order("name"),
    db.from("order_shipments").select("seller_id, subtotal, status").limit(5000),
    db.from("products").select("seller_id, status").limit(5000),
  ]);
  const list = ((sellers ?? []) as unknown as (Pick<Shop, "id" | "name" | "emirate" | "status" | "plan_id" | "commission_pct" | "rating" | "initials"> & { seller_plans: { name: string; commission_pct: number } | null })[])
    .filter((s) => (f === "all" || s.status === f) && (!q || s.name.toLowerCase().includes(q) || s.emirate.toLowerCase().includes(q)));
  const sales = (id: string) => (ships ?? []).filter((r) => r.seller_id === id && !["cancelled", "rejected", "returned"].includes(r.status)).reduce((a, r) => a + Number(r.subtotal), 0);
  const live = (id: string) => (prods ?? []).filter((p) => p.seller_id === id && p.status === "active").length;

  return (
    <main className="page flex flex-col gap-5">
      <PageHead title="Sellers" sub={`${sellers?.length ?? 0} shops`} action={<Link href="/admin/sellers/new" className="tap flex h-11 items-center gap-1.5 rounded-full bg-gold px-4 text-sm font-bold"><IconPlus size={18} /> Add shop</Link>} />
      <form className="flex h-12 items-center gap-2.5 rounded-full border border-line bg-surface px-4">
        <IconSearch color="var(--c-muted)" />
        {f !== "all" && <input type="hidden" name="f" value={f} />}
        <input name="q" defaultValue={q} placeholder="Search shop or emirate" aria-label="Search sellers" className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted" />
      </form>
      <nav aria-label="Filter" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0">
        {FILTERS.map((x) => (
          <Link
            key={x.key}
            href={`/admin/sellers?f=${x.key}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
            aria-current={x.key === f ? "page" : undefined}
            className={`tap flex h-9 flex-none items-center rounded-full border px-3.5 text-sm font-semibold ${x.key === f ? "border-transparent bg-fg text-ground" : "border-line bg-surface text-muted"}`}
          >
            {x.label}
          </Link>
        ))}
      </nav>
      {list.length === 0 ? (
        <Empty title="No sellers match" />
      ) : (
        <div className="stagger grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {list.map((s) => {
            const st = SHOP_STATUS[s.status];
            return (
              <Link key={s.id} href={`/admin/sellers/${s.id}`} className="tap">
                <Card className="flex h-full flex-col gap-3 p-4">
                  <div className="flex items-start gap-3">
                    <span className="flex h-11 w-11 flex-none items-center justify-center rounded-2xl bg-gold font-display text-sm font-bold">{s.initials ?? s.name.slice(0, 2).toUpperCase()}</span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <b className="truncate">{s.name}</b>
                      <span className="text-xs text-muted">{s.emirate} · {s.seller_plans?.name ?? "No plan"} · {s.commission_pct ?? s.seller_plans?.commission_pct ?? "—"}%</span>
                    </span>
                    <Pill tone={st.tone}>{st.label}</Pill>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="rounded-xl bg-surface-2 p-2"><div className="font-semibold tabular-nums">{formatAed(Math.round(sales(s.id)))}</div><div className="text-muted">sales</div></div>
                    <div className="rounded-xl bg-surface-2 p-2"><div className="font-semibold">{live(s.id)}</div><div className="text-muted">live products</div></div>
                    <div className="rounded-xl bg-surface-2 p-2"><div className="font-semibold">{Number(s.rating) ? `★ ${s.rating}` : "—"}</div><div className="text-muted">rating</div></div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}
