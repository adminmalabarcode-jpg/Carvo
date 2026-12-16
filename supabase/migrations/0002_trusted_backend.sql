-- Server-side jobs (service role, migrations) act as the admin in guard triggers.
create or replace function public.is_trusted()
returns boolean language sql stable set search_path = public as $$
  -- API requests arrive as session user "authenticator"; direct database sessions (migrations) don't.
  select public.is_super_admin()
      or session_user <> 'authenticator'
      or coalesce(auth.jwt() ->> 'role', '') = 'service_role';
$$;

create or replace function public.guard_profile_role()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.role is distinct from old.role and not public.is_trusted() then
    raise exception 'Only a super admin can change roles';
  end if;
  return new;
end $$;

create or replace function public.guard_seller_admin_fields()
returns trigger language plpgsql set search_path = public as $$
begin
  if not public.is_trusted() and (
    new.status is distinct from old.status or new.plan_id is distinct from old.plan_id
    or new.commission_pct is distinct from old.commission_pct or new.rating is distinct from old.rating
  ) then
    raise exception 'Only the marketplace admin can change status, plan, commission or rating';
  end if;
  return new;
end $$;

create or replace function public.guard_fitment_verify()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.verified and (tg_op = 'INSERT' or not old.verified) and not public.is_trusted() then
    new.verified := false;
  end if;
  if new.verified and (tg_op = 'INSERT' or not old.verified) then new.verified_at := now(); end if;
  return new;
end $$;

create or replace function public.guard_product_status()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  if not public.is_trusted() and new.status in ('active', 'rejected')
     and (tg_op = 'INSERT' or new.status is distinct from old.status) then
    raise exception 'Products go live after marketplace review';
  end if;
  return new;
end $$;

create or replace function public.guard_shipment()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  if not public.is_trusted() and (
    new.subtotal is distinct from old.subtotal or new.commission_aed is distinct from old.commission_aed
    or new.commission_pct is distinct from old.commission_pct or new.seller_id is distinct from old.seller_id
    or new.order_id is distinct from old.order_id
  ) then
    raise exception 'Only status and courier can be changed';
  end if;
  return new;
end $$;
