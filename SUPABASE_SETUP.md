# Knotframe Studio — Supabase enquiry setup

The website is a static Next.js export. The enquiry form writes to Supabase using the public anon key and a Row Level Security insert policy. Never put a Supabase service-role key in the website or Render static-site environment.

## 1. Create the table and policy

1. Open the Supabase project used by Knotframe Studio.
2. Open **SQL Editor** and create a new query.
3. Paste and run the contents of [supabase-schema.sql](./supabase-schema.sql).
4. In **Table Editor**, confirm `public.leads` exists and RLS is enabled.
5. Confirm the insert policy named `Anyone can submit a lead` is present for the `anon` role.

The policy permits public inserts only; it does not grant public read access. Add CAPTCHA/rate-limiting (for example, a server-side challenge or edge function) before running paid campaigns or expecting high-volume public traffic. A client-side honeypot alone is not a complete anti-abuse control.

## 2. Configure the Render static site

In the Render service environment settings, add:

- `NEXT_PUBLIC_SUPABASE_URL` — the Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — the project's publishable/anon key.

These values are embedded into the static site at build time. Trigger a fresh deploy after changing them. Do not use `SUPABASE_SERVICE_ROLE_KEY` in the browser build.

## 3. Verify the form

1. Open `https://knotframe-studio.onrender.com/contact/`.
2. Complete all three steps with a test enquiry.
3. Submit and confirm the success state.
4. Open Supabase **Table Editor → leads** and verify the row and timestamp.
5. Delete the test row after verification.

If the form reports an error, verify the two Render variables, rebuild the site, check the SQL policy, and inspect the browser console/network response. WhatsApp remains available as a direct contact route on the page.

## Demo and content integrity

- The /work workspace is an interactive front-end concept. Its records are fictional and are not persisted to a business database.
- The five /templates previews are original design directions, not client projects.
- Price figures are indicative starting points and must be scoped in a written proposal.
