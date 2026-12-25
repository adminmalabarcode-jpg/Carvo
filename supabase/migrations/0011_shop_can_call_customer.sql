-- Fitting and pickup orders have no delivery address, so the shop had no number to call.
-- Returns the customer's login number, only to that order's shop (or the admin), only while the order is open.
create or replace function public.shipment_customer_phone(p_shipment uuid)
returns text language sql stable security definer set search_path = public, private as $$
  select u.phone::text
  from order_shipments s
  join orders o on o.id = s.order_id
  join auth.users u on u.id = o.customer_id
  where s.id = p_shipment
    and s.status in ('placed', 'accepted', 'packed', 'out_for_delivery')
    and (private.is_seller_member(s.seller_id) or private.is_super_admin());
$$;
revoke execute on function public.shipment_customer_phone(uuid) from public, anon;
grant execute on function public.shipment_customer_phone(uuid) to authenticated;
