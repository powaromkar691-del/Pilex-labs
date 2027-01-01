-- WhatsApp reminders: one database, many businesses, and no business can see another.
-- The screen is never trusted. Every rule about who may do what is enforced here.

create schema private; -- helpers for the policies. Not reachable through the API.
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated, service_role;

create function private.today() returns date language sql stable set search_path = '' as
  $$ select (now() at time zone 'Asia/Kolkata')::date $$;

------------------------------------------------------------------ businesses and people

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 80 and name !~ '[\n\r\t]'),
  preset text not null check (char_length(preset) between 1 and 30),
  person_label text not null check (char_length(person_label) between 1 and 40),
  plan_label text not null check (char_length(plan_label) between 1 and 40),
  pay text not null default '' check (char_length(pay) <= 200 and pay !~ '[\n\r\t]'),
  lang text not null default 'en' check (lang in ('en', 'hi', 'mr')),
  send_mode text not null default 'tap' check (send_mode in ('tap', 'auto')),
  send_hour smallint not null default 10 check (send_hour between 9 and 19),
  daily_cap integer not null default 200 check (daily_cap between 1 and 10000),
  created_at timestamptz not null default now()
);

create table public.members (
  business_id uuid not null references public.businesses on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  role text not null check (role in ('owner', 'staff')),
  email text not null,
  created_at timestamptz not null default now(),
  primary key (business_id, user_id)
);
create index on public.members (user_id);

create table public.invites (
  business_id uuid not null references public.businesses on delete cascade,
  email text not null check (email = lower(email) and email ~ '^[^@\s]+@[^@\s]+$' and char_length(email) <= 200),
  created_at timestamptz not null default now(),
  primary key (business_id, email)
);
create index on public.invites (email);

-- What the business has paid for. Only the server writes here.
create table public.subscriptions (
  business_id uuid primary key references public.businesses on delete cascade,
  status text not null default 'trial' check (status in ('trial', 'active', 'ending', 'stopped')),
  paid_until date not null,
  price_plan text,
  razorpay_id text unique,
  live boolean not null default false, -- Razorpay may still take money for it
  updated_at timestamptz not null default now()
);

-- What you charge. Change prices here, and add the matching Razorpay plan id to open a plan for sale.
create table public.price_plans (
  id text primary key,
  name text not null,
  price integer not null check (price > 0),
  months smallint not null check (months > 0),
  razorpay_plan_id text,
  position smallint not null default 0
);
insert into public.price_plans (id, name, price, months, position) values ('monthly', 'Monthly', 499, 1, 1), ('yearly', 'Yearly', 4990, 12, 2);

------------------------------------------------------------------ customers, dates and money
-- Every link between tables carries the business with it, so a row can never point into another business.

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  phone text not null check (phone ~ '^[1-9][0-9]{7,14}$'),
  lang text not null check (lang in ('en', 'hi', 'mr')),
  ok_service date, -- the day they agreed to payment and service messages
  ok_offers date,  -- the day they agreed to wishes and offers
  stopped date,    -- the day they asked for no more messages
  stop_note text check (char_length(stop_note) <= 200),
  wa_user text,    -- WhatsApp's own id for this person, for when they hide their number
  created_at timestamptz not null default now(),
  unique (business_id, phone),
  unique (business_id, id)
);
create index on public.customers (business_id, wa_user) where wa_user is not null;

create table public.date_types (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses on delete cascade,
  label text not null check (char_length(btrim(label)) between 1 and 40),
  repeat text not null check (repeat in ('yearly', 'once')),
  close text not null default 'Finished' check (char_length(close) between 1 and 40),
  unique (business_id, id)
);

create table public.dates (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses on delete cascade,
  customer_id uuid not null,
  type_id uuid not null,
  person text not null default '' check (char_length(person) <= 80),
  date text not null check ( -- MM-DD for every year, or YYYY-MM-DD for one day. It must be a real date.
    case when date ~ '^([12]\d{3}-)?\d\d-\d\d$'
      then make_date(case when char_length(date) = 10 then left(date, 4)::int else 2000 end, left(right(date, 5), 2)::int, right(date, 2)::int) is not null
      else false end),
  closed boolean not null default false,
  foreign key (business_id, customer_id) references public.customers (business_id, id) on delete cascade,
  foreign key (business_id, type_id) references public.date_types (business_id, id) on delete cascade
);
create index on public.dates (business_id, customer_id);
create index on public.dates (business_id, type_id);

