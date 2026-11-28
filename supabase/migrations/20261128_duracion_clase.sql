-- Reloj del modo clase: cuánto se demoró el alumno (segundos, tope 2 h). Lo escribe solo el alumno al terminar.
alter table public.clases add column if not exists duracion_seg integer;

create or replace function public.mi_duracion_sesion(p_fecha date, p_hora text, p_seg integer)
returns void language plpgsql security definer set search_path to 'public' as $$
declare c text := public.mi_codigo(); s integer := least(greatest(coalesce(p_seg, 0), 0), 7200);
begin
  if c is null then raise exception 'sin alumno vinculado'; end if;
  if s < 60 then return; end if; -- menos de 1 minuto no es una sesión real: no se guarda
  update public.clases set duracion_seg = s, updated_at = now() where alumno = c and fecha = p_fecha and hora = p_hora;
end $$;

revoke execute on function public.mi_duracion_sesion(date, text, integer) from public, anon;
grant execute on function public.mi_duracion_sesion(date, text, integer) to authenticated;
