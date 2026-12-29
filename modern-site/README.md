# Powar Pixel Labs — Next.js site

## Stack
- Next.js App Router + React Server Components for route rendering and code splitting.
- Framer Motion for the animated multi-step enquiry wizard and restrained reveal transitions.
- Three.js for an optional 3D hero visual.
- Supabase Postgres for enquiry capture using a publishable key and RLS.
- Hand-authored CSS design system.

## Commands
npm install
npm run dev
npm run build
npm start

## Environment
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY (Supabase publishable key)

Run repository root supabase-schema.sql in Supabase SQL Editor. If Supabase is unavailable, the enquiry page keeps WhatsApp contact available and reports the form issue. Product demos use fictional data. Pricing is indicative and requires a written scope.