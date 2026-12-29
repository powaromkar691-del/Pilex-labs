# Knotframe Studio

A design-led digital studio website built with Next.js, React, TypeScript, Framer Motion and Three.js.

## Brand

**Knotframe** brings two ideas together: a knot represents connection; a frame represents the structure that gives an idea shape. The studio connects thoughtful design with useful engineering.

## Experience

- Multi-page studio site: Home, Services, Solutions, Templates, Work, Pricing, About and Contact.
- Interactive Three.js tube background in the homepage hero with pointer response and palette cycling.
- Original website template collection with category filters and full preview modal.
- Responsive layouts, reduced-motion support, semantic navigation and accessible interactive controls.
- Animated multi-step enquiry form using Framer Motion and Supabase.

## Stack

- Next.js 16 / React 19 / TypeScript
- Framer Motion
- Three.js
- Lucide React
- Supabase JS client for enquiry storage

## Local development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
```

The project uses Next.js static export for deployment. Configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` for enquiry storage. The Supabase `leads` table and insert policy must be configured and tested separately before claiming successful submissions.

Template pages are original visual concepts. Product dashboards use fictional demo data and are not represented as completed client deployments.
