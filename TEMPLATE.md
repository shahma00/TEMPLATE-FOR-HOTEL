# Rebranding Guide

This folder is a **de-branded, reusable hotel website template**. To build a
site for a new client, read **`README.md`** — it explains the full workflow.

Quick version:

1. Edit **`src/site.config.ts`** — every hotel-specific value (name, logo,
   location, contact, SEO, analytics, booking) lives there.
2. (Optional) Edit **`src/data.ts`** for rooms, events, gallery, FAQs, etc.
3. Drop images into **`public/optimized/`**.
4. Run `npm run dev` to preview, `npm run build` to ship.

The build step auto-regenerates `index.html` meta tags, `sitemap.xml`,
`robots.txt`, `manifest.webmanifest`, the structured-data JSON, and the
CSP/GoatCounter headers from your config — so you never edit those by hand.

---

## 1. Quick start

```bash
npm install
npm run dev      # preview at http://localhost:5173
npm run build    # production build → dist/
npm run preview  # preview the production build
```

## 2. Rebrand in one file: `src/site.config.ts`

Open `src/site.config.ts`. Every hotel-specific value lives there:

| Section        | What to change                                                        |
| -------------- | --------------------------------------------------------------------- |
| `brand`        | Hotel name, logo monogram (`mark`), logo prefix/suffix, tagline       |
| `location`     | City / state / country, hero eyebrow line, "heart of" phrase          |
| `contact`      | Address, phone(s), **WhatsApp (digits only)**, email, maps + embed    |
| `rating`       | Google star rating + review count + Google reviews URL                |
| `seo`          | Domain, page title, description, keywords, OG image, theme color      |
| `analytics`    | GoatCounter project code (leave `''` to disable)                      |
| `whatsappMessage` | Default WhatsApp enquiry text                                      |

> The logo monogram is the small circular badge (e.g. `T.M.`). The full logo
> reads as `{prefix} {mark} {suffix}` → "HOTEL T.M. INTERNATIONAL".

After editing, run `npm run dev` to preview. The title, meta description, and
social (Open Graph) tags update automatically from `seo` — no need to touch
`index.html`.

## 3. Replace content (optional)

The rest of the content lives in `src/data.ts` — edit freely:

- `ROOMS` — room types, prices, features, images
- `EVENTS` — banquet / event categories
- `GALLERY` — image paths (drop files in `public/optimized/`)
- `AMENITIES` — feature list with emoji icons
- `ATTRACTIONS` — "Places to visit" cards
- `FAQS` — Q&A accordion
- `BOOKING_PLATFORMS` — external booking links (MakeMyTrip, etc.)
- `BENEFITS` — the three offer cards on the About section

Images go in `public/optimized/`. Reference them as `/optimized/your-file.webp`.

## 4. Deploy

### Surge (free, instant)
```bash
npm install -g surge
npm run build
surge dist <your-subdomain>.surge.sh
```

### Netlify / Vercel
Connect the repo (or drag `dist/`) — set build command `npm run build`,
publish directory `dist`.

### GitHub Pages
Use the `dist/` folder as the publish source, or a GitHub Action.

## 4b. Get found on Google (SEO checklist)

A new site won't rank instantly — do these to get indexed and climb:

1. **Submit to Google Search Console** (free, do this first):
   - Go to https://search.google.com/search-console
   - "Add property" → paste your live URL (e.g. `https://yourhotel.surge.sh`)
   - Verify via the HTML-tag or URL-prefix method, then **Submit sitemap** → `sitemap.xml`
2. **Claim the Google Business Profile** (biggest local-rank factor for hotels):
   - https://business.google.com — claim your hotel's name, fill every field,
     add photos, and collect guest reviews. This powers the local map pack.
3. **Get listed on booking platforms** (already linked in the site): MakeMyTrip,
   Goibibo, Tripadvisor — each backlink boosts your authority.
4. **Keep `SITE.seo` accurate** in `src/site.config.ts` — title, description,
   keywords, and `domain` must match your real URL (the `domain` field drives the
   canonical tag, Open Graph `og:url`, and JSON-LD).
5. **robots.txt + sitemap.xml** live in `public/` and are copied to `dist/` on build.
   They already point at the live domain — update them if you change hosts.

**Best searches to target first** (low competition, you can own these fast):
`Hotel Template`, `Hotel Template Your City`, `hotel template your city your state`.
Competitive terms like `hotels in Your City` take longer (established OTAs dominate).

## 5. What's included

- Hero with autoplay video + poster fallback
- Sticky nav, scroll progress bar, smooth Lenis scrolling
- About, Rooms, Banquet, Amenities, FAQ, Places, Gallery, Reviews, Booking, Contact
- Working reservation widget (WhatsApp + optional Formspree endpoint)
- Fully responsive + animated (Framer Motion)
- SEO + Open Graph + JSON-LD structured data
- Privacy-friendly GoatCounter analytics (optional)

## 6. License

This template is provided as-is for your own use or to sell as a service to
clients. Replace all placeholder text, images, and branding before publishing.
