import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { razorpayCreateOrder, razorpayVerify, awardPoints, Member } from '../lib/booking'
import { SITE } from '../site.config'

/* ---------- Checkout modal: "Review your booking" + Razorpay-style payment ---------- */
export default function Checkout({
  open,
  onClose,
  amount,
  member,
  onPaid,
  summary,
}: {
  open: boolean
  onClose: () => void
  amount: number // INR
  member: Member | null
  onPaid: (info: { paymentId: string; amount: number }) => void
  summary?: {
    room: string
    checkIn: string
    checkOut: string
    guests: string
    nights: number
    roomRate: number
    hostelGst: number
    serviceGst: number
  }
}) {
  const [stage, setStage] = useState<'review' | 'processing' | 'done'>('review')
  const [method, setMethod] = useState<'upi' | 'card' | 'netbanking'>('upi')
  const [title, setTitle] = useState('Mr')
  const [first, setFirst] = useState(member?.name?.split(' ')[0] ?? '')
  const [last, setLast] = useState(member?.name?.split(' ').slice(1).join(' ') ?? '')
  const [email, setEmail] = useState(member?.email ?? '')
  const [mobile, setMobile] = useState(member?.phone ?? '')
  const [gst, setGst] = useState('')
  const [upi, setUpi] = useState('')
  const [card, setCard] = useState('')
  const [exp, setExp] = useState('')
  const [cvv, setCvv] = useState('')
  const [result, setResult] = useState<{ paymentId: string } | null>(null)
  const [err, setErr] = useState('')

  // Reset to the review stage every time the modal opens (so a previous
  // completed payment doesn't linger when reopening).
  useEffect(() => {
    if (open) {
      setStage('review')
      setResult(null)
      setErr('')
      setUpi('')
      setCard('')
      setExp('')
      setCvv('')
    }
  }, [open])

  const guestValid = first.trim() && last.trim() && /\S+@\S+\.\S+/.test(email) && /^\d{10}$/.test(mobile.replace(/\D/g, ''))

  const pay = async () => {
    if (!guestValid) { setErr('Please enter guest name, valid email and 10-digit mobile.'); return }
    setErr('')
    setStage('processing')
    const order = await razorpayCreateOrder(amount, 'hgr_' + Date.now())
    const r = await razorpayVerify(order)
    if (member) awardPoints(member.id, amount)
    setResult({ paymentId: r.paymentId })
    setStage('done')
    onPaid({ paymentId: r.paymentId, amount })
  }

  const reset = () => {
    setStage('review')
    setResult(null)
    setUpi('')
    setCard('')
    setExp('')
    setCvv('')
    setErr('')
  }

  const taxes = (summary?.hostelGst ?? 0) + (summary?.serviceGst ?? 0)

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="portal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => stage !== 'processing' && onClose()}
        >
          <motion.div
            className="portal-modal portal-checkout"
            role="dialog"
            aria-modal="true"
            aria-label="Review your booking"
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <button className="portal-x" onClick={() => stage !== 'processing' && onClose()} aria-label="Close">×</button>

            {stage === 'done' ? (
              <div className="portal-done">
                <div className="portal-check">✓</div>
                <h3 className="portal-title">Booking Confirmed</h3>
                <p className="portal-sub">
                  ₹{amount.toLocaleString('en-IN')} paid · {member ? 'points earned' : 'thank you!'}
                </p>
                <div className="portal-receipt">Payment ID: {result?.paymentId}</div>
                <button className="portal-btn" onClick={() => { reset(); onClose() }}>Done</button>
              </div>
            ) : (
              <>
                <div className="portal-pay-head">
                  <span className="portal-secure">🔒 Review your booking</span>
                  <span className="portal-amt">₹{amount.toLocaleString('en-IN')}</span>
                </div>

                {/* ── Guest details (Goibibo style) ── */}
                <div className="co-section">
                  <div className="co-section-title">GUEST DETAILS</div>
                  <div className="co-row">
                    <select className="co-title" value={title} onChange={(e) => setTitle(e.target.value)}>
                      <option>Mr</option><option>Ms</option><option>Mrs</option><option>Dr</option>
                    </select>
                    <label className="co-field">
                      <span>First name</span>
                      <input value={first} onChange={(e) => setFirst(e.target.value)} placeholder="First name" />
                    </label>
                    <label className="co-field">
                      <span>Last name</span>
                      <input value={last} onChange={(e) => setLast(e.target.value)} placeholder="Last name" />
                    </label>
                  </div>
                  <label className="co-field">
                    <span>Email address <em>(voucher sent here)</em></span>
                    <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" />
                  </label>
                  <label className="co-field">
                    <span>Mobile number</span>
                    <input value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="10-digit mobile" inputMode="numeric" />
                  </label>
                  <label className="co-field co-gst">
                    <span>GST details <em>(optional)</em></span>
                    <input value={gst} onChange={(e) => setGst(e.target.value)} placeholder="GSTIN for tax invoice" />
                  </label>
                </div>

                {/* ── Price summary ── */}
                {summary && (
                  <div className="co-summary">
                    <div className="co-section-title">PRICE SUMMARY</div>
                    <div className="co-line"><span>{summary.room}</span><span>{summary.nights} night{summary.nights > 1 ? 's' : ''}</span></div>
                    <div className="co-line"><span>Room rate</span><span>₹{summary.roomRate.toLocaleString('en-IN')}</span></div>
                    <div className="co-line"><span>Hostel GST (5%)</span><span>₹{summary.hostelGst.toLocaleString('en-IN')}</span></div>
                    <div className="co-line"><span>Services GST (7.625%)</span><span>₹{summary.serviceGst.toLocaleString('en-IN')}</span></div>
                    <div className="co-line total"><span>Total Payable</span><span>₹{amount.toLocaleString('en-IN')}</span></div>
                  </div>
                )}

                {/* ── Payment method ── */}
                <div className="co-section">
                  <div className="co-section-title">PAYMENT METHOD</div>
                  <div className="portal-methods">
                    {(['upi', 'card', 'netbanking'] as const).map((m) => (
                      <button key={m} className={method === m ? 'on' : ''} onClick={() => setMethod(m)}>
                        {m === 'upi' ? 'UPI' : m === 'card' ? 'Card' : 'Net Banking'}
                      </button>
                    ))}
                  </div>

                  {method === 'upi' && (
                    <label className="co-field">
                      <span>UPI ID</span>
                      <input value={upi} onChange={(e) => setUpi(e.target.value)} placeholder="name@bank" />
                    </label>
                  )}
                  {method === 'card' && (
                    <>
                      <label className="co-field">
                        <span>Card number</span>
                        <input value={card} onChange={(e) => setCard(e.target.value)} placeholder="1234 5678 9012 3456" />
                      </label>
                      <div className="co-row">
                        <label className="co-field">
                          <span>Expiry</span>
                          <input value={exp} onChange={(e) => setExp(e.target.value)} placeholder="MM/YY" />
                        </label>
                        <label className="co-field">
                          <span>CVV</span>
                          <input value={cvv} onChange={(e) => setCvv(e.target.value)} placeholder="•••" />
                        </label>
                      </div>
                    </>
                  )}
                  {method === 'netbanking' && (
                    <label className="co-field">
                      <span>Select bank</span>
                      <select className="portal-select" defaultValue="">
                        <option value="" disabled>Choose your bank</option>
                        <option>SBI</option><option>HDFC</option><option>ICICI</option>
                        <option>Axis</option><option>PNB</option><option>Other</option>
                      </select>
                    </label>
                  )}
                </div>

                {err && <div className="co-err">{err}</div>}

                <button className="portal-btn portal-pay" disabled={stage === 'processing'} onClick={pay}>
                  {stage === 'processing' ? 'Processing payment…' : `Pay ₹${amount.toLocaleString('en-IN')}`}
                </button>
                <p className="portal-note">
                  {SITE.booking?.razorpay?.enabled
                    ? 'Secure payment processed by Razorpay.'
                    : 'Prototype — no real money is charged. Connect Razorpay keys to go live.'}
                </p>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  )
}
