-- Parla — tablas compartidas para visitas y envíos de monedas.
-- Pega este archivo completo en Supabase → SQL Editor → New query → Run.
-- Después copia la URL del proyecto y la clave anon en assets/js/config.js.

create table if not exists public.visits (
  id text primary key,
  seen_at timestamptz not null default now(),
  lang text,
  view text,
  wallet text,
  device text,
  tz text
);

create table if not exists public.transfers (
  id text primary key,
  sent_at timestamptz not null default now(),
  from_wallet text not null,
  to_wallet text not null,
  coins integer not null check (coins > 0),
  note text
);

create index if not exists transfers_to_wallet_idx on public.transfers (to_wallet, sent_at desc);

alter table public.visits enable row level security;
alter table public.transfers enable row level security;

drop policy if exists "visits insert" on public.visits;
create policy "visits insert" on public.visits for insert to anon, authenticated with check (true);

drop policy if exists "visits select" on public.visits;
create policy "visits select" on public.visits for select to anon, authenticated using (true);

drop policy if exists "visits update" on public.visits;
create policy "visits update" on public.visits for update to anon, authenticated using (true) with check (true);

drop policy if exists "transfers insert" on public.transfers;
create policy "transfers insert" on public.transfers for insert to anon, authenticated with check (true);

drop policy if exists "transfers select" on public.transfers;
create policy "transfers select" on public.transfers for select to anon, authenticated using (true);
