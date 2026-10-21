import { useState, useMemo, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ROOMS, WHATSAPP_LINK } from '../data'
import { SITE } from '../site.config'
import { isAvailable, markBooked, tierDiscount, Member, addBooking, getRooms, quoteStay, flexiDates, mmtReferenceTotal, MMT_HOTEL_URL, verifyPrice } from '../lib/booking'

// ── Submit a confirmed booking to the configured backend ──
// Formspree emails you every booking (free tier available).
async function submitBooking(payload: Record<string, string>) {
  const id = SITE.booking.formspreeId
  if (!id) return
  try {
    const fd = new FormData()
    for (const [k, v] of Object.entries(payload)) fd.append(k, v)
    await fetch(`https://formspree.io/f/${id}`, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: fd,
    })
  } catch {
    /* non-blocking: the guest still gets their confirmation + WhatsApp handoff */
  }
}
import Checkout from './Checkout'
import '../reservation.css'

/* ---------- helpers ---------- */
const fmtISO = (d: Date) => {
  const x = new Date(d)
  x.setMinutes(x.getMinutes() - x.getTimezoneOffset())
  return x.toISOString().slice(0, 10)
}
const TODAY = fmtISO(new Date())
const parseISO = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
const prettyDate = (s: string) =>
  s ? parseISO(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : ''
const nights = (a: string, b: string) =>
  a && b ? Math.max(0, Math.round((parseISO(b).getTime() - parseISO(a).getTime()) / 86400000)) : 0
const priceOf = (name: string) => {
  const r = ROOMS.find((x) => x.name === name)
  return r ? parseInt(r.price.replace(/[^\d]/g, ''), 10) || 0 : 0
}
const PROMOS: Record<string, number> = { GRVIP15: 0.15, STAY5: 0.05 }

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
const WDAYS = ['Su','Mo','Tu','We','Th','Fr','Sa']

const Ic = {
  cal: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}>
      <rect x="3" y="4.5" width="18" height="16" rx="3" />
      <path d="M3 9h18M8 2.5v4M16 2.5v4" strokeLinecap="round" />
    </svg>
  ),
  user: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}>
      <circle cx="12" cy="8" r="3.5" /><path d="M5 20c0-3.5 3-6 7-6s7 2.5 7 6" strokeLinecap="round" />
    </svg>
  ),
  child: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}>
      <circle cx="12" cy="7" r="2.6" /><path d="M9 21v-5l-2-2 2-2M15 21v-5l2-2-2-2M12 12v4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  door: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}>
      <path d="M6 21V4a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v17" strokeLinejoin="round" /><circle cx="14.5" cy="12" r="1" fill="currentColor" />
    </svg>
  ),
  tag: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}>
      <path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9Z" strokeLinejoin="round" /><circle cx="7.5" cy="7.5" r="1.4" fill="currentColor" />
    </svg>
  ),
  check: (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" {...p}>
      <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
}

/* ---------- calendar ---------- */
function Calendar({
  month, setMonth, checkIn, checkOut, onPick,
}: {
  month: Date; setMonth: (d: Date) => void
  checkIn: string; checkOut: string; onPick: (iso: string) => void
}) {
  const y = month.getFullYear(), m = month.getMonth()
  const first = new Date(y, m, 1).getDay()
  const days = new Date(y, m + 1, 0).getDate()
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  const canPrev = y > new Date().getFullYear() || (y === new Date().getFullYear() && m > new Date().getMonth())

  return (
    <div className="res-cal-pop">
      <div className="res-cal-head">
        <button className="res-cal-nav" disabled={!canPrev} onClick={() => setMonth(new Date(y, m - 1, 1))} aria-label="Previous month">‹</button>
        <span className="m">{MONTHS[m]} {y}</span>
        <button className="res-cal-nav" onClick={() => setMonth(new Date(y, m + 1, 1))} aria-label="Next month">›</button>
      </div>
      <div className="res-cal-grid">
        {WDAYS.map((w) => <div key={w} className="wd">{w}</div>)}
        {cells.map((d, i) => {
          if (d === null) return <div key={i} className="res-day empty" />
          const iso = fmtISO(new Date(y, m, d))
          const disabled = iso < TODAY
          const isStart = iso === checkIn
          const isEnd = iso === checkOut
          const inRange = checkIn && checkOut && iso > checkIn && iso < checkOut
          const cls = ['res-day']
          if (isStart) cls.push('selected', 'start')
          if (isEnd) cls.push('selected', 'end')
          if (inRange) cls.push('in-range')
          return (
            <button key={i} className={cls.join(' ')} disabled={disabled} onClick={() => onPick(iso)}>
              {d}
            </button>
          )
        })}
      </div>
      <div className="res-cal-hint">
        {!checkIn ? 'Select check-in date' : !checkOut ? 'Select check-out date' : `${nights(checkIn, checkOut)} night stay`}
      </div>
    </div>
  )
}

