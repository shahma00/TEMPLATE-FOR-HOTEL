import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import Reveal from './Reveal'
import { CONTACT, WHATSAPP_LINK } from '../data'
import { SITE } from '../site.config'

export default function Contact() {
  // Lazy-mount the Google Maps iframe only when it scrolls into view, so we
  // don't burn bandwidth serving the ~1MB+ Maps payload to every visitor.
  const [mapLoaded, setMapLoaded] = useState(false)
  const mapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = mapRef.current
    if (!el || mapLoaded) return
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setMapLoaded(true)
          obs.disconnect()
        }
      },
      { rootMargin: '200px' },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [mapLoaded])

  return (
    <section id="contact" className="section">
      <div className="container" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 'clamp(2rem,6vw,5rem)', alignItems: 'center' }}>
        <Reveal>
          <span className="eyebrow">Get in Touch</span>
          <h2 style={{ fontSize: 'clamp(2rem, 4.5vw, 3.4rem)', margin: '1rem 0' }}>
            We are here to <span className="gold-text">welcome you</span>
          </h2>
          <div className="divider" />

          <div style={{ display: 'grid', gap: '1.6rem', marginTop: '1.5rem' }}>
            <ContactRow label="Address" value={CONTACT.address} href={CONTACT.maps} />
            <ContactRow label="Phone" value={`${CONTACT.phone} / ${CONTACT.phone2}`} href={`tel:${CONTACT.phone.replace(/\s/g, '')}`} />
            <ContactRow label="Email" value={CONTACT.email} href={`mailto:${CONTACT.email}`} />
          </div>

          <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer" className="btn btn-solid" style={{ marginTop: '2rem' }}>
            Chat on WhatsApp
          </a>
        </Reveal>

        <Reveal delay={1}>
          <div className="map-wrap">
            <div className="map-frame" ref={mapRef}>
              {mapLoaded ? (
                <iframe
                  title="Hotel location"
                  src={SITE.contact.mapsEmbed}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <button
                  type="button"
                  className="map-placeholder"
                  onClick={() => setMapLoaded(true)}
                  aria-label="Load Google Map"
                >
                  <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                    <path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11Z" strokeLinejoin="round" />
                    <circle cx="12" cy="10" r="2.5" />
                  </svg>
                  <span>Load Map</span>
                </button>
              )}
              <div className="map-overlay" />
              <a
                className="map-cta"
                href={CONTACT.maps}
                target="_blank"
                rel="noreferrer"
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                  <path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11Z" strokeLinejoin="round" />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
                Get Directions
              </a>
            </div>
            <div className="map-caption">
              <span className="map-caption-dot" />
              <span>{SITE.brand.name} · {SITE.location.line}</span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function ContactRow({ label, value, href }: { label: string; value: string; href: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', padding: '1rem 0', borderBottom: '1px solid var(--line)' }}>
      <span style={{ fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--gold)', minWidth: 80, paddingTop: 4 }}>{label}</span>
      <span style={{ color: 'var(--ink)', fontSize: '1.05rem', fontFamily: 'var(--font-serif)' }}>{value}</span>
    </a>
  )
}
