import { useState } from 'react'
import { CONTACT, WHATSAPP_LINK, GOOGLE_REVIEWS_URL } from '../data'
import { SITE } from '../site.config'
import { scrollToId } from '../hooks/useLenis'

const QUICK = [
  { label: 'Home', id: 'home' },
  { label: 'About', id: 'about' },
  { label: 'Rooms', id: 'rooms' },
  { label: 'Banquet', id: 'banquet' },
  { label: 'Places', id: 'places' },
  { label: 'Gallery', id: 'gallery' },
  { label: 'Contact', id: 'contact' },
]

const SOCIALS = [
  { key: 'facebook', label: 'Facebook', path: 'M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H7v3h3v7h3v-7h3l1-3h-4v-2c0-.6.4-1 1-1z' },
  { key: 'instagram', label: 'Instagram', path: 'M12 7c-2.8 0-5 2.2-5 5s2.2 5 5 5 5-2.2 5-5-2.2-5-5-5zm0 8c-1.7 0-3-1.3-3-3s1.3-3 3-3 3 1.3 3 3-1.3 3-3 3zm5-8.5c0-.7.6-1.3 1.3-1.3s1.3.6 1.3 1.3-.6 1.3-1.3 1.3-1.3-.6-1.3-1.3zM20 7c-.4-1.3-1.3-2.2-2.6-2.6C16.3 4 14.9 4 12 4s-4.3 0-5.4.4C5.3 4.8 4.4 5.7 4 7c-.4 1.1-.4 2.5-.4 5.4s0 4.3.4 5.4c.4 1.3 1.3 2.2 2.6 2.6 1.1.4 2.5.4 5.4.4s4.3 0 5.4-.4c1.3-.4 2.2-1.3 2.6-2.6.4-1.1.4-2.5.4-5.4s0-4.3-.4-5.4z' },
  { key: 'youtube', label: 'YouTube', path: 'M22 8.2c-.2-1.3-.9-2-2.2-2.2C18 5.7 12 5.7 12 5.7s-6 0-7.8.3C2.9 6.2 2.2 6.9 2 8.2 1.7 9.9 1.7 12 1.7 12s0 2.1.3 3.8c.2 1.3.9 2 2.2 2.2 1.8.3 7.8.3 7.8.3s6 0 7.8-.3c1.3-.2 2-1 2.2-2.2.3-1.7.3-3.8.3-3.8s0-2.1-.3-3.8zM10 15V9l5 3-5 3z' },
    { key: 'tripadvisor', label: 'Tripadvisor', path: 'M12 3C7 3 3 7 3 12s4 9 9 9 9-4 9-9-4-9-9-9zm0 3.2c1.3 0 2.3 1 2.3 2.3 0 .3-.1.6-.2.9 1.4.5 2.4 1.8 2.4 3.4 0 2-1.6 3.6-3.6 3.6-.8 0-1.5-.3-2.1-.7-.2.3-.6.5-1.1.5-.9 0-1.6-.7-1.6-1.6 0-.6.3-1.1.8-1.3-.1-.3-.2-.6-.2-1 0-1.7 1.3-3 3-3zm0 1.8c-.7 0-1.2.5-1.2 1.2s.5 1.2 1.2 1.2 1.2-.5 1.2-1.2-.5-1.2-1.2-1.2z' },
]

// Payment methods we accept — shown as logo badges in the footer.
const PAYMENTS = [
  { name: 'Visa', logo: '/payments/visa.svg' },
  { name: 'MasterCard', logo: '/payments/mastercard.svg' },
  { name: 'RuPay', logo: '/payments/rupay.svg' },
  { name: 'American Express', logo: '/payments/amex.svg' },
  { name: 'Google Pay', logo: '/payments/gpay.svg' },
  { name: 'PhonePe', logo: '/payments/phonepe.svg' },
  { name: 'Paytm', logo: '/payments/paytm.svg' },
  { name: 'BHIM', logo: '/payments/bhim.svg' },
]

