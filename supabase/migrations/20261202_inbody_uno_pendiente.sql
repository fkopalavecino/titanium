-- El alumno puede tener solo un InBody pendiente: hasta que el profe lo apruebe no puede subir otro
CREATE OR REPLACE FUNCTION public.agregar_mi_inbody(p_id text, p_f date, p_datos jsonb DEFAULT '{}'::jsonb)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
declare c text := public.mi_codigo(); d jsonb := '{}'::jsonb; k text;
begin
  if c is null then raise exception 'sin ficha'; end if;
  if p_id not like 'inbody/' || c || '/%' then raise exception 'ruta invalida'; end if;
  if exists (select 1 from public.alumnos a, jsonb_array_elements(coalesce(a.inbody,'[]'::jsonb)) x where a.codigo = c and (x->>'pend')::boolean is true) then
    raise exception 'Ya tienes un InBody esperando aprobación de tu profe';
  end if;
  foreach k in array array['peso','pgc','mlg','mme','mgc','visceral','tmb','cintura','agua','edad','edadMet','score'] loop
    if p_datos ? k and jsonb_typeof(p_datos->k) = 'number' then d := d || jsonb_build_object(k, p_datos->k); end if;
  end loop;
  if p_datos->>'sexo' in ('h','m') then d := d || jsonb_build_object('sexo', p_datos->>'sexo'); end if;
  update public.alumnos set inbody = coalesce(inbody, '[]'::jsonb) || jsonb_build_array(jsonb_build_object('f', p_f, 'img', p_id, 'por', 'alumno', 'pend', true) || d), updated_at = now() where codigo = c;
end $function$;

-- el alumno debe poder llamarla (estaba revocada desde 20261110)
grant execute on function public.agregar_mi_inbody(text, date, jsonb) to authenticated;