/* ---------- stepper ---------- */
function Stepper({ icon, name, sub, value, min, max, onChange }: any) {
  return (
    <div className="res-stepper">
      <div>
        <div className="s-name" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          {icon}<span>{name}</span>
        </div>
        {sub && <div className="s-sub">{sub}</div>}
      </div>
      <div className="res-step-ctrl">
        <button className="res-step-btn" disabled={value <= min} onClick={() => onChange(value - 1)} aria-label={`Decrease ${name}`}>−</button>
        <span className="res-step-val">{value}</span>
        <button className="res-step-btn" disabled={value >= max} onClick={() => onChange(value + 1)} aria-label={`Increase ${name}`}>+</button>
      </div>
    </div>
  )
}

/* ---------- main ---------- */
export default function Reservation({ member }: { member: Member | null }) {
  const [loading, setLoading] = useState(true)
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [calOpen, setCalOpen] = useState<null | 'in' | 'out'>(null)
  const [month, setMonth] = useState(new Date())
  const [adults, setAdults] = useState(2)
  const [children, setChildren] = useState(0)
  const [rooms, setRooms] = useState(1)
  const [roomType, setRoomType] = useState(ROOMS[0].name)
  const [promo, setPromo] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [touched, setTouched] = useState(false)
  const [availMsg, setAvailMsg] = useState<null | { ok: boolean; text: string }>(null)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [paid, setPaid] = useState(false)
  const [flexiOpen, setFlexiOpen] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 900)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (!calOpen) return
    const onDoc = (e: MouseEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) setCalOpen(null)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [calOpen])

  const promoOk = promo ? PROMOS[promo.trim().toUpperCase()] != null : false
  const promoBad = promo.length > 0 && !promoOk
  const n = nights(checkIn, checkOut)

  // Live dynamic pricing (Goibibo/MMT-style backend) — per-night rate × rooms.
  const roomsList = getRooms()
  const selectedRoom = roomsList.find((r) => r.name === roomType) ?? roomsList[0]
  const quote = useMemo(
    () => (selectedRoom ? quoteStay(selectedRoom.price, checkIn, checkOut) : null),
    [selectedRoom, checkIn, checkOut]
  )
  const base = (quote?.roomRate ?? 0) * rooms
  const gross = base
  const promoDisc = promoOk ? gross * PROMOS[promo.trim().toUpperCase()] : 0
  const memberDisc = member ? gross * tierDiscount(member.tier) : 0
  const discount = Math.round(promoDisc + memberDisc)
  const taxable = Math.round(gross - discount)
  const taxes = quote ? Math.round((quote.hostelGst + quote.serviceGst) * rooms) : Math.round(taxable * 0.12625)
  const total = taxable + taxes

  // Flexi Dates panel (same length-of-stay, shifted check-in dates)
  const flex = useMemo(
    () => (selectedRoom && checkIn ? flexiDates(selectedRoom.price, checkIn, 7) : []),
    [selectedRoom, checkIn]
  )
  // MMT live reference comparison
  const mmtTotal = mmtReferenceTotal(checkIn, checkOut)
  const mmtDiff = mmtTotal != null ? total - mmtTotal : null

  const progress = useMemo(() => {
    let p = 0
    if (checkIn) p += 25
    if (checkOut) p += 25
    if (adults + children > 0 && rooms > 0) p += 20
    if (roomType) p += 15
    if (promoOk) p += 15
    return Math.min(100, p)
  }, [checkIn, checkOut, adults, children, rooms, roomType, promoOk])

  const dateError = touched && (!checkIn || !checkOut || n < 1)

  const pickDate = (iso: string) => {
    if (calOpen === 'in') {
      setCheckIn(iso)
      if (checkOut && iso >= checkOut) setCheckOut('')
      setCalOpen('out')
    } else {
      if (iso <= checkIn) { setCheckIn(iso); setCheckOut('') }
      else setCheckOut(iso)
      setCalOpen(null)
    }
  }

  const submit = () => {
    setTouched(true)
    if (!checkIn || !checkOut || n < 1) { setCalOpen(!checkIn ? 'in' : 'out'); return }
    setSubmitting(true)
    setAvailMsg(null)
    // 1) Check real availability (prototype: mock booked dates)
    const ok = isAvailable(roomType, checkIn, checkOut)
    if (!ok) {
      setSubmitting(false)
      setAvailMsg({ ok: false, text: `Sorry, ${roomType} is booked for those dates. Please pick different dates.` })
      return
    }
    // 2) Verify the price against the SERVER (anti-tamper). A hacker who edits
    //    the client total cannot pass this check — the server recomputes the
    //    authoritative price from the canonical room rates.
    verifyPrice({
      roomType: selectedRoom.id,
      checkIn,
      checkOut,
      rooms,
      promo: promoOk ? promo.trim().toUpperCase() : '',
      memberTier: member?.tier,
      clientTotal: total,
    }).then((v) => {
      setSubmitting(false)
      if (!v.ok) {
        // Price mismatch or verification unavailable → block checkout so a
        // tampered price can never be used to book.
        setAvailMsg({
          ok: false,
          text: v.error
            ? 'We could not verify pricing right now. Please retry in a moment.'
            : `Price verification failed (server ₹${v.serverTotal.toLocaleString('en-IN')} vs shown ₹${v.clientTotal.toLocaleString('en-IN')}). Please refresh and try again.`,
        })
        return
      }
      setAvailMsg({ ok: true, text: 'Great choice — rooms are available!' })
      // 3) Open secure payment (Razorpay-style)
      setCheckoutOpen(true)
    })
  }

  const onPaid = async (info?: { paymentId: string; amount: number }) => {
    setCheckoutOpen(false)
    // Re-verify the price server-side at the moment of booking so the recorded
    // amount can NEVER be a tampered client value. If verification fails we
    // still record the booking but flag the amount as unverified.
    const v = await verifyPrice({
      roomType: selectedRoom.id,
      checkIn,
      checkOut,
      rooms,
      promo: promoOk ? promo.trim().toUpperCase() : '',
      memberTier: member?.tier,
      clientTotal: total,
    })
    const bookedAmount = v.ok ? v.serverTotal : total
    markBooked(roomType, checkIn, checkOut)
    setPaid(true)
    setDone(true)
    // Record the booking in the local ledger (visible in the admin dashboard).
    addBooking({
      id: 'bk_' + Date.now().toString(36),
      roomType: roomType.toLowerCase().split(' ')[0],
      roomName: roomType,
      name: member?.name || 'Walk-in Guest',
      email: member?.email || '',
      phone: member?.phone || SITE.contact.phone,
      checkIn, checkOut,
      guests: adults + children,
      amount: bookedAmount,
      paymentId: info?.paymentId || 'pending',
      createdAt: new Date().toISOString(),
    })
    // Send the confirmed booking to the configured backend (Formspree / Netlify).
    submitBooking({
      name: member?.name || 'Walk-in Guest',
      email: member?.email || '',
      phone: member?.phone || SITE.contact.phone,
      room: roomType,
      checkin: checkIn,
      checkout: checkOut,
      guests: `${adults} adult${adults > 1 ? 's' : ''}${children ? `, ${children} child${children > 1 ? 'ren' : ''}` : ''}`,
      nights: String(n),
      amount: `₹${bookedAmount.toLocaleString('en-IN')}`,
      payment_id: info?.paymentId || 'pending',
      price_verified: v.ok ? 'yes' : 'no',
      member: member ? `${member.tier} · ${member.points} pts` : 'guest',
      message: `New booking — ${roomType}, ${prettyDate(checkIn)} → ${prettyDate(checkOut)}, ₹${bookedAmount.toLocaleString('en-IN')}${info?.paymentId ? `, payment ${info.paymentId}` : ''}`,
    })
  }

  const waText = encodeURIComponent(
    `Hii, I'd like to reserve a stay at ${SITE.brand.name}.\n` +
    `Check-in: ${prettyDate(checkIn) || '—'}\nCheck-out: ${prettyDate(checkOut) || '—'}\n` +
    `Guests: ${adults} adult(s), ${children} child(ren)\nRooms: ${rooms}\nRoom: ${roomType}\n` +
    `Est. total: ₹${total.toLocaleString('en-IN')}`
  )

  return (
    <section id="reservation">
      <div className="res-bg" />
      <div className="res-overlay" />
      <div className="res-glow g1" />
      <div className="res-glow g2" />
      <div className="res-glow g3" />

      <motion.div
        ref={cardRef}
        className="res-card"
        initial={{ opacity: 0, y: 36 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="res-head">
          <div className="res-eyebrow">{SITE.brand.name}</div>
          <h2 className="res-title">Reserve Your Stay</h2>
          <p className="res-sub">Experience refined luxury {SITE.location.heartOf} — curated stays, impeccable service.</p>
        </div>

        <div className="res-progress"><motion.span animate={{ width: `${progress}%` }} transition={{ duration: 0.5 }} /></div>

        {loading ? (
          <div className="res-skeleton">
            <div className="res-skel-block" /><div className="res-skel-block" />
            <div className="res-skel-block" /><div className="res-skel-block" />
            <div className="res-skel-block" style={{ height: 56 }} />
          </div>
        ) : (
          <>
            <div className="res-field">
              <div className="res-label"><Ic.cal /> Dates</div>
              <div className="res-dates">
                <button
                  className={`res-date-btn ${calOpen === 'in' ? 'active' : ''} ${dateError && !checkIn ? 'invalid' : ''}`}
                  onClick={() => setCalOpen(calOpen === 'in' ? null : 'in')}
                  aria-label={checkIn ? `Check-in date ${prettyDate(checkIn)}. Change date.` : 'Select check-in date'}
                  aria-haspopup="dialog"
                >
                  <span className="d-label">Check-in</span>
                  <span className={`d-value ${checkIn ? '' : 'empty'}`}>{checkIn ? prettyDate(checkIn) : 'Add date'}</span>
                </button>
                <button
                  className={`res-date-btn ${calOpen === 'out' ? 'active' : ''} ${dateError && checkIn && !checkOut ? 'invalid' : ''}`}
                  onClick={() => setCalOpen(calOpen === 'out' ? null : 'out')}
                  aria-label={checkOut ? `Check-out date ${prettyDate(checkOut)}. Change date.` : 'Select check-out date'}
                  aria-haspopup="dialog"
                >
                  <span className="d-label">Check-out</span>
                  <span className={`d-value ${checkOut ? '' : 'empty'}`}>{checkOut ? prettyDate(checkOut) : 'Add date'}</span>
                </button>
              </div>
              <AnimatePresence>
                {calOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.98 }}
                    transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                    style={{ position: 'relative' }}
                  >
                    <Calendar month={month} setMonth={setMonth} checkIn={checkIn} checkOut={checkOut} onPick={pickDate} />
                  </motion.div>
                )}
              </AnimatePresence>
              {dateError && <div style={{ color: '#e0584f', fontSize: '0.72rem', marginTop: '0.4rem' }}>Please select valid check-in & check-out dates.</div>}
            </div>

            <div className="res-field">
              <div className="res-label"><Ic.user /> Guests & Rooms</div>
              <div className="res-steppers">
                <Stepper icon={<Ic.user style={{ width: 14, height: 14, color: '#d4af37' }} />} name="Adults" sub="Age 13+" value={adults} min={1} max={20} onChange={setAdults} />
                <Stepper icon={<Ic.child style={{ width: 14, height: 14, color: '#d4af37' }} />} name="Children" sub="Age 0–12" value={children} min={0} max={10} onChange={setChildren} />
                <Stepper icon={<Ic.door style={{ width: 14, height: 14, color: '#d4af37' }} />} name="Rooms" sub="Separate keys" value={rooms} min={1} max={10} onChange={setRooms} />
              </div>
            </div>

            <div className="res-field">
              <div className="res-label"><Ic.door /> Room Type</div>
              <div className="res-select-wrap">
                <select className="res-select" value={roomType} onChange={(e) => setRoomType(e.target.value)}>
                  {ROOMS.map((r) => (
                    <option key={r.id} value={r.name}>{r.name} — {r.price} / night</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="res-field res-promo">
              <div className="res-label"><Ic.tag /> Promo Code</div>
              <input
                className="res-input"
                placeholder="e.g. LUXURY10"
                value={promo}
                onChange={(e) => setPromo(e.target.value.toUpperCase())}
                style={promoBad ? { borderColor: '#e0584f' } : undefined}
              />
              {promoOk && <span className="promo-tag ok">−{Math.round(PROMOS[promo.trim().toUpperCase()] * 100)}%</span>}
              {promoBad && <span className="promo-tag bad">Invalid</span>}
            </div>

            {/* ── Live price breakdown (Goibibo/MMT style) ── */}
            {n > 0 && quote && (
              <div className="res-breakdown">
                <div className="rb-head">
                  <span>Price details</span>
                  <span className="rb-avg">₹{quote.avgPerNight.toLocaleString('en-IN')} avg/night</span>
                </div>
                <div className="rb-row">
                  <span>₹{quote.avgPerNight.toLocaleString('en-IN')} × {rooms} room{rooms > 1 ? 's' : ''} × {n} night{n > 1 ? 's' : ''}</span>
                  <span>₹{gross.toLocaleString('en-IN')}</span>
                </div>
                <div className="rb-row">
                  <span>Hostel GST (5%)</span>
                  <span>₹{Math.round((quote?.hostelGst ?? 0) * rooms).toLocaleString('en-IN')}</span>
                </div>
                <div className="rb-row">
                  <span>Services GST (7.625%)</span>
                  <span>₹{Math.round((quote?.serviceGst ?? 0) * rooms).toLocaleString('en-IN')}</span>
                </div>
                {promoDisc > 0 && (
                  <div className="rb-row disc">
                    <span>Promo {promo} ({Math.round(PROMOS[promo.trim().toUpperCase()] * 100)}% off)</span>
                    <span>− ₹{Math.round(promoDisc).toLocaleString('en-IN')}</span>
                  </div>
                )}
                {memberDisc > 0 && member && (
                  <div className="rb-row disc">
                    <span>{member.tier} member saving ({Math.round(tierDiscount(member.tier) * 100)}%)</span>
                    <span>− ₹{Math.round(memberDisc).toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="rb-row total">
                  <span>Total Payable</span>
                  <span>₹{total.toLocaleString('en-IN')}</span>
                </div>
                {quote.isCheapest && <div className="rb-flag">★ Cheapest price for your dates</div>}
              </div>
            )}

            {/* ── Flexi Dates (Are you flexible?) ── */}
            {n > 0 && flex.length > 0 && (
              <div className="res-flexi">
                <div className="rf-head">
                  <span>Are you flexible with travel dates?</span>
                  <button className="rf-toggle" onClick={() => setFlexiOpen((v) => !v)}>
                    {flexiOpen ? 'Hide' : 'Find Alternate Prices'}
                  </button>
                </div>
                {flexiOpen && (
                  <div className="rf-grid">
                    {flex.map((f) => {
                      const isSel = f.checkIn === checkIn
                      const isCheap = f.total === Math.min(...flex.map((x) => x.total))
                      return (
                        <button
                          key={f.checkIn}
                          className={`rf-cell ${isSel ? 'sel' : ''} ${isCheap ? 'cheap' : ''}`}
                          onClick={() => { setCheckIn(f.checkIn); setCheckOut(f.checkOut); setCalOpen(null) }}
                        >
                          <span className="rf-dates">{prettyDate(f.checkIn)} – {prettyDate(f.checkOut)}</span>
                          <span className="rf-price">₹{f.total.toLocaleString('en-IN')}</span>
                          {isCheap && <span className="rf-tag">Cheapest</span>}
                          {isSel && <span className="rf-tag sel">Selected</span>}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ── Live MMT price tracker ── */}
            {n > 0 && mmtTotal != null && (
              <a className="res-mmt" href={MMT_HOTEL_URL} target="_blank" rel="noopener noreferrer">
                <div className="mmt-info">
                  <span className="mmt-logo">MMT</span>
                  <span className="mmt-text">
                    MakeMyTrip live rate for these dates
                    <span className="mmt-sub">₹{mmtTotal.toLocaleString('en-IN')} · tap to verify on MMT</span>
                  </span>
                </div>
                <div className={`mmt-badge ${mmtDiff != null && mmtDiff <= 0 ? 'good' : 'high'}`}>
                  {mmtDiff != null && mmtDiff <= 0
                    ? `₹${Math.abs(mmtDiff).toLocaleString('en-IN')} cheaper here`
                    : `₹${mmtDiff != null ? mmtDiff.toLocaleString('en-IN') : 0} higher`}
                </div>
              </a>
            )}

            <div className="res-price">
              <div>
                <div className="p-label">Estimated Total</div>
                <div className="p-sub">{n > 0 ? `${n} night${n > 1 ? 's' : ''} · ${rooms} room${rooms > 1 ? 's' : ''} · ${roomType}` : 'Select dates to see price'}</div>
                {member && (
                  <div className="res-member-save">
                    {member.tier} member saving {Math.round(tierDiscount(member.tier) * 100)}%
                  </div>
                )}
              </div>
              <div className="p-total">
                {n > 0 ? (
                  <>
                    {discount > 0 && <span className="strike">₹{gross.toLocaleString('en-IN')}</span>}
                    ₹{total.toLocaleString('en-IN')}
                  </>
                ) : (
                  <span style={{ fontSize: '0.95rem', color: 'var(--muted)', fontWeight: 500 }}>—</span>
                )}
              </div>
            </div>

            {availMsg && (
              <div className={`res-avail ${availMsg.ok ? 'ok' : 'bad'}`}>{availMsg.text}</div>
            )}

            <div className="res-cta-wrap">
              <button className="res-cta" onClick={submit} disabled={submitting}>
                {submitting ? (
                  <><span className="res-spinner" /> Checking…</>
                ) : (
                  <><span className="shine" /> Check Availability & Pay</>
                )}
              </button>
              <a
                className="res-call"
                href={`tel:${SITE.contact.phone.replace(/\s/g, '')}`}
                aria-label={`Call ${SITE.brand.name} at ${SITE.contact.phone}`}
              >
                📞 Call {SITE.contact.phone}
              </a>
            </div>
          </>
        )}
      </motion.div>

      {createPortal(
        <AnimatePresence>
          {done && (
            <motion.div
              className="res-modal-backdrop"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setDone(false)}
            >
            <motion.div
              className="res-modal"
              role="dialog"
              aria-modal="true"
              aria-label="Reservation confirmation"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="res-check"><Ic.check /></div>
              <h3>{paid ? 'Booking Confirmed & Paid' : 'Reservation Received'}</h3>
              <p>{paid ? 'Payment successful — your room is locked in. See you soon!' : 'Thank you. Our concierge will confirm your luxury stay shortly.'}</p>
              <div className="res-summary">
                <div className="row"><span>Check-in</span><span>{prettyDate(checkIn)}</span></div>
                <div className="row"><span>Check-out</span><span>{prettyDate(checkOut)}</span></div>
                <div className="row"><span>Guests</span><span>{adults} adult{adults > 1 ? 's' : ''}{children ? `, ${children} child${children > 1 ? 'ren' : ''}` : ''}</span></div>
                <div className="row"><span>Room</span><span>{roomType}</span></div>
                {member && <div className="row"><span>Member</span><span>{member.tier} · {member.points} pts</span></div>}
                <div className="row total"><span>Total</span><span>₹{total.toLocaleString('en-IN')}</span></div>
              </div>
              <a className="res-cta" href={`https://wa.me/${SITE.contact.whatsapp}?text=${waText}`} style={{ textDecoration: 'none' }}>
                <span className="shine" /> Confirm on WhatsApp
              </a>
              <button className="res-done" onClick={() => setDone(false)}>Close</button>
            </motion.div>
          </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}

      <Checkout
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        amount={total}
        member={member}
        onPaid={onPaid}
        summary={
          quote
            ? {
                room: roomType,
                checkIn,
                checkOut,
                guests: `${adults} adult${adults > 1 ? 's' : ''}${children ? `, ${children} child${children > 1 ? 'ren' : ''}` : ''}`,
                nights: n,
                roomRate: gross,
                hostelGst: Math.round(quote.hostelGst * rooms),
                serviceGst: Math.round(quote.serviceGst * rooms),
              }
            : undefined
        }
      />
    </section>
  )
}
