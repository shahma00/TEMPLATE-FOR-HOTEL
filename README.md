# Hotel Website Template

A premium, animated **React + Vite** hotel landing site you can rebrand for any
client by editing **ONE file**: `src/site.config.ts`.

This folder is a clean, de-branded copy of a production hotel site. It contains
no client-specific names, phone numbers, addresses, or images — just
placeholders you swap out.

---

## 1. Quick start

```bash
npm install
npm run dev      # preview at http://localhost:5173
npm run build    # production build → dist/  (also regenerates meta files)
npm run preview  # preview the production build
```

> `npm run build` runs `tsc` → `node scripts/gen-site-files.mjs` → `vite build`.
> The generator rewrites `index.html`, `sitemap.xml`, `robots.txt`,
> `manifest.webmanifest`, the structured-data JSON, and the CSP/GoatCounter
> headers from your `site.config.ts` — so you never touch those files by hand.

---

## 2. Rebrand in one file: `src/site.config.ts`

Open `src/site.config.ts`. Every hotel-specific value lives there:

| Section           | What to change                                                        |
| ----------------- | --------------------------------------------------------------------- |
| `brand`           | Hotel name, logo monogram (`mark`), logo prefix/suffix, tagline       |
| `location`        | City / state / country, hero eyebrow line, "heart of" phrase          |
| `contact`         | Address, phone(s), **WhatsApp (digits only)**, email, maps + embed    |
| `rating`          | Google star rating + review count + Google reviews URL                |
| `seo`             | Domain, page title, description, keywords, OG image, theme color      |
| `analytics`       | GoatCounter project code (leave `''` to disable)                      |
| `booking`         | Formspree ID (leave `''` to disable email) + `serverVerify` flag      |
| `whatsappMessage` | Default WhatsApp enquiry text                                         |
| `social`          | Facebook / Instagram / YouTube / Tripadvisor links                    |
| `trust`           | Credibility badges, awards, ratings                                   |
| `admin`           | Owner admin email + SHA-256 password hash                             |

The logo reads as `{prefix} {mark} {suffix}` → e.g. `HOTEL T.M. INTERNATIONAL`.

After editing, run `npm run dev` to preview. The title, meta description, and
social (Open Graph) tags update automatically from `seo`.

### Set the admin password

The admin dashboard (open with **Cmd/Ctrl + Shift + A**) is protected by a
SHA-256 hash. To set your own password:

```bash
node -e "console.log(require('crypto').createHash('sha256').update('YOURPASSWORD').digest('hex'))"
```

Paste the result into `admin.passwordHash` in `site.config.ts`.

---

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

---

## 3b. Assets you must supply

This template ships **without** any client-specific binary assets. Before
launch, drop these into `public/`:

| File                | What it is                                  |
| ------------------- | ------------------------------------------- |
| `favicon.png`       | 512×512 site icon                           |
| `favicon.svg`       | monochrome mask icon (used by `mask-icon`)  |
| `icon-192.png`      | PWA icon (192×192)                          |
| `icon-512.png`      | PWA icon (512×512)                          |
| `logo.png` / `logo.svg` | circular logo badge (the `mark` monogram) |
| `og-image.png`      | 1200×630 social-share image                 |

And your photos into `public/optimized/` (matching the paths in `src/data.ts`):
`hero-poster.webp`, `hero.mp4`, `about.webp`, `rooms/*.webp`,
`event-*.jpg`, `gallery-*.webp`, `place-*.jpg`.

> Tip: `npm run gen:og` (if present) can render `og-image.png` from a template,
> or just design one in your editor.

---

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

---

## 5. Get found on Google (SEO checklist)

1. **Submit to Google Search Console** → add property → verify → submit `sitemap.xml`.
2. **Claim the Google Business Profile** (biggest local-rank factor for hotels).
3. **Get listed on booking platforms** (already linked in the site).
4. Keep `SITE.seo` accurate — `domain` drives the canonical tag, OG `og:url`,
   and JSON-LD.
5. `robots.txt` + `sitemap.xml` live in `public/` and are copied to `dist/`.

---

## 6. What's included

- Hero with autoplay video + poster fallback
- Sticky nav, scroll progress bar, smooth Lenis scrolling
- About, Rooms, Banquet, Amenities, FAQ, Places, Gallery, Reviews, Booking, Contact
- Working reservation widget (WhatsApp + optional Formspree endpoint)
- Fully responsive + animated (Framer Motion)
- SEO + Open Graph + JSON-LD structured data
- Privacy-friendly GoatCounter analytics (optional)
- PWA (manifest + service worker) + security headers (CSP)

---

## 7. Project structure

```
template/
├─ index.html                 # hand-written shell (meta tags regenerated)
├─ src/
│  ├─ site.config.ts          # ← THE ONLY FILE YOU EDIT TO REBRAND
│  ├─ data.ts                 # content (rooms, events, gallery, faqs…)
│  ├─ App.tsx                 # page composition
│  ├─ components/             # all sections
│  └─ lib/booking.ts          # pricing + reservation logic
├─ public/
│  ├─ optimized/              # images (drop your webp/jpg here)
│  ├─ structured-data/        # JSON-LD (regenerated)
│  ├─ manifest.webmanifest    # PWA manifest (regenerated)
│  ├─ sitemap.xml / robots.txt
│  └─ privacy-policy.html / terms.html / refund-policy.html
├─ scripts/
│  └─ gen-site-files.mjs      # single-source meta generator
└─ netlify.toml               # deploy + security headers
```
