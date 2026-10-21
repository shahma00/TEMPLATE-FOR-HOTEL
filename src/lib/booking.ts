// ============================================================================
//  BOOKING / AUTH / PAYMENT  —  PROTOTYPE BACKEND (mock)
// ----------------------------------------------------------------------------
//  This file simulates a backend so the booking system, member login, and
//  online payment are fully clickable WITHOUT real accounts.
//
//  TO GO LIVE LATER:
//   • Replace the localStorage member store with Supabase auth + a `members`
//     table (loyalty tier, points).
//   • Replace the in-memory availability map with a Supabase `bookings` table
//     (query booked date ranges per room type).
//   • Replace `razorpayCreateOrder` / `razorpayVerify` with real Razorpay
//     calls from a Netlify Function (never expose your Razorpay secret key
//     in the browser).
// ============================================================================

/* ───────────────────────── Availability (mock) ───────────────────────── */

// Seed: a few already-booked date ranges per room type (ISO yyyy-mm-dd).
// In production this comes from the bookings database.
const SEED_BOOKED: Record<string, string[]> = {
  deluxe: ['2026-07-18', '2026-07-19', '2026-07-20', '2026-08-02', '2026-08-03'],
  executive: ['2026-07-25', '2026-07-26'],
  presidential: ['2026-08-10', '2026-08-11', '2026-08-12', '2026-08-13'],
}

// In-memory booked dates (starts from seed; prototype bookings add to this).
const BOOKED: Record<string, Set<string>> = {}
for (const [room, dates] of Object.entries(SEED_BOOKED)) {
  BOOKED[room] = new Set(dates)
}

const fmtISO = (d: Date) => {
  const x = new Date(d)
  x.setMinutes(x.getMinutes() - x.getTimezoneOffset())
  return x.toISOString().slice(0, 10)
}
const parseISO = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
const eachDate = (a: string, b: string): string[] => {
  const out: string[] = []
  let cur = parseISO(a)
  const end = parseISO(b)
  while (cur < end) {
    out.push(fmtISO(cur))
    cur = new Date(cur.getTime() + 86400000)
  }
  return out
}

/** Returns true if the room type is fully available for the whole stay. */
export function isAvailable(roomType: string, checkIn: string, checkOut: string): boolean {
  if (!roomType || !checkIn || !checkOut) return false
  const set = BOOKED[roomType] ?? (BOOKED[roomType] = new Set())
  return eachDate(checkIn, checkOut).every((d) => !set.has(d))
}

/** Mark a stay as booked (prototype only — in prod this is a DB insert). */
export function markBooked(roomType: string, checkIn: string, checkOut: string) {
  const set = BOOKED[roomType] ?? (BOOKED[roomType] = new Set())
  eachDate(checkIn, checkOut).forEach((d) => set.add(d))
}

/* ───────────────────────── Dynamic Pricing Engine ─────────────────────────
   Mirrors how OTA backends (Goibibo / MakeMyTrip) compute a *live* per-night
   rate from a base price. The rate flexes with:
     • day of week (weekends cost more)
     • seasonality (festival / peak windows)
     • how far ahead the stay is booked (early-bird discount)
     • demand (a few "sold-out / surge" dates to mimic scarcity)
   This is the workable backend the reservation table reads from. In production
   you'd swap `getNightlyRate` for a Supabase/Stripe query returning the same
   shape. */

// Peak / festival windows where rates are higher (ISO date ranges).
const PEAK_WINDOWS: [string, string, number][] = [
  // Peak / festival / wedding season — +35%
  ['2026-07-08', '2026-07-12', 0.35],
  ['2026-08-01', '2026-08-20', 0.3],
  ['2026-10-01', '2026-10-10', 0.25],
  ['2026-12-20', '2027-01-05', 0.4],
]
// Surge / high-demand dates (limited inventory, +60%).
const SURGE_DATES = new Set([
  '2026-07-09', '2026-07-10', '2026-08-15', '2026-08-16', '2026-12-25', '2026-12-31', '2027-01-01',
])
// Days with a small promo dip to look "cheapest" on some dates (−10%).
const DEAL_DATES = new Set([
  '2026-07-14', '2026-07-21', '2026-07-28', '2026-08-04', '2026-08-11', '2026-08-18',
])

