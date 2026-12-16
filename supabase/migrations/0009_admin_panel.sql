-- Super admin panel: review notes, payouts linked to orders, monthly plan invoices.

-- 1. A note the marketplace leaves when it rejects or pauses something; only the admin writes it.
alter table public.products add column if not exists review_note text;
alter table public.sellers add column if not exists status_note text;
alter table public.sellers add column if not exists approved_at timestamptz;

create or replace function public.guard_product_status()
returns trigger language plpgsql set search_path = public, private as $$
begin
  new.updated_at := now();
  if not private.is_trusted() then
    if new.status in ('active', 'rejected') and (tg_op = 'INSERT' or new.status is distinct from old.status) then
      raise exception 'Products go live after marketplace review';
    end if;
    if tg_op = 'INSERT' then
      new.rating := 0; new.review_count := 0; new.review_note := null;
    elsif new.rating is distinct from old.rating or new.review_count is distinct from old.review_count
          or new.seller_id is distinct from old.seller_id or new.review_note is distinct from old.review_note then
      raise exception 'Ratings, review notes and the owning shop can''t be changed';
    end if;
  end if;
  return new;
end $$;

create or replace function public.guard_seller_admin_fields()
returns trigger language plpgsql set search_path = public, private as $$
begin
  if not private.is_trusted() and (
    new.status is distinct from old.status or new.plan_id is distinct from old.plan_id
    or new.commission_pct is distinct from old.commission_pct or new.rating is distinct from old.rating
    or new.status_note is distinct from old.status_note or new.approved_at is distinct from old.approved_at
  ) then
    raise exception 'Only the marketplace admin can change status, plan, commission or rating';
  end if;
  return new;
end $$;

-- 2. Each delivered order is paid out to the shop once.
alter table public.order_shipments add column if not exists payout_id uuid references public.payouts (id) on delete set null;
create index if not exists order_shipments_unpaid on public.order_shipments (seller_id) where status = 'delivered' and payout_id is null;

-- Admin: group every delivered, not-yet-paid order delivered up to p_until into one payout per shop.
create or replace function public.admin_create_payouts(p_until date)
returns int language plpgsql security definer set search_path = public, private as $$
declare
  r record;
  v_id uuid;
  v_n int := 0;
begin
  if not private.is_super_admin() then raise exception 'Admins only'; end if;
  for r in
    select seller_id, min(updated_at)::date as first_day, sum(subtotal) as gross, sum(commission_aed) as commission
    from order_shipments
    where status = 'delivered' and payout_id is null and updated_at < (p_until + 1)
    group by seller_id
  loop
    insert into payouts (seller_id, period_start, period_end, gross, commission, net, status)
    values (r.seller_id, r.first_day, p_until, r.gross, r.commission, r.gross - r.commission, 'scheduled')
    returning id into v_id;
    update order_shipments set payout_id = v_id
    where seller_id = r.seller_id and status = 'delivered' and payout_id is null and updated_at < (p_until + 1);
    v_n := v_n + 1;
  end loop;
  return v_n;
end $$;

-- Admin: one plan invoice per live shop for the month (skips shops already billed for it).
create or replace function public.admin_create_invoices(p_month date)
returns int language plpgsql security definer set search_path = public, private as $$
declare
  v_period date := date_trunc('month', p_month)::date;
  v_n int;
begin
  if not private.is_super_admin() then raise exception 'Admins only'; end if;
  insert into seller_invoices (seller_id, plan_id, period, amount_aed, status, due_date)
  select s.id, s.plan_id, v_period, p.monthly_fee_aed, 'due', v_period + 7
  from sellers s join seller_plans p on p.id = s.plan_id
  where s.status = 'active'
  on conflict (seller_id, period) do nothing;
  get diagnostics v_n = row_count;
  return v_n;
end $$;

revoke execute on function public.admin_create_payouts(date) from public, anon;
revoke execute on function public.admin_create_invoices(date) from public, anon;
grant execute on function public.admin_create_payouts(date) to authenticated;
grant execute on function public.admin_create_invoices(date) to authenticated;

-- 3. Admin sees everyone's profile (name, phone) for support.
-- (covered by "own profile read": id = auth.uid() or is_super_admin)
