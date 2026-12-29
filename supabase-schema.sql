-- Powar Pixel Labs public enquiry capture. Run in Supabase SQL Editor.
create table if not exists public.leads (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 name text not null check (char_length(name) between 1 and 100),
 business_name text check (business_name is null or char_length(business_name)<=120),
 phone text check (phone is null or char_length(phone)<=20),
 service text not null check (char_length(service)<=100),
 message text check (message is null or char_length(message)<=1000),
 source text not null default 'powar-pixel-labs-website'
);
alter table public.leads enable row level security;
drop policy if exists "Anyone can submit a lead" on public.leads;
create policy "Anyone can submit a lead" on public.leads for insert to anon
with check (char_length(name) between 1 and 100 and char_length(service) between 1 and 100);
grant insert on table public.leads to anon;