function inWindow(d: string, start: string, end: string) {
  return d >= start && d <= end
}

export interface NightlyRate {
  date: string
  rate: number // per-night base (before taxes)
  factor: number // multiplier applied
  tag?: 'peak' | 'surge' | 'deal' | 'weekend'
}

/**
 * Returns the live per-night rate for a room type on a given date.
 * `base` is the room's standard price (from getRooms()).
 */
export function getNightlyRate(base: number, date: string): NightlyRate {
  const dt = parseISO(date)
  const dow = dt.getDay() // 0 Sun … 6 Sat
  let factor = 1
  let tag: NightlyRate['tag']

  // Weekend uplift (Fri/Sat)
  if (dow === 5 || dow === 6) {
    factor += 0.12
    tag = 'weekend'
  }
  // Surge dates
  if (SURGE_DATES.has(date)) {
    factor += 0.6
    tag = 'surge'
  }
  // Deal dates
  if (DEAL_DATES.has(date)) {
    factor -= 0.1
    tag = 'deal'
  }
  // Peak windows
  for (const [s, e, pct] of PEAK_WINDOWS) {
    if (inWindow(date, s, e)) {
      factor += pct
      tag = 'peak'
      break
    }
  }
  const rate = Math.round((base * factor) / 10) * 10
  return { date, rate, factor: Math.round(factor * 100) / 100, tag }
}

export interface StayQuote {
  nights: NightlyRate[]
  roomRate: number // sum of nightly rates
  avgPerNight: number
  hostelGst: number // 5% (₹80 on ₹1,600 base — MMT reference)
  serviceGst: number // ~7.625% (₹122 on ₹1,600 base — MMT reference)
  taxes: number // hostelGst + serviceGst
  total: number
  cheapestDate: string
  isCheapest: boolean
}

// GST split calibrated from MMT's Deluxe King Room AC reference:
// base ₹1,600 → Hostel GST ₹80 (5%) + Services GST ₹122 (7.625%) = ₹202 (12.625%)
const HOSTEL_GST = 0.05
const SERVICE_GST = 0.07625

/**
 * Builds a full quote for a stay: per-night breakdown, GST split, total.
 * This is what the reservation table renders live as dates change.
 */
export function quoteStay(base: number, checkIn: string, checkOut: string): StayQuote | null {
  if (!checkIn || !checkOut) return null
  const dates = eachDate(checkIn, checkOut)
  if (dates.length === 0) return null
  const nights = dates.map((d) => getNightlyRate(base, d))
  const roomRate = nights.reduce((s, n) => s + n.rate, 0)
  const hostelGst = Math.round(roomRate * HOSTEL_GST)
  const serviceGst = Math.round(roomRate * SERVICE_GST)
  const taxes = hostelGst + serviceGst
  const avgPerNight = Math.round(roomRate / nights.length)
  const cheapestDate = nights.reduce((a, b) => (b.rate < a.rate ? b : a)).date
  return {
    nights,
    roomRate,
    avgPerNight,
    hostelGst,
    serviceGst,
    taxes,
    total: roomRate + taxes,
    cheapestDate,
    isCheapest: cheapestDate === dates[0],
  }
}

/**
 * Flexi Dates: returns the total price for the same length-of-stay shifted to
 * each of the next `days` check-in dates (Goibibo/MMT "Are you flexible?" panel).
 */
