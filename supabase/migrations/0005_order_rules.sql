-- Souq Auto: order numbers start with SA-, and the delivery address must belong to the customer.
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
  if p_delivery <> 'pickup' and p_address is null then raise exception 'Add a delivery address'; end if;
  if p_address is not null and not exists (select 1 from public.addresses where id = p_address and user_id = v_uid) then
    raise exception 'Address not found';
  end if;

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
    v_id := 'SA-' || (10000 + floor(random() * 89999))::int;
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

