import { useEffect, useState } from 'react'
import { motion, useScroll, useSpring } from 'framer-motion'
import { useLenis, scrollToId } from './hooks/useLenis'
import { WHATSAPP_LINK } from './data'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Rooms from './components/Rooms'
import Banquet from './components/Banquet'
import Amenities from './components/Amenities'
import Faq from './components/Faq'
import PlacesToVisit from './components/PlacesToVisit'
import Gallery from './components/Gallery'
import Reservation from './components/Reservation'
import BookingPlatforms from './components/BookingPlatforms'
import GoogleReviews from './components/GoogleReviews'
import Contact from './components/Contact'
import Footer from './components/Footer'
import TrustSignals from './components/TrustSignals'
import Auth from './components/Auth'
import Admin from './components/Admin'
import InstallPrompt from './components/InstallPrompt'
import { getSession, Member } from './lib/booking'

const TRUST = [
  '4.5 ★ Rated on Google',
  'Free Cancellation',
  'Best Price Guarantee',
  '24/7 Concierge',
  'Prime City Location',
  'Multi-Cuisine Restaurant',
  'Luxury Banquet Halls',
  'Secure Free Parking',
]

export default function App() {
  useLenis()
  const [member, setMember] = useState<Member | null>(getSession())
  const [authOpen, setAuthOpen] = useState(false)
  const [adminOpen, setAdminOpen] = useState(false)
  const [showTop, setShowTop] = useState(false)

  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 })

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 600)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const loop = [...TRUST, ...TRUST]

  // Hidden admin shortcut: Cmd/Ctrl + Shift + A
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault()
        setAdminOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <motion.div className="scroll-progress" style={{ scaleX }} />

      <Navbar member={member} onAuth={setMember} onLoginClick={() => setAuthOpen(true)} />
      <main>
        <Hero />
        <TrustSignals />
        <div className="trust-bar" aria-hidden>
          <div className="trust-track">
            {loop.map((t, i) => (
              <span className="trust-item" key={i}>{t}</span>
            ))}
          </div>
        </div>
        <About />
        <Reservation member={member} />
        <Rooms />
        <Banquet />
        <Amenities />
        <Faq />
        <PlacesToVisit />
        <Gallery />
        <GoogleReviews />
        <BookingPlatforms />
        <Contact />
      </main>
      <Footer />

      {/* Taj-style sticky bottom book bar (mobile only) */}
      <div className="mobile-book-bar">
        <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer" className="btn" style={{ padding: '0.85rem 1rem', fontSize: '0.68rem' }}>
          WhatsApp
        </a>
        <button onClick={() => scrollToId('reservation')} className="btn btn-solid" style={{ padding: '0.85rem 1rem', fontSize: '0.68rem' }}>
          Book Now
        </button>
      </div>

      {/* Persistent floating WhatsApp button */}
      <a
        href={WHATSAPP_LINK}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="wa-float"
      >
        <svg viewBox="0 0 32 32" width="30" height="30" fill="currentColor" aria-hidden>
          <path d="M16 3C9.4 3 4 8.4 4 15c0 2.1.6 4.2 1.6 6L4 29l8.1-1.6c1.8.9 3.8 1.4 5.9 1.4 6.6 0 12-5.4 12-12S22.6 3 16 3zm0 21.8c-1.9 0-3.7-.5-5.3-1.5l-.4-.2-4.8.9.9-4.7-.3-.4C5.5 17.9 5 16.5 5 15c0-6.1 5-11 11-11s11 4.9 11 11-4.9 11-11 11zm6-8.2c-.3-.2-1.9-1-2.2-1.1-.3-.1-.5-.2-.8.2-.2.3-.8 1-1 1.2-.2.2-.3.2-.6.1-1.9-.9-3.1-1.7-4.3-3.9-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5 0-.1-.8-2-1.1-2.7-.3-.7-.6-.6-.8-.6h-.7c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.2 3.4 1.4 3.6c.2.3 2.4 3.7 5.9 5.1.8.4 1.5.6 2 .9.8.4 1.6.3 2.2.2.7-.1 1.9-.8 2.2-1.5.3-.8.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"/>
        </svg>
      </a>

      {/* Back to top */}
      <button
        className={`to-top${showTop ? ' show' : ''}`}
        onClick={() => scrollToId('home')}
        aria-label="Back to top"
      >
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
      </button>

      {/* Auth modal rendered at top level so position:fixed is relative to
          the viewport, not the transformed navbar (fixes scrolled-state glitch) */}
      <Auth open={authOpen} onClose={() => setAuthOpen(false)} onAuth={(m) => setMember(m)} />

      {/* Admin dashboard (open with Cmd/Ctrl + Shift + A) */}
      <Admin open={adminOpen} onClose={() => setAdminOpen(false)} />

      {/* PWA install prompt (shows when browser offers install) */}
      <InstallPrompt />
    </>
  )
}
