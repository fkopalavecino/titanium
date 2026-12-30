-- Check-in diario del alumno: ánimo + molestia (zona, nivel 1–10, nota). El alumno ve y escribe solo lo suyo; el profe ve todo.
create table if not exists public.checkins (
  alumno text not null references public.alumnos(codigo) on delete cascade,
  fecha date not null default ((now() at time zone 'America/Santiago')::date),
  animo text check (animo in ('feliz','motivado','tranquilo','cansado','triste','estresado','frustrado')),
  zonas text[] not null default '{}' check (cardinality(zonas) <= 8),
  nivel smallint check (nivel between 1 and 10),
  nota text check (char_length(nota) <= 200),
  updated_at timestamptz not null default now(),
  primary key (alumno, fecha)
);
alter table public.checkins enable row level security;
revoke all on public.checkins from anon;
grant select, insert, update, delete on public.checkins to authenticated;
create policy alumno_lee_su_checkin on public.checkins for select to authenticated using (alumno = (select public.mi_codigo()));
create policy alumno_crea_su_checkin on public.checkins for insert to authenticated with check (alumno = (select public.mi_codigo()) and fecha = (now() at time zone 'America/Santiago')::date);
create policy alumno_edita_su_checkin on public.checkins for update to authenticated using (alumno = (select public.mi_codigo()) and fecha = (now() at time zone 'America/Santiago')::date) with check (alumno = (select public.mi_codigo()) and fecha = (now() at time zone 'America/Santiago')::date);
create policy coach_all on public.checkins for all to authenticated using ((select public.is_coach())) with check ((select public.is_coach()));
alter publication supabase_realtime add table public.checkins;
