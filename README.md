# Zyptol Home - Official Website

Pre-launch brand website for **Zyptol Home** (eco-conscious home-cleaning products).
Showcases the five launch products, runs a live IST countdown to **4 January 2027, 12:00 AM IST**,
and lets visitors pre-book through WhatsApp (pre-filled, product-specific messages).

**Stack:** Vite 6 + TypeScript (strict) + modern CSS (cascade layers, `color-mix`, `:has`, `@layer`, fluid type).
No framework, no runtime dependencies. Production bundle is ~2.6 kB gzipped JS and ~5.4 kB gzipped CSS.
Vitest + jsdom for tests. Deploys as plain static files to Netlify / Vercel / GitHub Pages.

---

## 1. Before launch: two things you MUST do

### a) Set the official WhatsApp number
Open `src/config.ts` and set `whatsappNumber` to the **same official WhatsApp / DM / pre-order number from the
internship application** (digits only, with country code, no `+` or spaces, e.g. `"919XXXXXXXXX"`).
Every WhatsApp button on the site reads this single value. Until it is set, buttons open WhatsApp without a
recipient and the browser console shows an info message.

### b) Set the public site URL (needed for social-share previews)
After you know the live URL:

```bash
npm run set-url -- https://your-site.netlify.app
```

This replaces the `__SITE_URL__` placeholder in `index.html` (canonical, Open Graph, Twitter, JSON-LD),
`public/robots.txt` and `public/sitemap.xml`. Commit and redeploy.

> The site uses the **official Zyptol Homes logo** (`public/img/logo.webp`). Product visuals are illustrative
> artwork; swap in real packaging photography when available (section 5).

---

## 2. Run locally

Requires Node.js 20+.

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # unit + HTML quality tests (29 tests)
npm run typecheck    # strict TypeScript
npm run build        # type-check + production build into dist/
npm run preview      # serve dist/ at http://localhost:4173
```

## 3. Project structure

```
index.html                 All content and SEO metadata (semantic, accessible HTML)
src/
  config.ts                Launch date, WhatsApp number, product list  <-- edit here
  whatsapp.ts              URL + message builders (pure, tested)
  countdown.ts             IST countdown logic + DOM binding (pure core, tested)
  ui.ts                    Nav, reveal animations, pre-book builder, WhatsApp wiring
  main.ts                  Entry point
  styles/main.css          Design tokens + components (cascade layers)
public/
  img/                     Product art, hero, about, favicon, icons, og-image.png
  site.webmanifest, robots.txt, sitemap.xml
scripts/
  generate_art.py          Regenerates the illustrative SVG artwork (npm run art)
  set-site-url.mjs         Fills in the public URL (npm run set-url)
tests/                     Vitest: countdown, WhatsApp, HTML quality gates
docs/                      Competitor research + testing report
netlify.toml, vercel.json  Deployment + caching/security headers
```

## 4. Deployment (HTTPS is automatic)

The brief says the site must not depend on an intern's personal account. Create the hosting and GitHub
accounts under a **Zyptol-owned email / organisation** (free tiers are enough) or transfer ownership at handover.

**Netlify:** New site -> Import from Git -> pick the repo. Build command `npm run build`, publish dir `dist`
(already in `netlify.toml`).
**Vercel:** Import the repo. Framework preset "Vite". Settings come from `vercel.json`.
**GitHub Pages:** `npm run build`, publish the `dist/` folder (asset paths are relative, so sub-paths work).

Then run `npm run set-url -- <live URL>`, commit, redeploy, and paste the URL into
https://developers.facebook.com/tools/debug/ to check the share preview.

## 5. Maintenance guide

| I want to...                         | Do this |
|--------------------------------------|---------|
| Change the launch date/time          | `launchISO` in `src/config.ts` (keep the `+05:30` offset) and the visible text in `index.html` |
| Change the WhatsApp number           | `whatsappNumber` in `src/config.ts` |
| Replace the logo                     | Replace `public/img/logo.webp` / `logo.png` (transparent background), the PNG icons and `og-image` (`npm run art`) |
| Use real product photos              | Put photos in `public/img/`, update the five `<img src>` in `index.html` (keep `width`/`height` and `alt`). Compress to WebP/AVIF, ideally under 150 kB each |
| Edit product copy                    | The five `<article class="product">` blocks in `index.html` |
| Add prices / pack sizes              | Only once verified by Zyptol; add inside the product body |
| Add social links                     | Add to the footer in `index.html` once official accounts exist |
| Add e-commerce later                 | Product data is isolated in `PRODUCTS` (`src/config.ts`) and each card has a stable `data-wa-product`; a cart/payment provider can be wired to the same cards |

Brand colours and fonts live in the `:root` tokens at the top of `src/styles/main.css`.

## 6. Content integrity

Per the brief, the site invents **no** prices, pack sizes, ingredients, certifications, test results,
addresses, emails or social accounts. A test (`tests/html.test.ts`) fails if risky claim words
(e.g. "biodegradable", "certified", "non-toxic", currency symbols) appear in the page.
