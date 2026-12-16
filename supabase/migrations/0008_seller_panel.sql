-- Seller panel: safe shop registration, order status rules, product photos.

-- 1. Shop registration goes through one function, so nobody can take over a shop that has no owner yet.
drop policy if exists "register seller" on public.sellers;
drop policy if exists "claim new seller" on public.seller_members;

create or replace function public.register_seller(
  p_name text, p_emirate text, p_phone text, p_email text, p_licence text,
  p_offers_installation boolean, p_categories text[]
) returns text
language plpgsql security definer set search_path = public, private as $$
declare
  v_user uuid := auth.uid();
  v_id text;
  v_base text;
  v_n int := 0;
begin
  if v_user is null then raise exception 'Log in first'; end if;
  if coalesce(trim(p_name), '') = '' then raise exception 'Shop name is required'; end if;
  if p_emirate not in ('Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah') then
    raise exception 'Choose an emirate';
  end if;
  if (select count(*) from seller_members where user_id = v_user and role = 'owner') >= 3 then
    raise exception 'You already own 3 shops';
  end if;

  v_base := trim(both '-' from regexp_replace(lower(p_name), '[^a-z0-9]+', '-', 'g'));
  if v_base = '' then v_base := 'shop'; end if;
  v_id := left(v_base, 40);
  while exists (select 1 from sellers where id = v_id) loop
    v_n := v_n + 1;
    v_id := left(v_base, 36) || '-' || v_n;
  end loop;

  insert into sellers (id, name, emirate, phone, email, trade_licence_no, initials, status, plan_id,
                       offers_installation, categories)
  values (v_id, trim(p_name), p_emirate, nullif(trim(p_phone), ''), nullif(trim(p_email), ''),
          nullif(trim(p_licence), ''),
          upper(left(regexp_replace(initcap(trim(p_name)), '[^A-Z]', '', 'g'), 2)),
          'pending', 'starter', coalesce(p_offers_installation, false), coalesce(p_categories, '{}'));
  insert into seller_members (seller_id, user_id, role) values (v_id, v_user, 'owner');
  return v_id;
end $$;
revoke execute on function public.register_seller(text, text, text, text, text, boolean, text[]) from public, anon;
grant execute on function public.register_seller(text, text, text, text, text, boolean, text[]) to authenticated;

-- 2. Shipments move forward one step at a time; sellers can't jump to "delivered" or reopen a closed order.
create or replace function public.guard_shipment()
returns trigger language plpgsql set search_path = public, private as $$
declare
  v_pickup boolean;
  v_ok boolean;
begin
  new.updated_at := now();
  if private.is_trusted() then return new; end if;
  if new.subtotal is distinct from old.subtotal or new.commission_aed is distinct from old.commission_aed
     or new.commission_pct is distinct from old.commission_pct or new.seller_id is distinct from old.seller_id
     or new.order_id is distinct from old.order_id then
    raise exception 'Only status and courier can be changed';
  end if;
  if new.status is distinct from old.status then
    select delivery_option = 'pickup' into v_pickup from orders where id = new.order_id;
    v_ok := case old.status
      when 'placed' then new.status in ('accepted', 'rejected')
      when 'accepted' then new.status in ('packed', 'cancelled')
      when 'packed' then new.status in (case when v_pickup then 'delivered' else 'out_for_delivery' end, 'cancelled')
      when 'out_for_delivery' then new.status in ('delivered', 'returned')
      else false
    end;
    if not v_ok then
      raise exception 'Order can''t go from % to %', old.status, new.status;
    end if;
  end if;
  return new;
end $$;

-- 3. Sellers can't set their own ratings.
create or replace function public.guard_product_status()
returns trigger language plpgsql set search_path = public, private as $$
begin
  new.updated_at := now();
  if not private.is_trusted() then
    if new.status in ('active', 'rejected') and (tg_op = 'INSERT' or new.status is distinct from old.status) then
      raise exception 'Products go live after marketplace review';
    end if;
    if tg_op = 'INSERT' then
      new.rating := 0; new.review_count := 0;
    elsif new.rating is distinct from old.rating or new.review_count is distinct from old.review_count
          or new.seller_id is distinct from old.seller_id then
      raise exception 'Ratings and the owning shop can''t be changed';
    end if;
  end if;
  return new;
end $$;

-- 4. Product photos: anyone can view; only the shop's own members can add or remove them.
--    Files live at product-images/<seller id>/<file>.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

create policy "shop members upload photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and private.is_seller_member((storage.foldername(name))[1]));
create policy "shop members replace photos" on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and private.is_seller_member((storage.foldername(name))[1]));
create policy "shop members delete photos" on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and private.is_seller_member((storage.foldername(name))[1]));