create table public.plans (
  id uuid primary key,
  business_id uuid not null references public.businesses on delete cascade,
  customer_id uuid not null,
  title text not null check (char_length(btrim(title)) between 1 and 80),
  person text not null default '' check (char_length(person) <= 80),
  pause date,
  stopped boolean not null default false,
  created_at timestamptz not null default now(),
  unique (business_id, id),
  foreign key (business_id, customer_id) references public.customers (business_id, id) on delete cascade
);
create index on public.plans (business_id, customer_id);

create table public.installments (
  id uuid primary key,
  business_id uuid not null,
  plan_id uuid not null,
  due date not null,
  amount integer not null check (amount between 1 and 100000000),
  foreign key (business_id, plan_id) references public.plans (business_id, id) on delete cascade
);
create index on public.installments (business_id, plan_id);

create table public.payments (
  id uuid primary key,
  business_id uuid not null,
  plan_id uuid not null,
  amount integer not null check (amount between 1 and 100000000),
  date date not null,
  mode text not null default 'UPI' check (mode in ('UPI', 'Cash', 'Bank', 'Card', 'Other')),
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  foreign key (business_id, plan_id) references public.plans (business_id, id) on delete cascade
);
create index on public.payments (business_id, plan_id);

------------------------------------------------------------------ rules and messages

create table public.rules (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses on delete cascade,
  money text check (money in ('installment', 'payment', 'cleared')),
  type_id uuid,
  days smallint not null check (days between -60 and 60), -- minus is before the date, 0 is on it
  every smallint not null default 0 check (every = 0 or every between 2 and 60),
  times smallint not null default 0 check (times between 0 and 50), -- 0 means until it is paid or closed
  kind text not null check (kind in ('service', 'offers')),
  enabled boolean not null default true,
  text jsonb not null check (
    jsonb_typeof(text) = 'object' and text - 'en' - 'hi' - 'mr' = '{}'
    and coalesce(jsonb_typeof(text -> 'en') = 'string' and char_length(text ->> 'en') between 1 and 1000, false)
    and (not text ? 'hi' or (jsonb_typeof(text -> 'hi') = 'string' and char_length(text ->> 'hi') <= 1000))
    and (not text ? 'mr' or (jsonb_typeof(text -> 'mr') = 'string' and char_length(text ->> 'mr') <= 1000))),
  check (num_nonnulls(money, type_id) = 1),
  check (every = 0 or days > 0),
  unique (business_id, id),
  foreign key (business_id, type_id) references public.date_types (business_id, id) on delete cascade
);
create index on public.rules (business_id, type_id);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses on delete cascade,
  key text not null check (char_length(key) between 1 and 200),
  rule_id uuid,
  customer_id uuid not null,
  group_id uuid not null,
  day date not null,
  status text not null check (status in ('opened', 'sent', 'skipped', 'queued', 'sending', 'delivered', 'read', 'failed', 'unsure', 'cancelled')),
  via text not null default 'tap' check (via in ('tap', 'auto')),
  body text not null check (char_length(body) <= 2000),
  wa_id text unique,
  error text,
  attempts smallint not null default 0, -- how often the server tried. More than 0 means it can never be deleted and sent again.
  next_try timestamptz not null default now(),
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, key), -- the promise that nobody gets the same message twice
  foreign key (business_id, customer_id) references public.customers (business_id, id) on delete cascade,
  foreign key (business_id, rule_id) references public.rules (business_id, id) on delete set null (rule_id)
);
create index on public.messages (business_id, day);
create index on public.messages (business_id, customer_id);
create index on public.messages (business_id, rule_id);
create index on public.messages (business_id, next_try) where status in ('queued', 'sending');

create table public.replies (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses on delete cascade,
  customer_id uuid not null,
  wa_id text not null unique,
  body text not null check (char_length(body) <= 2000),
  at timestamptz not null,
  seen boolean not null default false,
  foreign key (business_id, customer_id) references public.customers (business_id, id) on delete cascade
);
create index on public.replies (business_id, customer_id);
create index on public.replies (at);

