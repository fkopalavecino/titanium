-- Control BodyGo automático: al subir una BodyGo/InBody nueva se agenda el próximo control
-- (o cuando el profe aprueba la que subió el alumno; las pendientes no cuentan)
-- 4 semanas después, en la primera clase fija del alumno desde esa fecha (si no tiene bloques, el mismo día).
-- Reemplaza los controles pendientes. No avisa al agendar (notificado_at ya va puesto):
-- el alumno recibe solo el recordatorio del día anterior (cron titanium-recordatorios, 19:00).
create or replace function public.ultimo_inbody(ib jsonb) returns date
language sql immutable as $$
  select max((x->>'f')::date) from jsonb_array_elements(case when jsonb_typeof(ib) = 'array' then ib else '[]'::jsonb end) x
  where coalesce(x->>'peso', '') <> '' and coalesce(x->>'pend', 'false') <> 'true' and x->>'f' ~ '^\d{4}-\d{2}-\d{2}$'
$$;

create or replace function public.agendar_control_bodygo() returns trigger
language plpgsql security definer set search_path to 'public' as $$
declare
  ult date := public.ultimo_inbody(new.inbody);
  hoy date := (now() at time zone 'America/Santiago')::date;
  base date; f date; h text; b text; d date;
begin
  if ult is null then return new; end if;
  if tg_op = 'UPDATE' and public.ultimo_inbody(old.inbody) is not null and ult <= public.ultimo_inbody(old.inbody) then return new; end if;
  base := greatest(ult + 28, hoy + 1);
  for i in 0..13 loop
    d := base + i;
    select x into b from unnest(coalesce(new.bloques, '{}'::text[])) x
      where x like (array['dom','lun','mar','mie','jue','vie','sab'])[extract(dow from d)::int + 1] || '-%' order by x limit 1;
    if b is not null then f := d; h := split_part(b, '-', 2); exit; end if;
  end loop;
  if f is null then f := base; end if;
  delete from eventos where alumno = new.codigo and titulo ilike 'Control BodyGo%' and fecha >= hoy;
  insert into eventos (alumno, tipo, fecha, hora, titulo, detalle, notificado_at)
  values (new.codigo, 'Nutrición', f, case when h ~ '^\d\d:\d\d$' then h end, 'Control BodyGo · nutrición',
    'Toca tu control de nutrición: nueva medición BodyGo y ajuste de tu pauta. Ven sin comer 2 a 3 horas antes, sin entrenar antes de medirte y con la vejiga vacía. Así el resultado se compara bien con el anterior.',
    now());
  return new;
end $$;

drop trigger if exists tr_control_bodygo on public.alumnos;
create trigger tr_control_bodygo after insert or update of inbody on public.alumnos
  for each row execute function public.agendar_control_bodygo();
