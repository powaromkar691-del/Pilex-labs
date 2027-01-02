-- The timer. Without it nothing is sent automatically.
--
-- How to use it:
--   1. Publish the server functions first.
--   2. Change the two values below.
--   3. Paste this whole file into Supabase: SQL Editor, New query, Run.
-- You can run it again at any time, for example after changing the secret. It replaces the old settings.

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Both values are kept in Supabase Vault, which stores them encrypted.
do $$
declare
  project_url text := 'https://YOUR-PROJECT.supabase.co';  -- change this: Project Settings, Data API, Project URL
  cron_secret text := 'PASTE-YOUR-CRON-SECRET-HERE';       -- change this: the same value you saved as CRON_SECRET for the functions
begin
  if project_url like '%YOUR-PROJECT%' or cron_secret like 'PASTE-%' then
    raise exception 'Change the two values at the top of this file first';
  end if;
  delete from vault.secrets where name in ('reminders_project_url', 'reminders_cron_secret');
  perform vault.create_secret(rtrim(project_url, '/'), 'reminders_project_url');
  perform vault.create_secret(cron_secret, 'reminders_cron_secret');
end $$;

-- Every 15 minutes: ask the reminders function to look for messages that are due.
-- It only sends between a business's chosen hour and the evening, and never sends the same message twice.
select cron.schedule('send-reminders', '*/15 * * * *', $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'reminders_project_url') || '/functions/v1/reminders',
    headers := jsonb_build_object('Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'reminders_cron_secret')),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000)
$$);

-- Every night at 2:30 in India: delete customers' replies older than 180 days, phone book contacts older than 30 days, and the timer's own old notes.
select cron.schedule('clean-up', '0 21 * * *', $$
  delete from public.replies where at < now() - interval '180 days';
  delete from public.contacts where at < now() - interval '30 days';
  delete from cron.job_run_details where end_time < now() - interval '14 days';
$$);

-- To check that it works, wait 15 minutes and run this line on its own. You should see status_code 200.
--   select created, status_code, content, error_msg from net._http_response order by created desc limit 5;
-- To stop all automatic sending at once:
--   select cron.unschedule('send-reminders');