export default function Footer() {
  const [email, setEmail] = useState('')
  const [note, setNote] = useState('')

  const subscribe = (e: React.FormEvent) => {
    e.preventDefault()
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    if (!ok) {
      setNote('Please enter a valid email.')
      return
    }
    setNote('Thank you — you’re on the list!')
    setEmail('')
  }

  return (
    <footer style={{ background: 'var(--bg-deep)', borderTop: '1px solid rgba(201,162,75,0.25)', padding: 'clamp(3rem,7vw,5rem) clamp(1.25rem,6vw,7rem) 2rem' }}>
      <div className="container" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.4fr) repeat(2, minmax(0,1fr))', gap: '2.5rem' }}>
        <div>
          <button onClick={() => scrollToId('home')} className="brand" style={{ background: 'none', border: 'none', cursor: 'pointer', marginBottom: '1rem' }}>
            <span className="brand-mark" aria-label={SITE.brand.mark} />
            <span className="brand-text">{SITE.brand.prefix} {SITE.brand.mark} <em>{SITE.brand.suffix}</em></span>
          </button>
          <p style={{ color: 'rgba(246,241,231,0.7)', maxWidth: 320, fontSize: '0.92rem' }}>
            {CONTACT.tagline}. Celebrating {new Date().getFullYear() - SITE.brand.since}+ years of unforgettable memories in {SITE.location.city}, {SITE.location.state}.
          </p>

          <form className="news-field" onSubmit={subscribe} aria-label="Newsletter signup">
            <input
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setNote('') }}
              placeholder="Your email for offers"
              aria-label="Email address"
            />
            <button type="submit">Join</button>
          </form>
          <div className="news-note" role="status">{note}</div>

          <div className="foot-social">
            {SOCIALS.map((s) => (
              <a key={s.key} href={SITE.social[s.key as keyof typeof SITE.social]} target="_blank" rel="noreferrer" aria-label={s.label}>
                <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden>
                  <path d={s.path} />
                </svg>
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 style={{ color: 'var(--gold-light)', fontSize: '1.1rem', marginBottom: '1.2rem' }}>Quick Links</h4>
          <ul style={{ listStyle: 'none', display: 'grid', gap: '0.7rem' }}>
            {QUICK.map((q) => (
              <li key={q.id}>
                <button onClick={() => scrollToId(q.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(246,241,231,0.7)', fontSize: '0.92rem' }}>
                  {q.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 style={{ color: 'var(--gold-light)', fontSize: '1.1rem', marginBottom: '1.2rem' }}>Contact</h4>
          <ul style={{ listStyle: 'none', display: 'grid', gap: '0.7rem', color: 'rgba(246,241,231,0.7)', fontSize: '0.92rem' }}>
            <li>{CONTACT.address}</li>
            <li><a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`} style={{ color: 'rgba(246,241,231,0.7)' }}>{CONTACT.phone}</a></li>
            <li><a href={`mailto:${CONTACT.email}`} style={{ color: 'rgba(246,241,231,0.7)' }}>{CONTACT.email}</a></li>
            <li><a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noreferrer" style={{ color: 'var(--gold-light)', fontWeight: 600 }}>★ Rate us on Google</a></li>
          </ul>
        </div>
      </div>

      <div className="container pay-strip" aria-label="Payment methods we accept">
        <span className="pay-label">We accept</span>
        <div className="pay-badges">
          {PAYMENTS.map((p) => (
            <span key={p.name} className="pay-badge" aria-label={p.name}>
              <img src={p.logo} alt={p.name} width={40} height={25} loading="lazy" />
            </span>
          ))}
        </div>
      </div>

      <div className="container" style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid rgba(201,162,75,0.2)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', color: 'rgba(246,241,231,0.55)', fontSize: '0.78rem' }}>
        <span>© {new Date().getFullYear()} {CONTACT.name}. All Rights Reserved.</span>
        <span style={{ display: 'flex', gap: '1.1rem', flexWrap: 'wrap' }}>
          <a href="/privacy-policy.html" style={{ color: 'rgba(246,241,231,0.55)', textDecoration: 'none' }}>Privacy Policy</a>
          <a href="/terms.html" style={{ color: 'rgba(246,241,231,0.55)', textDecoration: 'none' }}>Terms</a>
          <a href="/refund-policy.html" style={{ color: 'rgba(246,241,231,0.55)', textDecoration: 'none' }}>Refund &amp; Cancellation</a>
        </span>
        <span className="designed-by">Designed by <em>KARLEX</em></span>
      </div>
    </footer>
  )
}
