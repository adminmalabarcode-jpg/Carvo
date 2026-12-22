-- Customer reviews, admin-created shops with an owner invite, and trusted database functions.

-- 1. Code inside our own SECURITY DEFINER functions runs as the function owner, not as the
--    signed-in user, so it counts as trusted (e.g. updating a product's rating after a review).
create or replace function private.is_trusted()
returns boolean language sql stable set search_path = public, private as $$
  select private.is_super_admin()
      or session_user <> 'authenticator'
      or current_user not in ('authenticated', 'anon')
      or coalesce(auth.jwt() ->> 'role', '') = 'service_role';
$$;

-- 2. Customer reviews: one per delivered order line, stars 1–5 and an optional comment.
create table if not exists public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products (id) on delete cascade,
  seller_id text not null references public.sellers (id) on delete cascade,
  order_item_id uuid not null unique references public.order_items (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  author text,
  rating int not null check (rating between 1 and 5),
  comment text check (char_length(comment) <= 600),
  status text not null default 'visible' check (status in ('visible', 'hidden')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists product_reviews_product on public.product_reviews (product_id, created_at desc);
create index if not exists product_reviews_seller on public.product_reviews (seller_id, created_at desc);
alter table public.product_reviews enable row level security;

create policy "reviews visible" on public.product_reviews for select
  using (status = 'visible' or user_id = auth.uid() or private.is_seller_member(seller_id) or private.is_super_admin());
create policy "admin moderates reviews" on public.product_reviews for update
  using (private.is_super_admin()) with check (private.is_super_admin());
create policy "admin deletes reviews" on public.product_reviews for delete using (private.is_super_admin());

-- Customers write reviews only through this function, which checks the item was delivered to them.
create or replace function public.submit_review(p_order_item uuid, p_rating int, p_comment text)
returns uuid language plpgsql security definer set search_path = public, private as $$
declare
  v_user uuid := auth.uid();
  v_product text;
  v_seller text;
  v_status text;
  v_owner uuid;
  v_id uuid;
  v_name text;
begin
  if v_user is null then raise exception 'Log in first'; end if;
  if p_rating is null or p_rating not between 1 and 5 then raise exception 'Choose 1 to 5 stars'; end if;
  select i.product_id, s.seller_id, s.status, o.customer_id
    into v_product, v_seller, v_status, v_owner
  from order_items i join order_shipments s on s.id = i.shipment_id join orders o on o.id = s.order_id
  where i.id = p_order_item;
  if v_owner is distinct from v_user then raise exception 'You can only review your own orders'; end if;
  if v_status <> 'delivered' then raise exception 'You can review once the item is delivered'; end if;
  if v_product is null then raise exception 'This product is no longer sold'; end if;
  select coalesce(nullif(split_part(full_name, ' ', 1), ''), 'Customer') into v_name from profiles where id = v_user;

  insert into product_reviews (product_id, seller_id, order_item_id, user_id, author, rating, comment)
  values (v_product, v_seller, p_order_item, v_user, coalesce(v_name, 'Customer'), p_rating, nullif(trim(left(p_comment, 600)), ''))
  on conflict (order_item_id) do update
    set rating = excluded.rating, comment = excluded.comment, updated_at = now()
  returning id into v_id;
  return v_id;
end $$;
revoke execute on function public.submit_review(uuid, int, text) from public, anon;
grant execute on function public.submit_review(uuid, int, text) to authenticated;

-- Product and shop ratings follow the visible reviews. Products without real reviews keep their figures.
create or replace function public.refresh_ratings()
returns trigger language plpgsql security definer set search_path = public, private as $$
declare
  v_product text := coalesce(new.product_id, old.product_id);
  v_seller text := coalesce(new.seller_id, old.seller_id);
  v_avg numeric;
  v_n int;
begin
  select round(avg(rating)::numeric, 1), count(*) into v_avg, v_n
  from product_reviews where product_id = v_product and status = 'visible';
  update products set rating = coalesce(v_avg, 0), review_count = v_n where id = v_product;

  select round(avg(rating)::numeric, 1) into v_avg from product_reviews where seller_id = v_seller and status = 'visible';
  if v_avg is not null then update sellers set rating = v_avg where id = v_seller; end if;
  return null;
end $$;
drop trigger if exists product_reviews_ratings on public.product_reviews;
create trigger product_reviews_ratings after insert or update or delete on public.product_reviews
  for each row execute function public.refresh_ratings();

-- 3. The admin creates shops directly and names the owner's mobile number.
alter table public.sellers add column if not exists invite_phone text;
create policy "admin creates seller" on public.sellers for insert with check (private.is_super_admin());

-- When the invited owner logs in, their number links them to the shop.
create or replace function public.claim_invited_shops()
returns int language plpgsql security definer set search_path = public, private as $$
declare
  v_user uuid := auth.uid();
  v_phone text;
  v_n int;
begin
  if v_user is null then return 0; end if;
  select regexp_replace(coalesce(phone, ''), '\D', '', 'g') into v_phone from auth.users where id = v_user;
  if coalesce(v_phone, '') = '' then return 0; end if;
  insert into seller_members (seller_id, user_id, role)
  select s.id, v_user, 'owner' from sellers s
  where regexp_replace(coalesce(s.invite_phone, ''), '\D', '', 'g') = v_phone
    and not exists (select 1 from seller_members m where m.seller_id = s.id)
  on conflict do nothing;
  get diagnostics v_n = row_count;
  return v_n;
end $$;
revoke execute on function public.claim_invited_shops() from public, anon;
grant execute on function public.claim_invited_shops() to authenticated;