export function flexiDates(base: number, checkIn: string, days = 7): { checkIn: string; checkOut: string; total: number; avg: number }[] {
  if (!checkIn) return []
  const n = nightsBetween(checkIn, addDays(checkIn, 1)) || 1
  const start = parseISO(checkIn)
  const out: { checkIn: string; checkOut: string; total: number; avg: number }[] = []
  for (let i = 0; i < days; i++) {
    const ci = addDays(fmtISO(start), i)
    const co = addDays(ci, n)
    const q = quoteStay(base, ci, co)
    if (q) out.push({ checkIn: ci, checkOut: co, total: q.total, avg: q.avgPerNight })
  }
  return out
}

function addDays(iso: string, n: number) {
  const d = parseISO(iso)
  d.setDate(d.getDate() + n)
  return fmtISO(d)
}
function nightsBetween(a: string, b: string) {
  return Math.max(1, Math.round((parseISO(b).getTime() - parseISO(a).getTime()) / 86400000))
}

/* ───────────────────────── Live Price Tracker (MMT reference) ─────────────────────────
   A static site can't scrape MakeMyTrip from the browser (CORS + bot protection),
   so we surface the *reference* MMT price for this hotel and deep-link to the
   live MMT page for real-time verification. The tracker shows the MMT rate and
   whether our price is lower/higher, updating as the guest's dates change. */

export const MMT_HOTEL_URL =
  'https://www.makemytrip.com/hotels/'

// Reference MMT base rate for the Deluxe room (₹1,280 base + ₹180 taxes ≈ ₹1,460).
// Used only to show a comparison chip; the real number lives on MMT.
export const MMT_REFERENCE_BASE = 1280

export function mmtReferenceTotal(checkIn: string, checkOut: string): number | null {
  if (!checkIn || !checkOut) return null
  const n = nightsBetween(checkIn, checkOut)
  if (n < 1) return null
  const room = n * MMT_REFERENCE_BASE
  const taxes = Math.round(room * 0.12)
  return room + taxes
}

/* ───────────────────────── Members / Loyalty (mock) ───────────────────────── */

export type Tier = 'Silver' | 'Gold' | 'Platinum'

export interface Member {
  id: string
  name: string
  email: string
  phone: string
  tier: Tier
  points: number
}

const TIER_DISCOUNT: Record<Tier, number> = { Silver: 0.05, Gold: 0.1, Platinum: 0.15 }
export const tierDiscount = (t: Tier) => TIER_DISCOUNT[t]

const STORE_KEY = 'hgr_members'
const SESSION_KEY = 'hgr_session'

// Member password store. Passwords are hashed with SHA-256 before being saved
// to localStorage so they are never stored in plaintext (defense in depth — in
// production this is replaced by Supabase auth, which salts + bcrypts server-side).
const PW_KEY = 'hgr_passwords'

function readJSON<T>(k: string, fallback: T): T {
  try {
    const v = localStorage.getItem(k)
    return v ? (JSON.parse(v) as T) : fallback
  } catch {
    return fallback
  }
}
function writeJSON(k: string, v: unknown) {
  localStorage.setItem(k, JSON.stringify(v))
}

function tierForPoints(p: number): Tier {
  if (p >= 5000) return 'Platinum'
  if (p >= 1500) return 'Gold'
  return 'Silver'
}

export function getSession(): Member | null {
  return readJSON<Member | null>(SESSION_KEY, null)
}

export async function registerMember(input: { name: string; email: string; phone: string; password: string }): Promise<Member> {
  const members = readJSON<Member[]>(STORE_KEY, [])
  if (members.some((m) => m.email.toLowerCase() === input.email.toLowerCase())) {
    throw new Error('An account with this email already exists.')
  }
  const member: Member = {
    id: 'm_' + Math.random().toString(36).slice(2, 9),
    name: input.name,
    email: input.email,
    phone: input.phone,
    tier: 'Silver',
    points: 0,
  }
  members.push(member)
  writeJSON(STORE_KEY, members)
  const hash = await hashPassword(input.password)
  const pw = readJSON<Record<string, string>>(PW_KEY, {})
  pw[input.email.toLowerCase()] = hash
  writeJSON(PW_KEY, pw)
  writeJSON(SESSION_KEY, member)
  return member
}

