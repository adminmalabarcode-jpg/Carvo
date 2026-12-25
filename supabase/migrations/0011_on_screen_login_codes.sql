-- TEMPORARY: login codes shown on the screen until a real SMS provider is connected.
-- Only the login function (service role) can use any of this. Remove it when SMS goes live.
create table if not exists public.login_codes (
  id uuid primary key default gen_random_uuid(),
  phone text not null,
  ip text,
  code_hash text not null,
  attempts int not null default 0,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists login_codes_phone on public.login_codes (phone, created_at desc);
alter table public.login_codes enable row level security;
revoke all on public.login_codes from anon, authenticated;

-- Admin and shop numbers never get an on-screen code: anyone who knew the number could open the panel.
create or replace function private.login_number_is_protected(p_phone text)
returns boolean language sql stable security definer set search_path = public, private as $$
  select exists (
    select 1 from auth.users u left join profiles p on p.id = u.id
    where u.phone = p_phone and (p.role = 'super_admin' or exists (select 1 from seller_members m where m.user_id = u.id))
  ) or exists (
    select 1 from sellers s where right(regexp_replace(coalesce(s.invite_phone, ''), '\D', '', 'g'), 9) = right(p_phone, 9)
  );
$$;
revoke execute on function private.login_number_is_protected(text) from public, anon, authenticated;

-- Makes a random 6-digit code. Phone is digits only, 9715xxxxxxxx.
create or replace function public.login_code_send(p_phone text, p_ip text)
returns json language plpgsql security definer set search_path = public, private as $$
declare v_code text;
begin
  if p_phone !~ '^9715\d{8}$' then return json_build_object('error', 'number'); end if;
  if private.login_number_is_protected(p_phone) then return json_build_object('error', 'protected'); end if;
  delete from login_codes where created_at < now() - interval '1 day';
  if (select count(*) from login_codes where phone = p_phone and created_at > now() - interval '10 minutes') >= 5
     or (select count(*) from login_codes where ip = p_ip and created_at > now() - interval '1 hour') >= 60 then
    return json_build_object('error', 'wait');
  end if;
  v_code := (100000 + ('x' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))::bit(32)::bigint % 900000)::text;
  insert into login_codes (phone, ip, code_hash) values (p_phone, p_ip, encode(sha256(convert_to(p_phone || v_code, 'utf8')), 'hex'));
  return json_build_object('code', v_code);
end $$;

-- Checks the newest code: 5 minutes, 5 tries, used once.
create or replace function public.login_code_check(p_phone text, p_code text)
returns json language plpgsql security definer set search_path = public, private as $$
declare r login_codes;
begin
  if private.login_number_is_protected(p_phone) then return json_build_object('error', 'protected'); end if;
  select * into r from login_codes where phone = p_phone order by created_at desc limit 1 for update;
  if r.id is null or r.used_at is not null or r.attempts >= 5 or r.created_at < now() - interval '5 minutes' then
    return json_build_object('error', 'expired');
  end if;
  if r.code_hash <> encode(sha256(convert_to(p_phone || p_code, 'utf8')), 'hex') then
    update login_codes set attempts = attempts + 1 where id = r.id;
    return json_build_object('error', 'wrong');
  end if;
  update login_codes set used_at = now() where id = r.id;
  return json_build_object('ok', true, 'user_id', (select id from auth.users where phone = p_phone));
end $$;

revoke execute on function public.login_code_send(text, text), public.login_code_check(text, text) from public, anon, authenticated;
grant execute on function public.login_code_send(text, text), public.login_code_check(text, text) to service_role;
