-- One row per product: how many verified vehicle fits it has (keeps catalogue reads small).
create or replace view public.product_fit_counts with (security_invoker = true) as
  select product_id, count(*) filter (where verified) as verified_count
  from public.product_fitments
  group by product_id;
grant select on public.product_fit_counts to anon, authenticated;
