# Knotframe Studio

A product-led website: seven products, each with its own page, starting price, something to try and an order button.

## Structure
- `/` is the 3D entry screen. It has its own styles (`app/styles/intro.css`) and shares nothing visual with the rest.
- `/home` is the storefront, `/products` the full range and `/products/<slug>` a page per product.
- `/templates` (designs), `/work` (demos), `/solutions` (by type of business), `/pricing`, `/about` and `/contact` (order form).
- `/services` forwards old links to `/products`.

## Changing products and prices
- `lib/products.ts` holds names, prices, inclusions and sizes. Cards, product pages, the price list, the footer, the order form and the sitemap all read from it.
- `lib/pricing.ts` holds the price calculator, extras and FAQ. If a starting price changes, update it in both files. The home page also states ₹22,000 and ₹10,000 in `components/HomeStory.tsx`, `/work` states ₹22,000 and the design preview states the website prices.
- `lib/templates.ts` holds the website designs and `lib/industries.ts` the suggestions per business.

## Stack
Next.js 16 static export, React 19, TypeScript, Framer Motion, Three.js and Lucide React. The typeface is Anek Latin (Ek Type, SIL Open Font License), self-hosted in `app/fonts`.

## Security
- Pages load scripts, styles and fonts only from this site. The 3D entry effect is an unmodified copy of `threejs-components` 0.0.19 in `public/vendor`.
- `scripts/csp.mjs` runs after every build and gives each page a Content-Security-Policy. To embed another website or load anything from a new address, add it there first, or the browser will block it.
- No API keys are needed to build or run the site.

Orders are drafted in the browser and sent by the customer on WhatsApp. Nothing is stored on a server.

Website designs are original concepts. Demos use fictional sample data and are not client projects.