export async function loginMember(email: string, password: string): Promise<Member> {
  const members = readJSON<Member[]>(STORE_KEY, [])
  const m = members.find((x) => x.email.toLowerCase() === email.toLowerCase())
  const pw = readJSON<Record<string, string>>(PW_KEY, {})
  const hash = await hashPassword(password)
  if (!m || pw[email.toLowerCase()] !== hash) {
    throw new Error('Invalid email or password.')
  }
  writeJSON(SESSION_KEY, m)
  return m
}

export function logoutMember() {
  localStorage.removeItem(SESSION_KEY)
}

/** Award loyalty points after a paid stay (10 pts per ₹100 spent). */
export function awardPoints(memberId: string, amountINR: number): Member | null {
  const members = readJSON<Member[]>(STORE_KEY, [])
  const m = members.find((x) => x.id === memberId)
  if (!m) return null
  m.points += Math.round((amountINR / 100) * 10)
  m.tier = tierForPoints(m.points)
  writeJSON(STORE_KEY, members)
  const session = getSession()
  if (session && session.id === memberId) {
    session.points = m.points
    session.tier = m.tier
    writeJSON(SESSION_KEY, session)
  }
  return m
}

/* ───────────────────────── Razorpay (config-driven prototype) ─────────────────────────
   SECURE PROTOTYPE: the checkout flow is fully clickable but NO real money is
   charged. `SITE.booking.razorpay.enabled` gates it. When false (default), the
   UI shows a clear "prototype — no real charge" notice and the simulated
   order/verify steps run. When you go live:
     1. Set razorpay.keyId (publishable) + put the SECRET in env RAZORPAY_SECRET
        (server-only — never ship it to the browser).
     2. Replace razorpayCreateOrder/razorpayVerify below with real calls to a
        Netlify Function that uses the secret to create + verify the order.
     3. Flip razorpay.enabled = true and razorpay.live = true after testing. */

export interface RazorpayOrder {
  id: string
  amount: number // in paise
  currency: 'INR'
  receipt: string
}

/** Simulates creating a Razorpay order. Replace with a Netlify Function call. */
export function razorpayCreateOrder(amountINR: number, receipt: string): Promise<RazorpayOrder> {
  const enabled = !!SITE.booking?.razorpay?.enabled
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        id: (enabled ? 'order_' : 'proto_order_') + Math.random().toString(36).slice(2, 12),
        amount: Math.round(amountINR * 100),
        currency: 'INR',
        receipt,
      })
    }, 600)
  })
}

export interface PaymentResult {
  success: boolean
  paymentId: string
  orderId: string
  signature: string
}

/**
 * Simulates the Razorpay checkout + verification.
 * In production: open Razorpay.Checkout, then verify the signature server-side.
 */
export function razorpayVerify(order: RazorpayOrder): Promise<PaymentResult> {
  const enabled = !!SITE.booking?.razorpay?.enabled
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        paymentId: (enabled ? 'pay_' : 'proto_pay_') + Math.random().toString(36).slice(2, 12),
        orderId: order.id,
        signature: 'sig_' + Math.random().toString(36).slice(2, 16),
      })
    }, 1200)
  })
}

/* ───────────────────────── Room management (mock CMS) ─────────────────────────
   Lets an admin add/edit/disable room types from the dashboard. Stored in
   localStorage so changes persist for the demo. In production this becomes a
   Supabase `rooms` table. */

export interface RoomType {
  id: string
  name: string
  price: number // INR per night
  guests: number
  size: string
  desc: string
  features: string[]
  image: string
  active: boolean
  totalUnits: number // inventory per type
}

