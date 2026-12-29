-- Knotframe Studio enquiry capture.
-- Run this in Supabase SQL Editor before enabling the public enquiry form.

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

-- Add fields introduced by the current form to an earlier leads table.
alter table public.leads add column if not exists business_name text;
alter table public.leads add column if not exists email text;
alter table public.leads add column if not exists source text not null default 'knotframe-studio';
alter table public.leads add column if not exists created_at timestamptz not null default now();

alter table public.leads enable row level security;
drop policy if exists "Anyone can submit a lead" on public.leads;
create policy "Anyone can submit a lead" on public.leads
 for insert to anon
 with check (
  char_length(name) between 1 and 100
  and char_length(phone) between 1 and 20
  and char_length(service) between 1 and 100
  and (business_name is null or char_length(business_name)<=120)
  and (email is null or char_length(email)<=160)
  and (message is null or char_length(message)<=1000)
 );
grant usage on schema public to anon;
grant insert on table public.leads to anon;
