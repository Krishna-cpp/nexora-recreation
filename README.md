# NEXORA — UI reverse-engineering build

Front-end recreation of the NEXORA electronics storefront (see `SPEC.md` + overrides in `docs/PROCESS.md`): dark home hero with a draggable category ring and per-category accent, light editorial sections, a pinned horizontal spotlight, a full catalogue with filters, product pages, a 3D PC builder, offers with working promo codes, cart/checkout, wishlist and mock auth. Front end only — state lives in `localStorage`; checkout and sign-in are demo flows.

**Live:** _add Vercel link here_

## Stack

- Vite 8 + React 19, react-router-dom 7 (all inner routes code-split)
- Tailwind CSS 3.4 — design tokens as CSS variables in `src/index.css`, mapped in `tailwind.config.js`
- framer-motion (UI transitions, text reveals, layout animations, cursor, drawers)
- GSAP + ScrollTrigger (manifesto word scrub, pinned spotlight) with Lenis smooth scrolling — loaded after first paint
- Zustand (persisted): cart + promo codes, wishlist, PC build, auth + orders, announcement dismissal
- three.js + @react-three/fiber for the PC-builder preview — lazy, only on `/pc-builder`
- lucide-react icons; Google Fonts (Inter Tight, Instrument Serif italic, JetBrains Mono)

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/
npm run preview  # serve dist/ at http://localhost:4173
```

Restart `npm run dev` after editing `tailwind.config.js` — Tailwind only picks up new tokens on restart.

## Routes

`/` · `/products` · `/products/category/:slug` · `/products/:slug` · `/new` · `/pc-builder` · `/offers` · `/cart` · `/wishlist` · `/signin` · `/signup` · `/profile` · `/orders` · `/about` · `/contact` · `/faq` (+ 404). `vercel.json` rewrites every path to the SPA.

Promo codes: `NEXORA10` (10% off, min ₹5,000) and `FLAT2000` (₹2,000 off, min ₹50,000).

## Where things live

| Path | What |
|---|---|
| `src/index.css` | Design tokens: dark + light palettes, fixed brand purple, fonts (one-line italic swap), layout, hero geometry (vw/vh) |
| `src/data/products.js` | 6 categories (hero copy + accent) and 24 devices (slug, brand, price, MRP, rating, reviews, isNew, images, specs, chips, stock, options…) |
| `src/data/pcParts.js` | PC builder slots, parts and compatibility rules |
| `src/data/offers.js`, `testimonials.js` | Promo codes, customer quotes |
| `src/store/index.js` | Zustand stores (persisted) + cart totals / promo validation |
| `src/components/` | One component per section (Hero, RingCarousel, Manifesto, Departments, Trending, Spotlight, LaunchSpecial, TrustCards, PartnersMarquee, Testimonials, Footer, …) |
| `src/pages/` | Catalogue, product, PC builder, offers, cart, account and company pages |
| `docs/PROCESS.md` | Step-by-step log: what was identified, the exact values chosen, and what was fixed |

## Quality

- Lighthouse (production build, desktop preset): Home 93–94 · Catalogue 96 · Product 96 · PC Builder 99 · Offers 95 performance; Best Practices 100 and SEO 100 everywhere; Accessibility 95–97 (remaining flags are the specified faint palette values).
- Respects `prefers-reduced-motion` (no ring autoplay / floating / word scrub / pinning / smooth scroll).
- Keyboard: ring (←/→), category tabs, filters, PC-builder cards, menus and dialogs; visible purple focus rings; `aria-live` cart count.
