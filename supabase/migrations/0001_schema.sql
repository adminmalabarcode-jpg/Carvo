-- Carvo marketplace: core schema
-- Roles: customer (default), seller members (via seller_members), super_admin (profiles.role)

create extension if not exists pgcrypto;

-- ---------- people ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'super_admin')),
  created_at timestamptz not null default now()
);

create or replace function public.is_super_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'super_admin');
$$;

-- new auth user -> profile row
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, phone, full_name)
  values (new.id, new.phone, coalesce(new.raw_user_meta_data ->> 'full_name', null))
  on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- only a super admin may change a role
create or replace function public.guard_profile_role()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.role is distinct from old.role and not public.is_super_admin() then
    raise exception 'Only a super admin can change roles';
  end if;
  return new;
end $$;
create trigger profiles_guard_role before update on public.profiles
  for each row execute function public.guard_profile_role();

-- ---------- sellers & plans ----------
create table public.seller_plans (
  id text primary key,
  name text not null,
  monthly_fee_aed numeric(10, 2) not null,
  commission_pct numeric(5, 2) not null,
  product_limit int,
  features text[] not null default '{}',
  sort int not null default 0
);

create table public.sellers (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  emirate text not null,
  trade_licence_no text,
  licence_expiry date,
  vat_trn text,
  phone text,
  email text,
  initials text,
  status text not null default 'pending' check (status in ('pending', 'active', 'suspended', 'rejected')),
  plan_id text references public.seller_plans (id),
  commission_pct numeric(5, 2), -- override; null = plan rate
  offers_installation boolean not null default false,
  categories text[] not null default '{}',
  rating numeric(2, 1) not null default 0,
  created_at timestamptz not null default now()
);

create table public.seller_members (
  seller_id text not null references public.sellers (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'staff')),
  primary key (seller_id, user_id)
);

create or replace function public.is_seller_member(p_seller text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.seller_members where seller_id = p_seller and user_id = auth.uid());
$$;

-- sellers can edit their profile, but not status / plan / commission
create or replace function public.guard_seller_admin_fields()
returns trigger language plpgsql set search_path = public as $$
begin
  if not public.is_super_admin() and (
    new.status is distinct from old.status or new.plan_id is distinct from old.plan_id
    or new.commission_pct is distinct from old.commission_pct or new.rating is distinct from old.rating
  ) then
    raise exception 'Only the marketplace admin can change status, plan, commission or rating';
  end if;
  return new;
end $$;
create trigger sellers_guard before update on public.sellers
  for each row execute function public.guard_seller_admin_fields();

-- ---------- catalogue ----------
create table public.categories (
  slug text primary key,
  name text not null,
  icon text not null default 'maintenance',
  sort int not null default 0
);

create table public.vehicle_makes (id text primary key, name text not null, sort int not null default 0);
create table public.vehicle_models (
  id text primary key,
  make_id text not null references public.vehicle_makes (id) on delete cascade,
  name text not null
);
create table public.vehicles (
  id text primary key,
  model_id text not null references public.vehicle_models (id) on delete cascade,
  year int not null check (year between 1980 and 2100),
  variant text not null default ''
);
create index vehicles_model_year on public.vehicles (model_id, year);

create table public.products (
  id text primary key default gen_random_uuid()::text,
  seller_id text not null references public.sellers (id) on delete cascade,
  category_slug text not null references public.categories (slug),
  subcategory text not null default '',
  name text not null,
  sku text not null,
  description text not null default '',
  price_aed numeric(10, 2) not null check (price_aed >= 0),
  compare_at_aed numeric(10, 2),
  install_aed numeric(10, 2),
  stock int not null default 0 check (stock >= 0),
  universal_fit boolean not null default false,
  images text[] not null default '{}',
  status text not null default 'pending_review' check (status in ('draft', 'pending_review', 'active', 'rejected')),
  rating numeric(2, 1) not null default 0,
  review_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (seller_id, sku)
);
create index products_category on public.products (category_slug) where status = 'active';

-- sellers' fitment claims; the marketplace admin marks them verified
create table public.product_fitments (
  product_id text not null references public.products (id) on delete cascade,
  vehicle_id text not null references public.vehicles (id) on delete cascade,
  verified boolean not null default false,
  verified_at timestamptz,
  primary key (product_id, vehicle_id)
);
create index product_fitments_vehicle on public.product_fitments (vehicle_id) where verified;

create or replace function public.guard_fitment_verify()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.verified and (tg_op = 'INSERT' or not old.verified) and not public.is_super_admin() then
    new.verified := false; -- seller claims start unverified
  end if;
  if new.verified and (tg_op = 'INSERT' or not old.verified) then new.verified_at := now(); end if;
  return new;
