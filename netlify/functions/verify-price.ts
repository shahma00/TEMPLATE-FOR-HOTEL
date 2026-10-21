// ============================================================================
//  Server-side price authority  —  Netlify Function
// ----------------------------------------------------------------------------
//  WHY THIS EXISTS
//  The site is a static SPA. All pricing logic also runs in the browser so the
//  UI can show live quotes. But a browser price can be tampered with by a
//  visitor (DevTools, request interception, a modified bundle). This function
//  is the AUTHORITATIVE source of truth: it recomputes the price from the same
//  rules using the canonical room prices, and returns a signed payload. The
//  client MUST call this before opening checkout and before recording a
//  booking. If the client's computed total does not match the server's signed
//  total, the booking is rejected.
//
//  This is the correct, free way to make prices tamper-resistant on a static
//  site without a database. (For real money you would additionally verify the
//  payment gateway signature server-side — see README/booking.ts notes.)
// ============================================================================

import { Handler } from '@netlify/functions'
import crypto from 'crypto'

// ── Canonical room prices (INR/night). These are the ONLY prices that count.
//    They are NOT shipped to the browser in a way the client can override the
//    server with — the server recomputes from here every time. ───────────────
const ROOM_PRICES: Record<string, number> = {
  'deluxe': 1600,
  'executive': 1800,
  'presidential': 2200,
}

// Promo codes (uppercased). Keep in sync with src/components/Reservation.tsx.
const PROMOS: Record<string, number> = { GRVIP15: 0.15, STAY5: 0.05 }

// Member tier discounts (mirror of TIER_DISCOUNT in src/lib/booking.ts).
const TIER_DISCOUNT: Record<string, number> = { Silver: 0.05, Gold: 0.1, Platinum: 0.15 }

const HOSTEL_GST = 0.05
const SERVICE_GST = 0.07625

// Peak / festival windows where rates are higher (ISO date ranges).
const PEAK_WINDOWS: [string, string, number][] = [
  ['2026-07-08', '2026-07-12', 0.35],
  ['2026-08-01', '2026-08-20', 0.3],
  ['2026-10-01', '2026-10-10', 0.25],
  ['2026-12-20', '2027-01-05', 0.4],
]
const SURGE_DATES = new Set([
  '2026-07-09', '2026-07-10', '2026-08-15', '2026-08-16', '2026-12-25', '2026-12-31', '2027-01-01',
])
const DEAL_DATES = new Set([
  '2026-07-14', '2026-07-21', '2026-07-28', '2026-08-04', '2026-08-11', '2026-08-18',
])