------------------------------------------------------------------ the WhatsApp connection. Written by the server only.

create table public.connections (
  business_id uuid primary key references public.businesses on delete cascade,
  phone_number_id text not null unique,
  waba_id text not null,
  number text not null default '',
  name text not null default '',
  quality text not null default '',
  shared boolean not null default true, -- the same number is also used in the WhatsApp Business app
  problem text,
  expires_at timestamptz, -- when WhatsApp's permission runs out. Empty means it doesn't, or WhatsApp didn't say
  contacts_asked_at timestamptz, -- when the owner asked for their phone book. Empty means its contacts are not stored
  connected_at timestamptz not null default now()
);
create index on public.connections (waba_id);

create table public.contacts ( -- the owner's phone book, waiting for them to choose who is a customer. Nobody here is ever messaged
  business_id uuid not null references public.businesses on delete cascade,
  phone text not null check (phone ~ '^[1-9][0-9]{7,14}$'),
  name text not null default '' check (length(name) <= 120),
  at timestamptz not null default now(),
  primary key (business_id, phone)
);
create index on public.contacts (at);

create table public.wa_secrets ( -- encrypted before it gets here. No user can read this table.
  business_id uuid primary key references public.businesses on delete cascade,
  token text not null,
  pin text
);

create table public.templates (
  business_id uuid not null references public.businesses on delete cascade,
  name text not null,
  rule_id uuid not null,
  lang text not null,
  status text not null default 'PENDING',
  category text not null,
  reason text,
  updated_at timestamptz not null default now(),
  primary key (business_id, name),
  foreign key (business_id, rule_id) references public.rules (business_id, id) on delete cascade
);
create index on public.templates (business_id, rule_id);

create table public.audit_log ( -- no link to businesses on purpose: the history stays after a business is deleted
  id bigint generated always as identity primary key,
  business_id uuid not null,
  user_id uuid,
  action text not null,
  subject text not null,
  row_id text,
  detail jsonb,
  at timestamptz not null default now()
);
create index on public.audit_log (business_id, at desc);
create index on public.audit_log (user_id) where action = 'started';

------------------------------------------------------------------ who is allowed to do what

-- With two-step login switched on, a password alone opens nothing.
create function private.login_complete() returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and (coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
    or not exists (select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status = 'verified'))
$$;
create function private.mine() returns setof uuid language sql stable security definer set search_path = '' as $$
  select m.business_id from public.members m where m.user_id = auth.uid() and (select private.login_complete())
$$;
create function private.owned() returns setof uuid language sql stable security definer set search_path = '' as $$
  select m.business_id from public.members m where m.user_id = auth.uid() and m.role = 'owner' and (select private.login_complete())
$$;
-- A lapsed subscription can still read, export and delete, but not add or send.
create function private.paid() returns setof uuid language sql stable security definer set search_path = '' as $$
  select s.business_id from public.subscriptions s where s.paid_until >= private.today() and s.business_id in (select private.mine())
$$;