end $$;
create trigger product_fitments_guard before insert or update on public.product_fitments
  for each row execute function public.guard_fitment_verify();

-- sellers can't publish their own products; admin approves
create or replace function public.guard_product_status()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  if not public.is_super_admin() and new.status in ('active', 'rejected')
     and (tg_op = 'INSERT' or new.status is distinct from old.status) then
    raise exception 'Products go live after marketplace review';
  end if;
  return new;
end $$;
create trigger products_guard before insert or update on public.products
  for each row execute function public.guard_product_status();

-- ---------- customers ----------
create table public.customer_vehicles (
  user_id uuid not null references auth.users (id) on delete cascade,
  vehicle_id text not null references public.vehicles (id) on delete cascade,
  is_default boolean not null default true,
  created_at timestamptz not null default now(),
  primary key (user_id, vehicle_id)
);

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  label text not null default 'Home',
  emirate text not null,
  area text not null,
  line text not null,
  phone text not null,
  created_at timestamptz not null default now()
);

-- ---------- orders ----------
create table public.orders (
  id text primary key,
  customer_id uuid not null references auth.users (id),
  address_id uuid references public.addresses (id),
  delivery_option text not null check (delivery_option in ('next-day', 'same-day', 'pickup')),
  payment_method text not null check (payment_method in ('card', 'apple-pay', 'cod', 'instalments')),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'cod', 'refunded', 'failed')),
  items_total numeric(10, 2) not null,
  delivery_fee numeric(10, 2) not null default 0,
  total numeric(10, 2) not null,
  vat_included numeric(10, 2) not null,
  created_at timestamptz not null default now()
);

create table public.order_shipments (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.orders (id) on delete cascade,
  seller_id text not null references public.sellers (id),
  status text not null default 'placed'
    check (status in ('placed', 'accepted', 'packed', 'out_for_delivery', 'delivered', 'cancelled', 'rejected', 'returned')),
  subtotal numeric(10, 2) not null,
  commission_pct numeric(5, 2) not null,
  commission_aed numeric(10, 2) not null,
  courier text,
  updated_at timestamptz not null default now()
);
create index order_shipments_seller on public.order_shipments (seller_id, status);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  shipment_id uuid not null references public.order_shipments (id) on delete cascade,
  product_id text references public.products (id) on delete set null,
  name text not null,
  unit_price numeric(10, 2) not null,
  qty int not null check (qty > 0),
  install boolean not null default false,
  install_price numeric(10, 2) not null default 0
);

-- sellers move a shipment forward; only admin edits money fields
create or replace function public.guard_shipment()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  if not public.is_super_admin() and (
    new.subtotal is distinct from old.subtotal or new.commission_aed is distinct from old.commission_aed
    or new.commission_pct is distinct from old.commission_pct or new.seller_id is distinct from old.seller_id
    or new.order_id is distinct from old.order_id
  ) then
    raise exception 'Only status and courier can be changed';
  end if;
  return new;
end $$;
create trigger order_shipments_guard before update on public.order_shipments
  for each row execute function public.guard_shipment();

-- ---------- money to / from sellers ----------
create table public.payouts (
  id uuid primary key default gen_random_uuid(),
  seller_id text not null references public.sellers (id) on delete cascade,
  period_start date not null,
  period_end date not null,
  gross numeric(12, 2) not null default 0,
  commission numeric(12, 2) not null default 0,
  delivery_fees numeric(12, 2) not null default 0,
  refunds numeric(12, 2) not null default 0,
  net numeric(12, 2) not null default 0,
  status text not null default 'scheduled' check (status in ('scheduled', 'paid', 'on_hold')),
  paid_at timestamptz
);

create table public.seller_invoices (
  id uuid primary key default gen_random_uuid(),
  seller_id text not null references public.sellers (id) on delete cascade,
  plan_id text references public.seller_plans (id),
  period date not null, -- first day of the billed month
  amount_aed numeric(10, 2) not null,
  status text not null default 'due' check (status in ('due', 'paid', 'overdue', 'void')),
  due_date date not null,
  paid_at timestamptz,
  unique (seller_id, period)
);

-- ---------- place an order (prices are taken from the database, never the client) ----------
create or replace function public.place_order(
  p_items jsonb, -- [{ "product_id": "...", "qty": 1, "install": true }]
  p_delivery text,
  p_payment text,
  p_address uuid default null
) returns text language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_id text;
  v_items numeric(10, 2) := 0;
  v_fee numeric(10, 2) := case p_delivery when 'same-day' then 20 else 0 end;
  v_total numeric(10, 2);
  r record;
  v_ship uuid;
