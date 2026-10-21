import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { scrollToId } from '../hooks/useLenis'
import { WHATSAPP_LINK } from '../data'
import { SITE } from '../site.config'

import { getSession, logoutMember, Member } from '../lib/booking'

const LINKS = [
  { label: 'Home', id: 'home' },
  { label: 'About', id: 'about' },
  { label: 'Rooms', id: 'rooms' },
  { label: 'Banquet', id: 'banquet' },
  { label: 'Amenities', id: 'amenities' },
  { label: 'Places', id: 'places' },
  { label: 'Gallery', id: 'gallery' },
  { label: 'Contact', id: 'contact' },
]

export default function Navbar({
  member,
  onAuth,
  onLoginClick,
}: {
  member: Member | null
  onAuth: (m: Member | null) => void
  onLoginClick: () => void
}) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Scrollspy: highlight the nav link for the section currently in view.
  useEffect(() => {
    const ids = LINKS.map((l) => l.id)
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el)
    if (!sections.length) return
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id)
        })
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    )
    sections.forEach((s) => obs.observe(s))
    return () => obs.disconnect()
  }, [])

  // Lock body scroll (and pause Lenis) while the mobile menu is open
  useEffect(() => {
    if (!open) return
    const lenis = (window as any).__lenis
    document.body.style.overflow = 'hidden'
    if (lenis && typeof lenis.stop === 'function') lenis.stop()
    return () => {
      document.body.style.overflow = ''
      if (lenis && typeof lenis.start === 'function') lenis.start()
    }
  }, [open])

  const go = (id: string) => {
    setOpen(false)
    scrollToId(id)
  }

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
      className={`nav${scrolled ? ' nav--scrolled' : ''}`}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        transition: 'all 0.5s ease',
        background: scrolled ? 'rgba(246,241,231,0.92)' : 'transparent',
        backdropFilter: scrolled ? 'blur(14px)' : 'none',
        borderBottom: scrolled ? '1px solid var(--line)' : '1px solid transparent',
      }}
    >
      <nav
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1.1rem clamp(1.25rem, 6vw, 7rem)',
        }}
      >
        <button onClick={() => go('home')} className="brand" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          <span className="brand-mark" aria-label="GR" />
          <span className="brand-text">
            {SITE.brand.prefix} {SITE.brand.mark} <em>{SITE.brand.suffix}</em>
          </span>
        </button>

        <ul className="nav-links" style={{ display: 'flex', gap: '2.2rem', listStyle: 'none' }}>
          {LINKS.map((l) => (
            <li key={l.id}>
              <button
                onClick={() => go(l.id)}
                className={`nav-link${active === l.id ? ' nav-link--active' : ''}`}
              >
                {l.label}
              </button>
            </li>
          ))}
        </ul>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {member ? (
            <button
              className="nav-member"
              onClick={() => { logoutMember(); onAuth(null) }}
              title="Click to log out"
            >
              <span className="nav-member-badge">{member.tier[0]}</span>
              <span className="nav-member-text">
                <strong>{member.name.split(' ')[0]}</strong>
                <em>{member.tier} · {member.points} pts</em>
              </span>
            </button>
          ) : (
            <button className="nav-member nav-member--login" onClick={onLoginClick}>
              Sign In
            </button>
          )}
          <button onClick={() => go('reservation')} className="btn btn-solid nav-cta">
            Book Now
          </button>
          <button
            className={`burger${open ? ' open' : ''}`}
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            style={{ display: 'none', background: 'none', border: 'none', cursor: 'pointer', padding: '4px', position: 'relative', zIndex: 101, opacity: open ? 0 : 1, pointerEvents: open ? 'none' : 'auto', transition: 'opacity 0.3s ease' }}
          >
            <span style={{ display: 'block', width: 24, height: 1.5, background: open ? 'var(--ink)' : 'var(--cream)', margin: '5px 0', borderRadius: 2, transition: 'background 0.3s ease' }} />
            <span style={{ display: 'block', width: 24, height: 1.5, background: open ? 'var(--ink)' : 'var(--cream)', margin: '5px 0', borderRadius: 2, transition: 'background 0.3s ease' }} />
            <span style={{ display: 'block', width: 24, height: 1.5, background: open ? 'var(--ink)' : 'var(--cream)', margin: '5px 0', borderRadius: 2, transition: 'background 0.3s ease' }} />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="mobile-menu"
          >
            <button
              className="mobile-menu-close"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
            >
              ✕
            </button>
            <div className="mobile-menu-inner">
              <span className="mobile-menu-eyebrow">{SITE.brand.name}</span>
              <nav className="mobile-menu-links">
                {LINKS.map((l, i) => (
                  <motion.button
                    key={l.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08 + i * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    onClick={() => go(l.id)}
                    className="mobile-menu-link"
                  >
                    <span className="mm-index">{String(i + 1).padStart(2, '0')}</span>
                    {l.label}
                  </motion.button>
                ))}
              </nav>
              <div className="mobile-menu-foot">
                <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer" className="btn btn-solid" style={{ width: '100%', justifyContent: 'center' }}>
                  Book via WhatsApp
                </a>
                <button onClick={() => go('reservation')} className="btn" style={{ width: '100%', justifyContent: 'center', marginTop: '0.7rem' }}>
                  Reserve a Stay
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