const ROOMS_KEY = 'hgr_rooms'
// Bump ROOMS_VERSION whenever SEED_ROOMS changes so existing localStorage
// caches are refreshed (prevents stale prices showing after a price update).
const ROOMS_VERSION = 4
const ROOMS_VER_KEY = 'hgr_rooms_ver'
const SEED_ROOMS: RoomType[] = [
  { id: 'deluxe', name: 'Deluxe King Room AC', price: 1600, guests: 2, size: '204 sq.ft', desc: 'A serene retreat with plush bedding, warm ambient lighting and curated art — designed for the traveller who values quiet elegance.', features: ['King Bed', 'Smart TV', 'Mini Bar', 'Free Wi-Fi', 'City View'], image: '/optimized/rooms/deluxe-opt.webp', active: true, totalUnits: 12 },
  { id: 'executive', name: 'Suite Room AC', price: 1800, guests: 3, size: '225 sq.ft', desc: 'Expansive living space with a separate lounge, premium furnishings and a private balcony overlooking the city skyline.', features: ['Living Room', 'Balcony', 'Work Desk', 'Rain Shower', 'Butler Service'], image: '/optimized/rooms/suite-opt.webp', active: true, totalUnits: 6 },
  { id: 'presidential', name: 'Quadruple Room AC', price: 2200, guests: 4, size: '190 sq.ft', desc: 'Our crown jewel — a regal suite with a grand bedroom, dining alcove and bespoke interiors for an unforgettable stay.', features: ['2 Bedrooms', 'Dining Area', 'Jacuzzi', 'Private Terrace', '24x7 Concierge'], image: '/optimized/rooms/quad2-opt.webp', active: true, totalUnits: 2 },
]

export function getRooms(): RoomType[] {
  const ver = readJSON<number>(ROOMS_VER_KEY, 0)
  const stored = readJSON<RoomType[] | null>(ROOMS_KEY, null)
  // If no cache or the seed version changed, reset to the latest seed prices.
  if (!stored || ver !== ROOMS_VERSION) {
    writeJSON(ROOMS_KEY, SEED_ROOMS)
    writeJSON(ROOMS_VER_KEY, ROOMS_VERSION)
    return SEED_ROOMS
  }
  return stored
}

export function saveRooms(rooms: RoomType[]) {
  writeJSON(ROOMS_KEY, rooms)
}

export function upsertRoom(room: RoomType) {
  const rooms = getRooms()
  const i = rooms.findIndex((r) => r.id === room.id)
  if (i >= 0) rooms[i] = room
  else rooms.push(room)
  saveRooms(rooms)
}

export function deleteRoom(id: string) {
  saveRooms(getRooms().filter((r) => r.id !== id))
}

/* ───────────────────────── Bookings ledger (mock) ─────────────────────────
   Prototype bookings are recorded so the admin dashboard can list them. */

export interface BookingRecord {
  id: string
  roomType: string
  roomName: string
  name: string
  email: string
  phone: string
  checkIn: string
  checkOut: string
  guests: number
  amount: number
  paymentId: string
  createdAt: string
}

const BOOKINGS_KEY = 'hgr_bookings'

export function getBookings(): BookingRecord[] {
  return readJSON<BookingRecord[]>(BOOKINGS_KEY, [])
}

export function addBooking(b: BookingRecord) {
  const all = getBookings()
  all.unshift(b)
  writeJSON(BOOKINGS_KEY, all)
}

/* ───────────────────────── Price integrity (anti-tamper) ─────────────────────────
   The browser computes a live quote for the UI, but a visitor can tamper with
   any client-side value (DevTools, a modified bundle, request interception).
   `verifyPrice` asks the SERVER (netlify/functions/verify-price.ts) to
   recompute the authoritative total from the canonical room prices. The
   checkout flow and booking ledger MUST use the server-verified total, never
   the raw client total, so a hacker cannot book at a fake price. */