begin
  if v_uid is null then raise exception 'Please log in to place an order'; end if;
  if jsonb_array_length(coalesce(p_items, '[]'::jsonb)) = 0 then raise exception 'Cart is empty'; end if;

  -- lock and validate products
  for r in
    select p.id, p.stock, (i ->> 'qty')::int as qty
    from jsonb_array_elements(p_items) i
    join public.products p on p.id = i ->> 'product_id'
    where p.status = 'active'
    for update of p
  loop
    if r.qty < 1 or r.qty > r.stock then raise exception 'Not enough stock for %', r.id; end if;
  end loop;
  if (select count(*) from jsonb_array_elements(p_items) i join public.products p on p.id = i ->> 'product_id' and p.status = 'active')
     <> jsonb_array_length(p_items) then
    raise exception 'Some items are no longer available';
  end if;

  loop
    v_id := 'CV-' || (10000 + floor(random() * 89999))::int;
    exit when not exists (select 1 from public.orders where id = v_id);
  end loop;

  select coalesce(sum((i ->> 'qty')::int * (p.price_aed + case when (i ->> 'install')::boolean and p.install_aed is not null then p.install_aed else 0 end)), 0)
    into v_items
  from jsonb_array_elements(p_items) i join public.products p on p.id = i ->> 'product_id';
  v_total := v_items + v_fee;

  insert into public.orders (id, customer_id, address_id, delivery_option, payment_method, payment_status, items_total, delivery_fee, total, vat_included)
  values (v_id, v_uid, p_address, p_delivery, p_payment, case when p_payment = 'cod' then 'cod' else 'pending' end,
          v_items, v_fee, v_total, round(v_total - v_total / 1.05, 2));

  for r in
    select p.seller_id,
           coalesce(s.commission_pct, sp.commission_pct, 10) as pct,
           sum((i ->> 'qty')::int * (p.price_aed + case when (i ->> 'install')::boolean and p.install_aed is not null then p.install_aed else 0 end)) as sub
    from jsonb_array_elements(p_items) i
    join public.products p on p.id = i ->> 'product_id'
    join public.sellers s on s.id = p.seller_id
    left join public.seller_plans sp on sp.id = s.plan_id
    group by p.seller_id, s.commission_pct, sp.commission_pct
  loop
    insert into public.order_shipments (order_id, seller_id, subtotal, commission_pct, commission_aed)
    values (v_id, r.seller_id, r.sub, r.pct, round(r.sub * r.pct / 100, 2))
    returning id into v_ship;

    insert into public.order_items (shipment_id, product_id, name, unit_price, qty, install, install_price)
    select v_ship, p.id, p.name, p.price_aed, (i ->> 'qty')::int, coalesce((i ->> 'install')::boolean, false),
           case when coalesce((i ->> 'install')::boolean, false) then coalesce(p.install_aed, 0) else 0 end
    from jsonb_array_elements(p_items) i join public.products p on p.id = i ->> 'product_id'
    where p.seller_id = r.seller_id;
  end loop;

  update public.products p set stock = p.stock - (i ->> 'qty')::int
  from jsonb_array_elements(p_items) i where p.id = i ->> 'product_id';

  return v_id;
end $$;

revoke all on function public.place_order(jsonb, text, text, uuid) from public, anon;
grant execute on function public.place_order(jsonb, text, text, uuid) to authenticated;

-- helpers used by policies (security definer avoids policy recursion)
create or replace function public.seller_has_members(p_seller text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.seller_members where seller_id = p_seller);
$$;
create or replace function public.is_order_customer(p_order text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.orders where id = p_order and customer_id = auth.uid());
$$;
create or replace function public.is_order_seller(p_order text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.order_shipments s join public.seller_members m on m.seller_id = s.seller_id
                 where s.order_id = p_order and m.user_id = auth.uid());
$$;

-- ---------- row level security ----------
alter table public.profiles enable row level security;
alter table public.seller_plans enable row level security;
alter table public.sellers enable row level security;
alter table public.seller_members enable row level security;
alter table public.categories enable row level security;
alter table public.vehicle_makes enable row level security;
alter table public.vehicle_models enable row level security;
alter table public.vehicles enable row level security;
alter table public.products enable row level security;
alter table public.product_fitments enable row level security;
alter table public.customer_vehicles enable row level security;
alter table public.addresses enable row level security;
alter table public.orders enable row level security;
alter table public.order_shipments enable row level security;
alter table public.order_items enable row level security;
alter table public.payouts enable row level security;
alter table public.seller_invoices enable row level security;

