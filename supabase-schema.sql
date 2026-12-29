-- Knotframe Studio public enquiry capture.
create table if not exists public.leads (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 name text not null check (char_length(name) between 1 and 100),
 business_name text check (business_name is null or char_length(business_name)<=120),
 email text check (email is null or char_length(email)<=160),
 phone text not null check (char_length(phone) between 1 and 20),
 service text not null check (char_length(service) between 1 and 100),
 message text check (message is null or char_length(message)<=1000),
 source text not null default 'knotframe-studio'
);
-- Safe migration for an existing leads table.
alter table public.leads add column if not exists email text;
alter table public.leads alter column phone set not null;
alter table public.leads enable row level security;
drop policy if exists "Anyone can submit a lead" on public.leads;
create policy "Anyone can submit a lead" on public.leads for insert to anon
with check (
 char_length(name) between 1 and 100
 and char_length(phone) between 1 and 20
 and char_length(service) between 1 and 100
 and (email is null or char_length(email)<=160)
);
grant insert on table public.leads to anon;
