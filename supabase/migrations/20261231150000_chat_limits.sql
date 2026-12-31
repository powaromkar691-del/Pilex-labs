-- Limits for the AI chat, so nobody can run up the AI bill.
-- Holds a scrambled visitor code and a count per hour. No messages are stored.
create table public.chat_usage (
  hour timestamptz not null,
  visitor text not null,
  turns integer not null default 0,
  primary key (hour, visitor)
);
alter table public.chat_usage enable row level security;
revoke all on public.chat_usage from anon, authenticated;

-- Counts one message. False means the visitor or the whole site has reached its limit.
create function public.take_chat_turn(p_visitor text, p_per_hour integer, p_per_day integer)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare
  this_hour timestamptz := date_trunc('hour', now());
  mine integer;
  today integer;
begin
  -- One at a time, so a burst of requests can't slip past the daily limit.
  perform pg_advisory_xact_lock(hashtext('take_chat_turn'));
  delete from public.chat_usage where hour < now() - interval '2 days';
  select coalesce(sum(turns), 0) into today from public.chat_usage where hour > now() - interval '24 hours';
  select coalesce(sum(turns), 0) into mine from public.chat_usage where hour = this_hour and visitor = p_visitor;
  if today >= p_per_day or mine >= p_per_hour then return false; end if;
  insert into public.chat_usage as u (hour, visitor, turns) values (this_hour, p_visitor, 1)
    on conflict (hour, visitor) do update set turns = u.turns + 1;
  return true;
end $$;
revoke all on function public.take_chat_turn(text, integer, integer) from public, anon, authenticated;
grant execute on function public.take_chat_turn(text, integer, integer) to service_role;
grant select, insert, update, delete on public.chat_usage to service_role;
