# Handover & Deployment Notes

This file contains the DNS records and a draft handover note you can send a
client when you deliver a site built from this template.

---

## PART 1 — DNS Records (give these to the client / their web person)

After building (`npm run build`), deploy `dist/` to a host and point the
client's domain at it.

### Option A — Surge (free)
```bash
npm install -g surge
surge dist <client-domain>.surge.sh
```
Then add at the registrar:
| Type | Host / Name | Value / Points to |
|------|-------------|-------------------|
| CNAME | `@` (apex) | `na-west1.surge.sh` |
| CNAME | `www` | `na-west1.surge.sh` |

### Option B — Netlify / Vercel (recommended for a business)
1. Drag `dist/` into Netlify/Vercel, or connect the repo.
2. *Domain settings → Add custom domain* → enter the client's domain.
3. The host shows the exact DNS records (usually a CNAME to `*.netlify.app`
   or an A record IP). Paste those at the registrar.
4. SSL is automatic (free).

> Do NOT cancel the client's old hosting until the new site is confirmed
> loading on their domain.

---

## PART 2 — Draft Handover Note (edit & send)

```
Subject: Your new website is ready

Hi [Name],

I've built a modern, mobile-friendly website for [Hotel Name], currently live at:
https://[your-preview-url]

It includes:
• Animated, premium homepage with hero video
• Rooms, Banquet/Events, Amenities, Gallery, FAQ, Places to Visit
• Working reservation enquiry (WhatsApp + form)
• Google reviews, booking-platform links, contact + map
• SEO, social sharing, and analytics built in

To launch it on your domain ([domain]), we just need to point your domain's
DNS to the new host — I've attached the exact records.

What's included in the handover:
• Full source code
• A one-file rebrand guide (README.md)
• 30 days of post-launch support

Price: [Your price]  — one-time, full ownership transferred to you.

Let me know if you'd like to proceed, and I'll guide you through the 5-minute DNS step.

Best,
[Your name]
[Your contact]
```

---

## Checklist before handing over
- [ ] Agree on price & that ownership is exclusive
- [ ] Deploy to production host (Surge/Netlify/Vercel)
- [ ] Add the client's domain as custom domain
- [ ] Send DNS records to client (Part 1)
- [ ] Confirm new site loads on the domain
- [ ] Client cancels old hosting
- [ ] Transfer code + `site.config.ts`; set `SITE.seo.domain = https://yourhotel.com`
- [ ] Stop your own `.surge.sh` deployment if selling exclusive rights

---

## PART 3 — Environment variables (Netlify)

If `SITE.booking.serverVerify` is `true` (it is, by default), the site relies on
the `verify-price` Netlify Function to sign prices. **That function fails
closed (returns HTTP 500) unless the signing key is set**, so you MUST add this
env var in the Netlify dashboard before deploying:

> **Site settings → Environment variables → Add variable**
> - Key: `PRICE_SIGNING_KEY`
> - Value: `7813e3d10c490809518b034fa4d7df790e428b9d21e1ab0f72b515becde17c02`

> ⚠️ This is a live secret. Rotate it (regenerate with
> `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
> if it is ever exposed. A local copy lives in the gitignored `.env` for
> `netlify dev` testing only — never commit it.

### Admin console access
The owner admin dashboard (open with **Cmd/Ctrl + Shift + A**) is protected by
a SHA-256 password hash in `src/site.config.ts` → `admin.passwordHash`.
- Default admin email: `admin@hotelvishnuvihar.com`
- Default admin password: `VvGaya@2026!Secure`  ← **change before going live**
  (run the `node -e` command in the `admin` comment block to generate a new hash).
