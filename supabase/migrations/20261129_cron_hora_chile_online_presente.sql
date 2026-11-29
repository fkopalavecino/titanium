-- Avisos a la hora de Chile todo el año: cada job corre en las 2 horas UTC posibles (verano/invierno)
-- y solo dispara la que calza con la hora de Chile.
select cron.alter_job(2, schedule := '0 22,23 * * *', command := $c$ select net.http_post(url := 'https://lnovgbpxdnqgsojkfzwy.supabase.co/functions/v1/notificar', body := '{"modo":"recordatorio"}'::jsonb, headers := public._notif_headers(), timeout_milliseconds := 10000) where extract(hour from now() at time zone 'America/Santiago') = 19 $c$);
select cron.alter_job(5, schedule := '0 13,14 * * *', command := $c$ select net.http_post(url := 'https://lnovgbpxdnqgsojkfzwy.supabase.co/functions/v1/notificar', body := '{"modo":"pagos"}'::jsonb, headers := public._notif_headers(), timeout_milliseconds := 10000) where extract(hour from now() at time zone 'America/Santiago') = 10 $c$);
select cron.alter_job(6, schedule := '0 11,12 * * 1', command := $c$ select net.http_post(url := 'https://lnovgbpxdnqgsojkfzwy.supabase.co/functions/v1/notificar', body := '{"modo":"resumen_pagos"}'::jsonb, headers := public._notif_headers(), timeout_milliseconds := 10000) where extract(hour from now() at time zone 'America/Santiago') = 8 $c$);

-- Online también queda Presente al terminar la sesión con RPE
create or replace function public._clase_terminada_presente()
 returns trigger language plpgsql set search_path to 'public' as $f$
begin
  if new.rpe is not null and new.asis is null and not coalesce(new.quitado, false)
     and (new.hora ~ '^\d\d:\d\d$' or new.hora = 'online') then
    new.asis := 'presente';
  end if;
  return new;
end $f$;
alter function public._strava_ok(text) set search_path to 'public';

update public.clases set asis = 'presente', updated_at = now()
 where hora = 'online' and rpe is not null and asis is null and not coalesce(quitado, false) and fecha < current_date;

-- Además: tablas *_bak_* y respaldo_* movidas de public al esquema respaldo (no expuesto a la app).
