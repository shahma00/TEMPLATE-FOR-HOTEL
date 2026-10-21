// ============================================================================
//  gen-site-files.mjs  —  SINGLE-SOURCE TEMPLATE GENERATOR
// ----------------------------------------------------------------------------
//  WHY THIS EXISTS
//  The site is a reusable hotel template. All hotel-specific values live in
//  src/site.config.ts. But a handful of files are STATIC (they can't read the
//  TS config at runtime): index.html, netlify.toml, public/_headers,
//  robots.txt, sitemap.xml, manifest.webmanifest, and the structured-data
//  JSON files. This script reads site.config.ts and rewrites those files so a
//  rebrand is truly "edit one file → run npm run gen (or build)".
//
//  Run:  npm run gen     (also runs automatically before `npm run build`)
//
//  It rewrites ONLY the tokens it knows about — your hand-written copy,
//  images, and structure are preserved. Safe to run repeatedly.
// ============================================================================

import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')

// ── Load site.config.ts without a TS compiler ──────────────────────────────
// site.config.ts is plain data with `export const SITE = {...}`. We strip the
// TS-only bits (types, `as` casts, comments) and eval the object literal.
function loadSite() {
  const raw = readFileSync(resolve(ROOT, 'src/site.config.ts'), 'utf8')
  const m = raw.match(/export const SITE\s*=\s*(\{[\s\S]*?\n\})\s*\n/)
  if (!m) throw new Error('Could not find `export const SITE = {...}` in src/site.config.ts')
  let body = m[1]
  // Remove block comments, then line comments — but NEVER strip `//` that is
  // part of a URL (e.g. `https://...`), so protect `://` with a lookbehind.
  body = body
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(?<!:)\/\/.*$/gm, '')
    .replace(/:\s*(string|number|boolean|Record<[^>]+>|Tier)\s*(?=[,}\n])/g, '')
  // eslint-disable-next-line no-new-func
  const SITE = new Function(`"use strict"; return (${body});`)()
  return SITE
}

const SITE = loadSite()
const domain = (SITE.seo?.domain || '').replace(/\/$/, '')
const name = SITE.brand?.name || ''
const ogImage = SITE.seo?.ogImage || `${domain}/og-image.png`
const goat = SITE.analytics?.goatcounter || ''
const gverify = SITE.verification?.google || ''
const theme = SITE.seo?.themeColor || '#1c1813'

if (!domain || !name) {
  throw new Error('site.config.ts is missing SITE.seo.domain or SITE.brand.name')
}

// ── Helpers ────────────────────────────────────────────────────────────────
function read(p) {
  const full = resolve(ROOT, p)
  if (!existsSync(full)) return null
  return readFileSync(full, 'utf8')
}
function write(p, content) {
  writeFileSync(resolve(ROOT, p), content)
  console.log(`  ✓ ${p}`)
}

// ── Idempotency: remember the LAST domain/name we wrote, so the next run can
//    swap FROM whatever is currently in the files → the new config value. This
//    makes rebranding fully reversible (re-run after editing site.config.ts and
//    every file is updated, even if it already holds a previous rebrand). ─────
const STATE_FILE = resolve(ROOT, 'scripts/.gen-state.json')
let prev = { domain: 'https://yourhotel.com', name: 'Hotel Template', goat: 'your-hotel' }
try { prev = { ...prev, ...JSON.parse(readFileSync(STATE_FILE, 'utf8')) } } catch {}
const fromDomain = prev.domain
const fromName = prev.name
const fromGoat = prev.goat

// Replace every occurrence of the *current* token with the new config value.
function swap(content, oldDomain, oldName) {
  let out = content
  if (oldDomain && oldDomain !== domain) out = out.split(oldDomain).join(domain)
  if (oldName && oldName !== name) out = out.split(oldName).join(name)
  return out
}