-- Supabase opens new tables to everyone by default. Close them all, then open only what is needed, column by column.
do $$
declare t text;
begin
  foreach t in array array['businesses','members','invites','subscriptions','price_plans','customers','date_types','dates','plans','installments',
    'payments','rules','messages','replies','connections','contacts','wa_secrets','templates','audit_log'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated, service_role', t);
    execute format('grant select, insert, update, delete on public.%I to service_role', t);
    if t not in ('wa_secrets', 'contacts', 'price_plans', 'businesses', 'invites', 'audit_log') then
      execute format('grant select on public.%I to authenticated', t);
      execute format('create policy "Members read" on public.%I for select to authenticated using (business_id in (select private.mine()))', t);
    end if;
  end loop;
end $$;
revoke update, delete on public.audit_log from service_role; -- history can only grow
revoke all on sequence public.audit_log_id_seq from public, anon, authenticated;

grant select on public.businesses to authenticated;
create policy "Members read" on public.businesses for select to authenticated using (id in (select private.mine()));
grant update (name, person_label, plan_label, pay, lang, send_mode, send_hour, daily_cap) on public.businesses to authenticated;
create policy "Owners change" on public.businesses for update to authenticated
  using (id in (select private.owned())) with check (id in (select private.owned()));
grant delete on public.businesses to authenticated;
create policy "Owners delete" on public.businesses for delete to authenticated using (id in (select private.owned()));

grant delete on public.members to authenticated;
create policy "Owners remove staff, staff can leave" on public.members for delete to authenticated
  using (role = 'staff' and (business_id in (select private.owned()) or (user_id = (select auth.uid()) and business_id in (select private.mine()))));

grant select, delete, insert (business_id, email) on public.invites to authenticated;
create policy "Owners read" on public.invites for select to authenticated using (business_id in (select private.owned()));
create policy "Owners invite" on public.invites for insert to authenticated with check (business_id in (select private.owned()) and business_id in (select private.paid()));
create policy "Owners withdraw" on public.invites for delete to authenticated using (business_id in (select private.owned()));

grant select on public.price_plans to authenticated;
create policy "Anyone signed in reads prices" on public.price_plans for select to authenticated using (true);

-- A phone book is private, so staff don't see it. The owner can look, and throw contacts away.
grant select, delete on public.contacts to authenticated;
create policy "Owners read" on public.contacts for select to authenticated using (business_id in (select private.owned()));
create policy "Owners delete" on public.contacts for delete to authenticated using (business_id in (select private.owned()));

grant select on public.audit_log to authenticated;
create policy "Owners read" on public.audit_log for select to authenticated using (business_id in (select private.owned()));

grant insert (id, business_id, name, phone, lang, ok_service, ok_offers), update (name, phone, lang, ok_service, ok_offers, stopped, stop_note), delete on public.customers to authenticated;
create policy "Members add" on public.customers for insert to authenticated with check (business_id in (select private.paid()));
-- Correcting a person's details and recording that they said stop must always work, paid or not.
create policy "Members change" on public.customers for update to authenticated using (business_id in (select private.mine())) with check (business_id in (select private.mine()));
create policy "Owners delete" on public.customers for delete to authenticated using (business_id in (select private.owned()));

grant insert (id, business_id, customer_id, type_id, person, date), update (person, date, type_id, closed), delete on public.dates to authenticated;
create policy "Members add" on public.dates for insert to authenticated with check (business_id in (select private.paid()));
create policy "Members change" on public.dates for update to authenticated using (business_id in (select private.mine())) with check (business_id in (select private.paid()));
create policy "Members delete" on public.dates for delete to authenticated using (business_id in (select private.mine()));

-- Installments change only through save_plan. Staff can add payments, but only an owner can remove one, and nobody can edit one.
grant update (pause, stopped), delete on public.plans to authenticated;
create policy "Members change" on public.plans for update to authenticated using (business_id in (select private.mine())) with check (business_id in (select private.paid()));
create policy "Owners delete" on public.plans for delete to authenticated using (business_id in (select private.owned()));
grant insert (id, business_id, plan_id, amount, date, mode), delete on public.payments to authenticated;
create policy "Members add" on public.payments for insert to authenticated with check (business_id in (select private.paid()) and date <= (select private.today()));
create policy "Owners delete" on public.payments for delete to authenticated using (business_id in (select private.owned()));

grant insert (id, business_id, label, repeat, close), update (label, close), delete on public.date_types to authenticated;
grant insert (id, business_id, money, type_id, days, every, times, kind, enabled, text), update (days, every, times, kind, enabled, text), delete on public.rules to authenticated;
do $$
declare t text;
begin
  foreach t in array array['date_types', 'rules'] loop
    execute format('create policy "Owners add" on public.%I for insert to authenticated with check (business_id in (select private.owned()) and business_id in (select private.paid()))', t);
    execute format('create policy "Owners change" on public.%I for update to authenticated using (business_id in (select private.owned())) with check (business_id in (select private.owned()) and business_id in (select private.paid()))', t);
    execute format('create policy "Owners delete" on public.%I for delete to authenticated using (business_id in (select private.owned()))', t);
  end loop;
end $$;

-- From the screen you can only record messages sent by hand. Automatic ones belong to the server,
-- except that a person may take over one which is still waiting, or which the server could not send.
grant insert (id, business_id, key, rule_id, customer_id, group_id, day, status, body), update (status, via, body, day), delete on public.messages to authenticated;
create policy "Members record" on public.messages for insert to authenticated
  with check (business_id in (select private.paid()) and via = 'tap' and status in ('opened', 'sent', 'skipped'));
create policy "Members change" on public.messages for update to authenticated
  using (business_id in (select private.mine()) and (via = 'tap' or status in ('queued', 'failed', 'unsure', 'cancelled')))
  with check (business_id in (select private.paid()) and via = 'tap' and (status in ('opened', 'sent', 'skipped') or (status = 'failed' and attempts > 0)));
-- Undo removes the record, so the message comes back. Never for one the server already tried: it might go out twice.
create policy "Members undo" on public.messages for delete to authenticated
  using (business_id in (select private.mine()) and via = 'tap' and attempts = 0);

grant update (seen) on public.replies to authenticated;
create policy "Members mark seen" on public.replies for update to authenticated using (business_id in (select private.mine())) with check (business_id in (select private.mine()));

------------------------------------------------------------------ actions that touch several tables at once

create function private.my_email() returns text language sql stable security definer set search_path = '' as $$
  select lower(u.email) from auth.users u where u.id = auth.uid() and u.email_confirmed_at is not null and (select private.login_complete())
$$;

create function public.create_business(p jsonb) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  my_email text := private.my_email();
  b uuid;
begin
  if my_email is null then raise exception 'Please sign in first' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtext('create_business'), hashtext(me::text)); -- so quick double taps count correctly
  if (select count(*) from public.members m where m.user_id = me and m.role = 'owner') >= 3 then
    raise exception 'One login can own up to 3 businesses' using errcode = 'P0001';
  end if;
  if coalesce(jsonb_array_length(p -> 'types'), 0) > 20 or coalesce(jsonb_array_length(p -> 'rules'), 0) > 40 then raise exception 'Too many rules' using errcode = 'P0001'; end if;
  insert into public.businesses (name, preset, person_label, plan_label, pay, lang)
    values (p ->> 'name', p ->> 'preset', p ->> 'person_label', p ->> 'plan_label', coalesce(p ->> 'pay', ''), p ->> 'lang') returning id into b;
  insert into public.members (business_id, user_id, role, email) values (b, me, 'owner', my_email);
  -- 14 free days for the first business. Later ones start unpaid, so trials can't be repeated by deleting and starting again.
  insert into public.subscriptions (business_id, paid_until)
    select b, private.today() + case when exists (select 1 from public.audit_log a where a.user_id = me and a.action = 'started') then -1 else 14 end;
  insert into public.audit_log (business_id, user_id, action, subject, row_id) values (b, me, 'started', 'businesses', b::text);
  insert into public.date_types (id, business_id, label, repeat, close)
    select (t ->> 'id')::uuid, b, t ->> 'label', t ->> 'repeat', coalesce(t ->> 'close', 'Finished') from jsonb_array_elements(p -> 'types') t;
  insert into public.rules (id, business_id, money, type_id, days, every, times, kind, enabled, text)
    select (r ->> 'id')::uuid, b, r ->> 'money', (r ->> 'type_id')::uuid, (r ->> 'days')::smallint, coalesce((r ->> 'every')::smallint, 0),
      coalesce((r ->> 'times')::smallint, 0), r ->> 'kind', coalesce((r ->> 'enabled')::boolean, true), r -> 'text' from jsonb_array_elements(p -> 'rules') r;
  return b;
