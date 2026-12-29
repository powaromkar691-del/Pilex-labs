# Powar Pixel Labs
Responsive marketing website for practical websites and business software for local businesses.

## Stack
- Static HTML, CSS and JavaScript
- Supabase Postgres for enquiry capture (optional until configured)
- Render Static Site hosting

## Enable enquiry submissions
1. Create a Supabase project on the Free plan.
2. Run `supabase-schema.sql` in the Supabase SQL Editor.
3. Copy the Project URL and anon/public key from Project Settings → API.
4. Add them to `supabase-config.js`.
5. Commit and push; Render auto-deploys from main.

Never put a Supabase `service_role` key in browser code. Row Level Security permits anonymous inserts only; visitors cannot read submitted leads.

## Render settings
- Branch: `main`
- Build command: `echo "Static site ready"`
- Publish directory: `.`

Dashboard previews use fictional sample data. Prices are indicative starting prices; hosting, domain and third-party services may cost extra.