-- profiles
create policy "own profile read" on public.profiles for select using (id = auth.uid() or public.is_super_admin());
create policy "own profile update" on public.profiles for update using (id = auth.uid() or public.is_super_admin());

-- public reference data
create policy "plans readable" on public.seller_plans for select using (true);
create policy "plans admin" on public.seller_plans for all using (public.is_super_admin()) with check (public.is_super_admin());
create policy "categories readable" on public.categories for select using (true);
create policy "categories admin" on public.categories for all using (public.is_super_admin()) with check (public.is_super_admin());
create policy "makes readable" on public.vehicle_makes for select using (true);
create policy "makes admin" on public.vehicle_makes for all using (public.is_super_admin()) with check (public.is_super_admin());
create policy "models readable" on public.vehicle_models for select using (true);
create policy "models admin" on public.vehicle_models for all using (public.is_super_admin()) with check (public.is_super_admin());
create policy "vehicles readable" on public.vehicles for select using (true);
create policy "vehicles admin" on public.vehicles for all using (public.is_super_admin()) with check (public.is_super_admin());

-- sellers
create policy "active sellers public" on public.sellers for select
  using (status = 'active' or public.is_seller_member(id) or public.is_super_admin());
create policy "register seller" on public.sellers for insert to authenticated
  with check (status = 'pending' and plan_id is null and commission_pct is null);
create policy "members edit seller" on public.sellers for update
  using (public.is_seller_member(id) or public.is_super_admin());
create policy "admin deletes seller" on public.sellers for delete using (public.is_super_admin());

create policy "see own memberships" on public.seller_members for select
  using (user_id = auth.uid() or public.is_seller_member(seller_id) or public.is_super_admin());
-- the person who registered a seller becomes its owner (only while nobody owns it yet)
create policy "claim new seller" on public.seller_members for insert to authenticated
  with check (user_id = auth.uid() and role = 'owner'
    and not public.seller_has_members(seller_id));
create policy "admin manages members" on public.seller_members for all using (public.is_super_admin()) with check (public.is_super_admin());

-- products
create policy "live products public" on public.products for select using (
  (status = 'active' and exists (select 1 from public.sellers s where s.id = seller_id and s.status = 'active'))
  or public.is_seller_member(seller_id) or public.is_super_admin());
create policy "members add products" on public.products for insert with check (public.is_seller_member(seller_id) or public.is_super_admin());
create policy "members edit products" on public.products for update using (public.is_seller_member(seller_id) or public.is_super_admin());
create policy "members delete products" on public.products for delete using (public.is_seller_member(seller_id) or public.is_super_admin());

create policy "fitment public" on public.product_fitments for select using (true);
create policy "members manage fitment" on public.product_fitments for all
  using (public.is_super_admin() or exists (select 1 from public.products p where p.id = product_id and public.is_seller_member(p.seller_id)))
  with check (public.is_super_admin() or exists (select 1 from public.products p where p.id = product_id and public.is_seller_member(p.seller_id)));

-- customers
create policy "own vehicles" on public.customer_vehicles for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own addresses" on public.addresses for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "sellers see shipping address" on public.addresses for select using (
  exists (select 1 from public.orders o where o.address_id = addresses.id and public.is_order_seller(o.id)));
create policy "admin addresses" on public.addresses for select using (public.is_super_admin());

-- orders (created only through place_order)
create policy "customer sees orders" on public.orders for select using (
  customer_id = auth.uid() or public.is_super_admin() or public.is_order_seller(id));
create policy "admin edits orders" on public.orders for update using (public.is_super_admin());

create policy "shipments visible" on public.order_shipments for select using (
  public.is_seller_member(seller_id) or public.is_super_admin() or public.is_order_customer(order_id));
create policy "seller updates shipment" on public.order_shipments for update using (public.is_seller_member(seller_id) or public.is_super_admin());

create policy "items visible" on public.order_items for select using (
  exists (select 1 from public.order_shipments s where s.id = shipment_id
          and (public.is_order_customer(s.order_id) or public.is_seller_member(s.seller_id) or public.is_super_admin())));

-- money
create policy "seller sees payouts" on public.payouts for select using (public.is_seller_member(seller_id) or public.is_super_admin());
create policy "admin payouts" on public.payouts for all using (public.is_super_admin()) with check (public.is_super_admin());
create policy "seller sees invoices" on public.seller_invoices for select using (public.is_seller_member(seller_id) or public.is_super_admin());
create policy "admin invoices" on public.seller_invoices for all using (public.is_super_admin()) with check (public.is_super_admin());