end $$;

-- Invitations sent to my confirmed email. Nobody is ever added to a business without accepting,
-- or a stranger could pull you into theirs and wait for you to type your customers there.
create function public.my_invites() returns table (business_id uuid, name text) language sql stable security definer set search_path = '' as $$
  select i.business_id, b.name from public.invites i join public.businesses b on b.id = i.business_id where i.email = (select private.my_email())
$$;
create function public.answer_invite(p_business uuid, p_join boolean) returns void language plpgsql security definer set search_path = '' as $$
declare my_email text := private.my_email();
begin
  delete from public.invites i where i.business_id = p_business and i.email = my_email;
  if not found then raise exception 'This invitation is no longer open' using errcode = 'P0001'; end if;
  if p_join then
    insert into public.members (business_id, user_id, role, email) values (p_business, auth.uid(), 'staff', my_email) on conflict do nothing;
  end if;
end $$;

create function private.check_invite() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext('invites'), hashtext(new.business_id::text));
  if (select count(*) from public.invites where business_id = new.business_id) + (select count(*) from public.members where business_id = new.business_id) >= 20 then
    raise exception 'A business can have up to 20 people' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger check_invite before insert on public.invites for each row execute function private.check_invite();

-- Saves a payment plan and its installments together, or not at all.
create function public.save_plan(p jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare
  pid uuid := (p ->> 'id')::uuid;
  b uuid := (p ->> 'business_id')::uuid;
  total bigint;
  paid bigint;
begin
  if b is null or not exists (select 1 from private.paid() x where x = b) then raise exception 'You cannot change this business' using errcode = '42501'; end if;
  if coalesce(jsonb_array_length(p -> 'rows'), 0) not between 1 and 60 then raise exception 'A plan needs 1 to 60 installments' using errcode = 'P0001'; end if;
  insert into public.plans as x (id, business_id, customer_id, title, person) values (pid, b, (p ->> 'customer_id')::uuid, p ->> 'title', coalesce(p ->> 'person', ''))
    on conflict (id) do update set title = excluded.title, person = excluded.person where x.business_id = b and x.customer_id = excluded.customer_id;
  if not found then raise exception 'You cannot change this plan' using errcode = '42501'; end if;
  perform 1 from public.plans where id = pid for update; -- payments wait until the new installments are in
  delete from public.installments where plan_id = pid and business_id = b;
  insert into public.installments (id, business_id, plan_id, due, amount)
    select (r ->> 'id')::uuid, b, pid, (r ->> 'due')::date, (r ->> 'amount')::integer from jsonb_array_elements(p -> 'rows') r;
  select coalesce(sum(amount), 0) into total from public.installments where plan_id = pid;
  select coalesce(sum(amount), 0) into paid from public.payments where plan_id = pid;
  if paid > total then raise exception 'The installments add up to less than what is already paid' using errcode = 'P0001'; end if;
  -- The installments are not in the plan row, so the history needs its own line. Money is recorded in full.
  insert into public.audit_log (business_id, user_id, action, subject, row_id, detail)
    values (b, auth.uid(), 'saved', 'plans', pid::text, jsonb_build_object('total', total, 'installments', jsonb_array_length(p -> 'rows')));
end $$;

create function private.check_payment() returns trigger language plpgsql security definer set search_path = '' as $$
declare
  left_to_pay bigint;
begin
  -- This runs before the policies do, so check here too. Otherwise the answer would reveal someone else's balance.
  if auth.uid() is not null and not exists (select 1 from private.paid() x where x = new.business_id) then
    raise exception 'You cannot change this business' using errcode = '42501';
  end if;
  perform 1 from public.plans where id = new.plan_id and business_id = new.business_id for update; -- two staff can't take the same balance twice
  if not found then raise exception 'This plan no longer exists' using errcode = 'P0001'; end if;
  select (select coalesce(sum(amount), 0) from public.installments where plan_id = new.plan_id)
       - (select coalesce(sum(amount), 0) from public.payments where plan_id = new.plan_id) into left_to_pay;
  if new.amount > left_to_pay then raise exception 'This is more than the balance' using errcode = 'P0001'; end if;
  return new;
end $$;
create trigger check_payment before insert on public.payments for each row execute function private.check_payment();

-- A birthday is a day and month. An enquiry or renewal is one full date.
create function private.check_date() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.date_types t where t.id = new.type_id and t.business_id = new.business_id
      and (t.repeat = 'yearly') <> (char_length(new.date) = 5)) then
    raise exception 'This date does not fit its kind' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger check_date before insert or update of date, type_id on public.dates for each row execute function private.check_date();

