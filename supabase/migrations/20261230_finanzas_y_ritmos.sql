-- Gastos de Titanium (solo el profe) y tiempo de carrera de cada alumno (para sus ritmos)
create table if not exists public.finanzas_gastos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (char_length(nombre) between 1 and 80),
  grupo text not null default 'Otros',
  monto integer not null check (monto > 0),
  fijo boolean not null default false,
  desde text not null check (desde ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  hasta text check (hasta ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  created_at timestamptz not null default now()
);
alter table public.finanzas_gastos enable row level security;
revoke all on public.finanzas_gastos from anon;
grant select, insert, update, delete on public.finanzas_gastos to authenticated;
create policy solo_coach on public.finanzas_gastos for all to authenticated using ((select public.is_coach())) with check ((select public.is_coach()));

create table if not exists public.ritmos (
  alumno text primary key references public.alumnos(codigo) on delete cascade,
  metros numeric not null check (metros in (5000, 10000, 21097.5, 42195)),
  seg integer not null check (seg between 600 and 36000),
  fecha date not null default ((now() at time zone 'America/Santiago')::date),
  updated_at timestamptz not null default now()
);
alter table public.ritmos enable row level security;
revoke all on public.ritmos from anon;
grant select, insert, update, delete on public.ritmos to authenticated;
create policy alumno_lo_suyo on public.ritmos for all to authenticated using (alumno = (select public.mi_codigo())) with check (alumno = (select public.mi_codigo()));
create policy coach_all on public.ritmos for all to authenticated using ((select public.is_coach())) with check ((select public.is_coach()));
