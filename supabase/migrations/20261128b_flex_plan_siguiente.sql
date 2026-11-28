-- Agenda libre: si el plan vigente ya no tiene días o clases para agendar y hay un plan siguiente (pagado) que empieza
-- dentro de la ventana de agenda, se muestra ese plan para que el alumno pueda agendar sus próximas clases.
create or replace function public._flex_plan(c text, p_desde date)
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare
  ahora timestamp := now() at time zone 'America/Santiago'; hoy date := ahora::date; ref date := coalesce(p_desde, hoy);
  dom date := hoy + (7 - extract(isodow from hoy)::int) + 7;
  pi date; pf date; tot int; cfgd jsonb; cupos int; horas jsonb; dias jsonb; nd jsonb; lim int; nC int; nCob int;
  ag jsonb; nA int; ops jsonb := '[]'::jsonb; sl record; k text; nt int; ya boolean; r jsonb; sig date;
begin
  if not coalesce((select flex from alumnos where codigo = c), false) then return jsonb_build_object('activo', false); end if;
  select p.inicio, p.fin - 1, coalesce(p.clases, (select clases from alumnos where codigo = c)) into pi, pf, tot
    from planes p where p.alumno = c and p.inicio is not null and p.fin is not null and p.inicio <= ref and ref < p.fin order by p.inicio desc limit 1;
  -- plan siguiente que ya empieza dentro de la ventana de agenda (solo en la consulta normal, sin p_desde)
  if p_desde is null then
    select p.inicio into sig from planes p where p.alumno = c and p.inicio is not null and p.fin is not null and p.inicio > hoy and p.inicio <= dom
      order by p.inicio limit 1;
  end if;
  if pi is null then
    if sig is not null then return public._flex_plan(c, sig); end if;
    return jsonb_build_object('activo', true, 'plan', false, 'total', 0, 'disponibles', 0, 'agendadas', '[]'::jsonb, 'opciones', '[]'::jsonb);
  end if;
  select data into cfgd from config where id = 1;
  cupos := coalesce((cfgd->>'cupos')::int, 8); horas := coalesce(cfgd->'horas', '[]'); dias := coalesce(cfgd->'dias', '["lun","mar","mie","jue","vie"]'); nd := coalesce(cfgd->'noDisponible', '[]');
  lim := coalesce((cfgd->>'flexCancel')::int, 2);
  select coalesce(jsonb_agg(jsonb_build_object('f', x.fecha, 'h', x.hora, 'asis', x.asis,
           'cancelable', x.asis is null and (x.fecha + x.hora::time) - interval '2 hours' > ahora) order by x.fecha, x.hora), '[]')
    into ag from clases x where x.alumno = c and x.fecha between pi and pf and x.extra and not coalesce(x.quitado, false) and (x.reag_de->>'flex') = 'true';
  select count(*) into nA from clases x where x.alumno = c and x.fecha between pi and pf and not coalesce(x.quitado, false)
     and (x.asis in ('presente', 'ausente') or (x.asis is null and x.extra and (x.reag_de->>'flex') = 'true'));
  select coalesce(sum((case when x.quitado and (x.reag_de->>'cancel') = 'true' and (x.reag_de->>'cobrada') is distinct from 'true' then 1 else 0 end)
                      + coalesce((x.reag_de->>'cprev')::int, 0)), 0),
         count(*) filter (where x.quitado and (x.reag_de->>'cancel') = 'true' and (x.reag_de->>'cobrada') = 'true')
    into nC, nCob from clases x where x.alumno = c and x.fecha between pi and pf and (x.reag_de->>'flex') = 'true';
  for sl in select d::date f, h.value h from generate_series(greatest(hoy, pi), least(dom, pf), interval '1 day') d, jsonb_array_elements_text(horas) h
             where dias ? _dk(d::date) and not nd ? (_dk(d::date) || '-' || h.value) loop
    continue when (sl.f + sl.h::time) - interval '1 hour' <= ahora;
    nt := public._ocupados(sl.f, sl.h);
    ya := exists (select 1 from clases x where x.alumno = c and x.fecha = sl.f and x.extra and not coalesce(x.quitado, false));
    ops := ops || jsonb_build_object('f', sl.f, 'h', sl.h, 'libres', greatest(0, cupos - nt), 'ya', ya);
  end loop;
  r := jsonb_build_object('activo', true, 'plan', true, 'total', tot, 'usadas', nA + nCob, 'disponibles', greatest(0, coalesce(tot, 0) - nA - nCob),
    'agendadas', ag, 'opciones', ops, 'vence', pf, 'cancelLimite', lim, 'cancelUsadas', nC, 'cancelQuedan', greatest(0, lim - nC));
  -- el plan vigente ya no sirve para agendar (sin clases o sin días): pasa al plan siguiente ya pagado
  if sig is not null and ((r->>'disponibles')::int < 1 or jsonb_array_length(ops) = 0) then return public._flex_plan(c, sig); end if;
  return r;
end $function$;
revoke execute on function public._flex_plan(text, date) from public, anon, authenticated;
-- la función de siempre (la usan mis_clases_flex, agendar_flex y cancelar_flex) ahora pasa por la nueva
create or replace function public._flex(c text)
 returns jsonb language sql stable security definer set search_path to 'public' as $$ select public._flex_plan(c, null) $$;