-- Deleting a business must not leave its subscription charging the card.
create function private.check_business_delete() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.subscriptions s where s.business_id = old.id and s.live) then
    raise exception 'Cancel the subscription first, then delete the business' using errcode = 'P0001';
  end if;
  return old;
end $$;
create trigger check_delete before delete on public.businesses for each row execute function private.check_business_delete();

create function private.touch() returns trigger language plpgsql set search_path = '' as $$ begin new.updated_at := now(); return new; end $$;
create trigger touch before update on public.messages for each row execute function private.touch();
create trigger touch before update on public.subscriptions for each row execute function private.touch();
create trigger touch before update on public.templates for each row execute function private.touch();

-- A history of who changed what. Money is recorded in full. For people, only the names of the changed fields are kept, not their details.
create function private.audit() returns trigger language plpgsql security definer set search_path = '' as $$
declare
  o jsonb := case when tg_op <> 'INSERT' then to_jsonb(old) end;
  n jsonb := case when tg_op <> 'DELETE' then to_jsonb(new) end;
  r jsonb := coalesce(n, o);
  d jsonb;
begin
  if tg_table_name = 'payments' then d := jsonb_build_object('amount', r -> 'amount', 'date', r -> 'date', 'mode', r -> 'mode', 'plan_id', r -> 'plan_id');
  elsif tg_op = 'UPDATE' then
    select jsonb_build_object('changed', jsonb_agg(k.key order by k.key)) into d from jsonb_each(n) k
      where k.value is distinct from o -> k.key and k.key not in ('updated_at', 'wa_user');
    if d -> 'changed' = 'null'::jsonb then return null; end if;
  end if;
  insert into public.audit_log (business_id, user_id, action, subject, row_id, detail)
    values (coalesce(r ->> 'business_id', r ->> 'id')::uuid, auth.uid(), lower(tg_op), tg_table_name, coalesce(r ->> 'id', r ->> 'user_id'), d);
  return null;
