# Testing Report - Zyptol Home website

Status key: ✅ verified in this build | ⏳ must be checked after deployment / with real assets

## Automated (run: `npm test`, `npm run typecheck`, `npm run build`)
- ✅ TypeScript strict type-check passes
- ✅ 29 Vitest tests pass: countdown maths, DOM ticking, stop-at-zero, WhatsApp URL/message building, HTML quality gates
- ✅ Production build succeeds (JS ≈ 2.6 kB gzip, CSS ≈ 5.4 kB gzip, no runtime dependencies)

## Checklist from the brief (section 12)

### Website design
| Item | Status | Notes |
|---|---|---|
| Logo displayed correctly | ✅ | Official Zyptol Homes logo (transparent background) in header and footer; favicon uses the brand red "Z" |
| Consistent brand identity | ✅ | Logo red + green, with forest green, cream, beige; Fraunces + DM Sans |
| Homepage attractive | ✅ | Reviewed at 1440 / 820 / 390 px |
| About section complete | ✅ | Intro, mission, vision, approach, six values |
| All five products showcased | ✅ | Test asserts 5 cards, each with image, description, intended use, WhatsApp button |
| Product images high quality | ⏳ | Illustrative SVG artwork (crisp at any size). Swap in real photography when available |

### Functionality
| Item | Status | Notes |
|---|---|---|
| Navigation works | ✅ | Anchors tested for valid targets; active-section highlight; mobile menu opens/closes |
| All buttons work | ✅ | Pre-book Now, per-product, builder, general, floating button, footer |
| WhatsApp integration works | ✅ | Opens `wa.me` with pre-filled, URL-encoded text |
| Official WhatsApp number used | ⏳ | **Set `whatsappNumber` in `src/config.ts`** (number was not available to me) |
| Product-specific messages | ✅ | Exact brief wording with the product name swapped; builder supports multiple products |
| Countdown shows d/h/m/s | ✅ | |
| Correct launch date and IST | ✅ | `2027-01-04T00:00:00+05:30` = `2027-01-03T18:30:00Z`; identical on every device/time zone |
| Reaches zero correctly | ✅ | Browser test with a faked clock: 00:00:00:03 → 01 → "We're Live!", timer stops, never negative |
| All links work | ✅ | No failed or 4xx requests on the built site (fonts excluded, see below) |

### Responsiveness
| Item | Status | Notes |
|---|---|---|
| Mobile (390 px) | ✅ | No horizontal overflow; drawer menu; full-width CTAs |
| Tablet (820 px) | ✅ | No horizontal overflow; 2-column product grid |
| Desktop (1440 px) | ✅ | No horizontal overflow; 3 + 2 product layout |
| Images adjust / text readable | ✅ | Fluid type with `clamp()`, intrinsic image sizes, `aspect-ratio` frames |
| Real devices, Safari, Firefox, Edge | ⏳ | Tested in Chromium only here. Please check iOS Safari and Firefox |

### Technical quality
| Item | Status | Notes |
|---|---|---|
| Loads properly / no broken images | ✅ | Test verifies every local asset reference exists |
| No console errors | ✅ | None in Chromium at three viewport sizes |
| Basic SEO | ✅ | Title, description, canonical, Open Graph, Twitter card, JSON-LD, robots, sitemap, one `h1`, alt text on all images |
| Favicon / share image | ✅ | SVG + PNG favicons, Apple touch icon, 1200×630 `og-image.png` |
| `__SITE_URL__` filled in | ⏳ | Run `npm run set-url -- <live url>` after deployment |
| HTTPS / public URL | ⏳ | Netlify/Vercel give HTTPS automatically once deployed |
| Lighthouse / PageSpeed | ⏳ | Run on the live URL; page is very light, but measure it |
| Accessibility | ✅ / ⏳ | Skip link, focus rings, labelled controls, reduced-motion support, `aria-expanded`. Run an axe/Lighthouse pass on the live site |

## Known notes
- Google Fonts could not be reached from the build sandbox, so screenshots used fallback fonts; the live site loads Fraunces and DM Sans. Verify the fonts on the deployed URL.
- The countdown uses the visitor's device clock. A device with a wrong clock shows a wrong time; this is inherent to any client-side countdown.
- Brief item "Administrative access handed over to Zyptol" requires creating the hosting/GitHub accounts under a Zyptol-owned email (see README, section 4).