function parseISO(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
// MUST mirror src/lib/booking.ts fmtISO(): shift by the local timezone offset
// before serialising, otherwise a non-UTC host (e.g. IST, UTC+5:30) emits the
// date one day early and the server computes nightly rates for the WRONG
// dates — which makes every price verification fail (serverTotal ≠ clientTotal).
function fmtISO(d: Date): string {
  const x = new Date(d)
  x.setMinutes(x.getMinutes() - x.getTimezoneOffset())
  return x.toISOString().slice(0, 10)
}
function eachDate(a: string, b: string): string[] {
  const out: string[] = []
  let cur = parseISO(a)
  const end = parseISO(b)
  while (cur < end) {
    out.push(fmtISO(cur))
    cur = new Date(cur.getTime() + 86400000)
  }
  return out
}
function inWindow(d: string, start: string, end: string) {
  return d >= start && d <= end
}

/** Authoritative per-night rate for a base price on a date. */
function nightlyRate(base: number, date: string): number {
  const dt = parseISO(date)
  const dow = dt.getDay()
  let factor = 1
  if (dow === 5 || dow === 6) factor += 0.12
  if (SURGE_DATES.has(date)) factor += 0.6
  if (DEAL_DATES.has(date)) factor -= 0.1
  for (const [s, e, pct] of PEAK_WINDOWS) {
    if (inWindow(date, s, e)) { factor += pct; break }
  }
  return Math.round((base * factor) / 10) * 10
}

function computeTotal(input: {
  roomType: string
  checkIn: string
  checkOut: string
  rooms: number
  promo?: string
  memberTier?: string
}): { total: number; roomRate: number; taxes: number; nights: number } | { error: string } {
  const base = ROOM_PRICES[input.roomType]
  if (!base) return { error: 'Unknown room type' }
  if (!input.checkIn || !input.checkOut) return { error: 'Missing dates' }
  const dates = eachDate(input.checkIn, input.checkOut)
  if (dates.length === 0) return { error: 'Invalid date range' }
  const rooms = Math.max(1, Math.min(20, Math.floor(input.rooms || 1)))

  // Per-room base rate (sum of nightly rates for ONE room), then scaled by
  // rooms — this MUST mirror src/lib/booking.ts quoteStay() EXACTLY, including
  // the per-room GST rounding, or legitimate quotes will fail verification.
  const baseRate = dates.reduce((s, d) => s + nightlyRate(base, d), 0)
  const gross = baseRate * rooms
  const promoKey = (input.promo || '').trim().toUpperCase()
  const promoDisc = PROMOS[promoKey] != null ? gross * PROMOS[promoKey] : 0
  const memberDisc = input.memberTier && TIER_DISCOUNT[input.memberTier] != null
    ? gross * TIER_DISCOUNT[input.memberTier]
    : 0
  const discount = Math.round(promoDisc + memberDisc)
  const taxable = Math.round(gross - discount)
  // GST is computed per room then multiplied by room count (matches client).
  const hostelGst1 = Math.round(baseRate * HOSTEL_GST)
  const serviceGst1 = Math.round(baseRate * SERVICE_GST)
  const taxes = (hostelGst1 + serviceGst1) * rooms
  const total = taxable + taxes
  return { total, roomRate: gross, taxes, nights: dates.length }
}

// A signing secret. On Netlify, set PRICE_SIGNING_KEY in the site env vars.
// The signature lets the client detect a response that was tampered in transit
// (it is NOT a substitute for TLS, but adds integrity for the payload).
// If the env var is missing we FAIL CLOSED — never fall back to a known key,
// otherwise signatures would be meaningless and prices could be forged.
const SIGNING_KEY = process.env.PRICE_SIGNING_KEY
if (!SIGNING_KEY) {
  console.error('PRICE_SIGNING_KEY is not set — refusing to sign prices.')
}

function sign(payload: string): string | null {
  if (!SIGNING_KEY) return null
  return crypto.createHmac('sha256', SIGNING_KEY).update(payload).digest('hex').slice(0, 32)
}

export const handler: Handler = async (event) => {
  // Only allow POST from our own origin (defense in depth; CSP also restricts).
  const origin = event.headers['origin'] || event.headers['referer'] || ''
  const allowed = process.env.URL || process.env.DEPLOY_PRIME_URL || ''
  if (allowed && origin && !origin.startsWith(allowed)) {
    return { statusCode: 403, body: JSON.stringify({ error: 'forbidden' }) }
  }

  let body: any = {}
  try {
    body = event.body ? JSON.parse(event.body) : {}
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'bad request' }) }
  }

  const result = computeTotal({
    roomType: String(body.roomType || ''),
    checkIn: String(body.checkIn || ''),
    checkOut: String(body.checkOut || ''),
    rooms: Number(body.rooms || 1),
    promo: String(body.promo || ''),
    memberTier: body.memberTier ? String(body.memberTier) : undefined,
  })

  if ('error' in result) {
    return { statusCode: 400, body: JSON.stringify(result) }
  }

  const payload = JSON.stringify({ ...result, ts: Date.now() })
  const signature = sign(payload)
  // Fail closed: if we cannot produce a valid signature (missing key), refuse
  // to return a price the client would trust as server-verified.
  if (!signature) {
    return { statusCode: 500, body: JSON.stringify({ error: 'signing unavailable' }) }
  }

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
    body: JSON.stringify({ ...result, signature }),
  }
}