end $$;
do $$
declare t text;
begin
  foreach t in array array['payments', 'plans', 'customers', 'rules', 'date_types', 'members', 'businesses', 'connections', 'subscriptions'] loop
    execute format('create trigger audit after insert or update or delete on public.%I for each row execute function private.audit()', t);
  end loop;
end $$;

------------------------------------------------------------------ for the server that sends messages

-- Hands out waiting messages once each, even if two runs overlap. A message whose run died half way is marked "unsure" and never sent again by itself.
create function public.claim_messages(p_business uuid, p_limit integer) returns setof public.messages language sql set search_path = '' as $$
  update public.messages set status = 'unsure', error = 'The connection broke while sending. Check the chat before sending again.'
    where business_id = p_business and status = 'sending' and updated_at < now() - interval '10 minutes';
  update public.messages m set status = 'sending', attempts = m.attempts + 1
    where m.id in (select q.id from public.messages q where q.business_id = p_business and q.status = 'queued' and q.via = 'auto' and q.next_try <= now()
      order by q.created_at limit p_limit for update skip locked)
    returning m.*;
$$;

-- A delivery report from WhatsApp. Reports can repeat or arrive in the wrong order, so a status only ever moves forward. False means the message is unknown.
create function public.message_status(p_phone_number_id text, p_wa_id text, p_status text, p_error text) returns boolean language plpgsql set search_path = '' as $$
declare
  m public.messages;
  step constant jsonb := '{"sending": 0, "unsure": 0, "sent": 1, "delivered": 2, "read": 3, "failed": 4}';
begin
  select x.* into m from public.messages x join public.connections c on c.business_id = x.business_id
    where x.wa_id = p_wa_id and c.phone_number_id = p_phone_number_id for update of x;
  if not found then return false; end if;
  if m.via = 'auto' and p_status in ('sent', 'delivered', 'read', 'failed') and (step ->> p_status)::int > coalesce((step ->> m.status)::int, 9)
      and not (p_status = 'failed' and m.status in ('delivered', 'read')) then
    update public.messages set status = p_status, error = p_error where id = m.id;
  end if;
  return true;
end $$;

-- Functions are open to everyone by default too. Close these, then open each to the people it is for.
revoke all on function public.create_business(jsonb), public.my_invites(), public.answer_invite(uuid, boolean), public.save_plan(jsonb),
  public.claim_messages(uuid, integer), public.message_status(text, text, text, text) from public, anon, authenticated, service_role;
grant execute on function public.create_business(jsonb), public.my_invites(), public.answer_invite(uuid, boolean), public.save_plan(jsonb) to authenticated;
grant execute on function public.claim_messages(uuid, integer), public.message_status(text, text, text, text) to service_role;
revoke all on all functions in schema private from public, anon, authenticated;
grant execute on function private.today(), private.login_complete(), private.mine(), private.owned(), private.paid() to authenticated, service_role;
