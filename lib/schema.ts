// The database, written the way it would run on Supabase.
// SCHEMA_SQL is the migration. LOCAL_SHIM_SQL adds the two things Supabase normally provides
// (the anon/authenticated roles and auth.uid()), so the same rules run in Postgres in the browser and in tests.

export const LOCAL_SHIM_SQL = `
create role anon nologin;
create role authenticated nologin;
create schema auth;
-- Same idea as Supabase: the logged-in user's id comes from the request's JWT claims.
create function auth.uid() returns uuid language sql stable as $$
  select nullif(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub', '')::uuid
$$;
grant usage on schema auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
grant usage on schema public to anon, authenticated;
`;

export const SCHEMA_SQL = `
create table public.shops (
  id text primary key,
  name text not null
);

create table public.shop_members (
  user_id uuid primary key,
  shop_id text not null references public.shops (id)
);

create table public.requests (
  id bigint generated always as identity primary key,
  shop_id text not null references public.shops (id),
  car_id text not null check (car_id ~ '^[a-z0-9-]{1,40}$'),
  symptom_id text not null check (symptom_id ~ '^[a-z0-9-]{1,40}$'),
  preferred_time text not null check (preferred_time in ('morning', 'afternoon')),
  -- Public demo: only the preset sample contact can ever be stored.
  contact_name text not null default 'Alex Sample' check (contact_name = 'Alex Sample'),
  contact_phone text not null default '(555) 010-0123' check (contact_phone = '(555) 010-0123'),
  contact_email text not null default 'alex@example.com' check (contact_email = 'alex@example.com'),
  status text not null default 'new' check (status in ('new', 'contacted')),
  created_at timestamptz not null default now()
);

-- 1. Row-level security on every table. With RLS on and no policy, nobody can see or change anything.
alter table public.shops enable row level security;
alter table public.shop_members enable row level security;
alter table public.requests enable row level security;

-- 2. Supabase grants everything on public tables by default, so take it all away, then grant only what's needed.
revoke all on public.shops, public.shop_members, public.requests from anon, authenticated;
grant select on public.shops to anon, authenticated;
grant select on public.shop_members to authenticated;
grant insert (shop_id, car_id, symptom_id, preferred_time) on public.requests to anon, authenticated;
grant select on public.requests to authenticated;
grant update (status) on public.requests to authenticated;

-- 3. Policies: which rows each role may touch.
create policy "anyone can read shop names" on public.shops
  for select to anon, authenticated using (true);

create policy "users read their own membership" on public.shop_members
  for select to authenticated using (user_id = auth.uid());

create policy "anyone can send a request" on public.requests
  for insert to anon, authenticated with check (true);

create policy "shops read their own requests" on public.requests
  for select to authenticated
  using (shop_id in (select shop_id from public.shop_members where user_id = auth.uid()));

create policy "shops update their own requests" on public.requests
  for update to authenticated
  using (shop_id in (select shop_id from public.shop_members where user_id = auth.uid()))
  with check (shop_id in (select shop_id from public.shop_members where user_id = auth.uid()));

-- No delete policy: nobody can delete requests through the app.

-- 4. Rate limit: at most 10 new requests in any 10 minutes.
-- security definer lets the count see all rows, which the visitor itself cannot.
create function public.limit_request_rate() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.requests where created_at > now() - interval '10 minutes') >= 10 then
    raise exception 'Too many requests. Try again in a few minutes.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger requests_rate_limit before insert on public.requests
  for each row execute function public.limit_request_rate();
`;

export const DEMO_USERS = {
  northside: { userId: "00000000-0000-4000-8000-00000000000a", email: "owner@northside.example", password: "northside-demo" },
  harbor: { userId: "00000000-0000-4000-8000-00000000000b", email: "owner@harbor.example", password: "harbor-demo" },
} as const;

export const SEED_SQL = `
insert into public.shops (id, name) values ('northside', 'Northside Auto Care'), ('harbor', 'Harbor Street Garage');
insert into public.shop_members (user_id, shop_id) values
  ('${DEMO_USERS.northside.userId}', 'northside'),
  ('${DEMO_USERS.harbor.userId}', 'harbor');
`;
