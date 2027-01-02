-- día de pago acordado por alumno (31 = último día del mes) y modo «clase suelta» (sin plan ni vencimiento)
alter table public.alumnos add column if not exists dia_pago smallint check (dia_pago between 1 and 31);
alter table public.alumnos add column if not exists suelta jsonb;
comment on column public.alumnos.suelta is 'Clase suelta: {activa, desde, hasta, tarifas:[{desde,valor}], pagos:[{fecha,monto,medio}]}';

create or replace function public._limite_pago(p_desde date, p_gracia int, p_dia int)
 returns date language plpgsql immutable set search_path to 'public'
as $f$
declare base date := p_desde + p_gracia; m date; d date;
begin
  if p_desde is null or p_dia is null then return base; end if;
  m := date_trunc('month', base)::date;
  for i in 0..1 loop
    d := least(m + (p_dia - 1), (m + interval '1 month')::date - 1);
    if d > base then return d; end if;
    m := (m + interval '1 month')::date;
  end loop;
  return d;
end $f$;
revoke execute on function public._limite_pago(date, int, int) from public, anon, authenticated;

create or replace function public._estado_pago(c text)
 returns jsonb language plpgsql stable security definer set search_path to 'public'
as $function$
declare p record; hoy date := (now() at time zone 'America/Santiago')::date; ab int; gracia int; cfgd jsonb; deuda int := 0; deuda_desde date; atraso int := 0; moroso boolean := false; dia int; su jsonb;
begin
  select data into cfgd from config where id = 1; gracia := coalesce((cfgd->'pago'->>'gracia')::int, 5);
  select dia_pago, suelta into dia, su from alumnos where codigo = c;
  if (su->>'activa') = 'true' then return jsonb_build_object('plan', null); end if;
  select * into p from planes where alumno = c and inicio is not null and inicio <= hoy order by inicio desc, fin desc nulls last limit 1;
  if p.id is null then select * into p from planes where alumno = c order by inicio asc nulls last limit 1; end if;
  if p.id is null then return jsonb_build_object('plan', null); end if;
  select coalesce(sum((x->>'monto')::numeric), 0)::int into ab from jsonb_array_elements(coalesce(p.pagos, '[]')) x where (x->>'monto') ~ '^\d+(\.\d+)?$';
  select coalesce(sum(s), 0)::int, min(ini) filter (where s > 0) into deuda, deuda_desde from (
    select q.inicio ini, greatest(0, coalesce(q.monto, 0) - coalesce((select sum((x->>'monto')::numeric) from jsonb_array_elements(coalesce(q.pagos, '[]')) x where (x->>'monto') ~ '^\d+(\.\d+)?$'), 0)) s
      from planes q where q.alumno = c and q.inicio is not null and q.inicio <= hoy) z;
  if deuda > 0 and deuda_desde is not null then atraso := hoy - deuda_desde; moroso := hoy > public._limite_pago(deuda_desde, gracia, dia); end if;
  if p.inicio <= hoy and p.fin is not null and p.fin <= hoy then atraso := greatest(atraso, hoy - p.fin); moroso := moroso or hoy > public._limite_pago(p.fin, gracia, dia); end if;
  return jsonb_build_object('plan', p.id, 'inicio', p.inicio, 'fin', p.fin, 'monto', p.monto, 'abonado', ab, 'saldo', deuda,
    'dias', case when p.fin is null then null else p.fin - hoy end, 'gracia', gracia, 'moroso', moroso, 'atraso', atraso);
end $function$;