export interface PriceVerification {
  ok: boolean // true only if the server total matches the client total
  serverTotal: number // authoritative total from the server
  clientTotal: number // what the browser computed
  signature: string // server HMAC signature (integrity of the response)
  degraded?: boolean // true when no server is available (static host) — we trust the client engine
  error?: string
}

/**
 * Verify a quote against the server's authoritative price.
 *
 * On a host that runs the Netlify function (SITE.booking.serverVerify = true),
 * we REQUIRE the server total to match — a hacker editing the client price is
 * blocked. On a pure static host (e.g. Surge) where no server function exists,
 * we degrade gracefully: the price still comes from the legitimate pricing
 * engine in this file, so we trust it rather than refusing every booking.
 * (Static hosts can't stop a determined local tamperer — that needs a server,
 * which is why Netlify is the recommended production host.)
 */
export async function verifyPrice(input: {
  roomType: string
  checkIn: string
  checkOut: string
  rooms: number
  promo?: string
  memberTier?: string
  clientTotal: number
}): Promise<PriceVerification> {
  const clientTotal = Math.round(input.clientTotal)

  // Static host (no server function): trust the client pricing engine rather
  // than blocking every legitimate booking. (Real anti-tamper requires a
  // server — use Netlify for that. See SITE.booking.serverVerify.)
  if (!SITE.booking.serverVerify) {
    return { ok: true, serverTotal: clientTotal, clientTotal, signature: '', degraded: true }
  }

  try {
    const res = await fetch('/.netlify/functions/verify-price', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        roomType: input.roomType,
        checkIn: input.checkIn,
        checkOut: input.checkOut,
        rooms: input.rooms,
        promo: input.promo || '',
        memberTier: input.memberTier || '',
      }),
    })
    if (!res.ok) {
      return { ok: false, serverTotal: clientTotal, clientTotal, signature: '', error: 'verify-unavailable' }
    }
    const data = await res.json()
    if (typeof data.total !== 'number' || !data.signature) {
      return { ok: false, serverTotal: clientTotal, clientTotal, signature: '', error: 'bad-response' }
    }
    const serverTotal = Math.round(data.total)
    return {
      ok: serverTotal === clientTotal,
      serverTotal,
      clientTotal,
      signature: data.signature,
    }
  } catch {
    // Network/function failure → do NOT trust the client total.
    return { ok: false, serverTotal: clientTotal, clientTotal, signature: '', error: 'network' }
  }
}

/* ───────────────────────── Admin auth (mock) ─────────────────────────
   Owner credential is configured in src/site.config.ts (SITE.admin) so the
   site owner sets their own email + password before launch. In production
   this is replaced by a Supabase admin role. The password is stored ONLY as a
   SHA-256 hash so the plaintext is never shipped in the JS bundle. */

import { SITE } from '../site.config'

const ADMIN_KEY = 'hgr_admin'

// Constant-time string compare to avoid timing attacks on the hash.
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let r = 0
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return r === 0
}

export async function adminLogin(email: string, password: string): Promise<boolean> {
  const emailOk = email.trim().toLowerCase() === SITE.admin.email.trim().toLowerCase()
  const hash = await hashPassword(password)
  const pwOk = safeEqual(hash, (SITE.admin as any).passwordHash || '')
  const ok = emailOk && pwOk
  if (ok) writeJSON(ADMIN_KEY, { email, loginAt: new Date().toISOString() })
  return ok
}

// Async SHA-256 (SubtleCrypto). Used by adminLogin above.
async function hashPassword(password: string): Promise<string> {
  try {
    const data = new TextEncoder().encode(password)
    const buf = await crypto.subtle.digest('SHA-256', data)
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('')
  } catch {
    return ''
  }
}

export function isAdmin(): boolean {
  return readJSON<boolean>(ADMIN_KEY, false) === true || !!readJSON<object | null>(ADMIN_KEY, null)
}

export function adminLogout() {
  localStorage.removeItem(ADMIN_KEY)
}