// ── 1) index.html ──────────────────────────────────────────────────────────
// index.html is hand-written HTML. We swap the known tokens (domain + name)
// AND rewrite the SEO meta tags (title, description, keywords, OG, canonical,
// theme-color, GoatCounter) directly from site.config.ts so a rebrand is
// truly "edit one file". Everything else (your copy, image paths) is left
// untouched.
{
  const p = 'index.html'
  const c = read(p)
  if (c) {
    let out = swap(c, fromDomain, fromName)
    const seo = SITE.seo || {}
    const title = seo.title || `${name} — Luxury Hotel`
    const desc = seo.description || ''
    const keywords = seo.keywords || ''
    const ogImage = seo.ogImage || `${domain}/og-image.png`
    const theme = seo.themeColor || '#1c1813'
    const goat = SITE.analytics?.goatcounter || ''
    const goatUrl = goat ? `https://${goat}.goatcounter.com/count` : ''

    // Title
    out = out.replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    // Standard meta
    out = out.replace(/<meta name="description" content="[^"]*"/, `<meta name="description" content="${desc}"`)
    out = out.replace(/<meta name="keywords" content="[^"]*"/, `<meta name="keywords" content="${keywords}"`)
    out = out.replace(/<meta name="author" content="[^"]*"/, `<meta name="author" content="${name}"`)
    out = out.replace(/<meta name="theme-color" content="[^"]*"/, `<meta name="theme-color" content="${theme}"`)
    // Canonical + hreflang
    out = out.replace(/<link rel="canonical" href="[^"]*"/, `<link rel="canonical" href="${domain}/"`)
    out = out.replace(/<link rel="alternate" hreflang="en" href="[^"]*"/, `<link rel="alternate" hreflang="en" href="${domain}/"`)
    out = out.replace(/<link rel="alternate" hreflang="x-default" href="[^"]*"/, `<link rel="alternate" hreflang="x-default" href="${domain}/"`)
    // Open Graph
    out = out.replace(/<meta property="og:site_name" content="[^"]*"/, `<meta property="og:site_name" content="${name}"`)
    out = out.replace(/<meta property="og:title" content="[^"]*"/, `<meta property="og:title" content="${title}"`)
    out = out.replace(/<meta property="og:description" content="[^"]*"/, `<meta property="og:description" content="${desc}"`)
    out = out.replace(/<meta property="og:url" content="[^"]*"/, `<meta property="og:url" content="${domain}/"`)
    out = out.replace(/<meta property="og:image" content="[^"]*"/, `<meta property="og:image" content="${ogImage}"`)
    out = out.replace(/<meta property="og:image:secure_url" content="[^"]*"/, `<meta property="og:image:secure_url" content="${ogImage}"`)
    out = out.replace(/<meta property="og:image:alt" content="[^"]*"/, `<meta property="og:image:alt" content="${name} — luxury hotel"`)
    // Twitter
    out = out.replace(/<meta name="twitter:title" content="[^"]*"/, `<meta name="twitter:title" content="${title}"`)
    out = out.replace(/<meta name="twitter:description" content="[^"]*"/, `<meta name="twitter:description" content="${desc}"`)
    out = out.replace(/<meta name="twitter:image" content="[^"]*"/, `<meta name="twitter:image" content="${ogImage}"`)
    out = out.replace(/<meta name="twitter:image:alt" content="[^"]*"/, `<meta name="twitter:image:alt" content="${name} — luxury hotel"`)
    // GoatCounter script — only emit when a real project code is configured.
    // When disabled (goatcounter: ''), strip the data-goatcounter attribute
    // and the src so no request goes to a nonexistent subdomain.
    if (goatUrl) {
      out = out.replace(/data-goatcounter="[^"]*"/, `data-goatcounter="${goatUrl}"`)
    } else {
      out = out.replace(/\s*<script data-goatcounter="[^"]*"\s*async src="https:\/\/gc\.zgo\.at\/count\.js"><\/script>/, '')
      // Also drop the now-pointless preconnect to the analytics host.
      out = out.replace(/\s*<link rel="preconnect" href="https:\/\/gc\.zgo\.at"[^>]*>/, '')
    }
    // Google site verification meta — set the token if provided, else leave empty.
    out = out.replace(/<meta name="google-site-verification" content="[^"]*"/, `<meta name="google-site-verification" content="${gverify}"`)
    write(p, out)
  }
}

// ── 2) netlify.toml + public/_headers (CSP goatcounter hosts) ──────────────
// When GoatCounter is disabled (goatcounter: ''), remove its hosts from the
// CSP entirely so no request to a nonexistent subdomain is ever allowed.
for (const p of ['netlify.toml', 'public/_headers']) {
  const c = read(p)
  if (!c) continue
  let out = c.split(fromGoat).join(goat)
  if (!goat) {
    // Drop the goatcounter script-src + connect-src hosts from the CSP line.
    out = out
      .replace(/ https:\/\/gc\.zgo\.at/g, '')
      .replace(/ https:\/\/\.goatcounter\.com/g, '')
      .replace(/https:\/\/gc\.zgo\.at /g, '')
      .replace(/https:\/\/\.goatcounter\.com /g, '')
  }
  write(p, out)
}

// ── 3) robots.txt + sitemap.xml ─────────────────────────────────────────────
{
  const p = 'public/robots.txt'
  const c = read(p)
  if (c) write(p, swap(c, fromDomain, ''))
}
{
  const p = 'public/sitemap.xml'
  const c = read(p)
  if (c) write(p, swap(c, fromDomain, fromName))
}

// ── 4) manifest.webmanifest ────────────────────────────────────────────────
{
  const p = 'public/manifest.webmanifest'
  const c = read(p)
  if (c) {
    const json = JSON.parse(c)
    json.name = `${name} — Luxury Hotel`
    json.short_name = name.split(' ').slice(0, 2).join(' ')
    json.description = SITE.seo?.description || json.description
    json.background_color = theme
    json.theme_color = theme
    write(p, JSON.stringify(json, null, 2) + '\n')
  }
}

// ── 5) structured-data JSON (hotel / website / breadcrumb) ──────────────────
for (const p of ['public/structured-data/hotel.json', 'public/structured-data/website.json', 'public/structured-data/breadcrumb.json']) {
  const c = read(p)
  if (!c) continue
  const json = JSON.parse(c)
  const walk = (node) => {
    if (Array.isArray(node)) return node.forEach(walk)
    if (node && typeof node === 'object') {
      for (const k of Object.keys(node)) {
        if (typeof node[k] === 'string') {
          node[k] = swap(node[k], fromDomain, fromName)
        } else walk(node[k])
      }
      return
    }
  }
  walk(json)
  write(p, JSON.stringify(json, null, 2) + '\n')
}

// Persist the tokens we just wrote so the NEXT run can swap FROM these.
writeFileSync(STATE_FILE, JSON.stringify({ domain, name, goat }, null, 2))

console.log(`\n✅ Generated site files for "${name}" → ${domain}`)
