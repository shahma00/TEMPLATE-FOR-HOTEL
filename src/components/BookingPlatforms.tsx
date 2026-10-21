import { motion } from 'framer-motion'
import Reveal from './Reveal'
import Carousel from './Carousel'
import { BOOKING_PLATFORMS } from '../data'
import { SITE } from '../site.config'

export default function BookingPlatforms() {
  return (
    <section id="partners" className="section" style={{ background: 'var(--bg)' }}>
      <div className="container">
        <Reveal>
          <span className="eyebrow">Book Across Platforms</span>
          <h2 style={{ fontSize: 'clamp(2rem, 4.5vw, 3.4rem)', margin: '1rem 0' }}>
            Also available on <span className="gold-text">trusted partners</span>
          </h2>
          <div className="divider" />
          <p style={{ color: 'var(--muted)', maxWidth: 560 }}>
            Prefer booking through your favourite travel site? {SITE.brand.name} is listed on leading
            platforms — choose the one you trust.
          </p>
        </Reveal>

        <Carousel>
          {(scrollRef, onScroll) => (
            <div
              ref={scrollRef}
              onScroll={onScroll}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '1.4rem',
                marginTop: '2.8rem',
              }}
            >
              {BOOKING_PLATFORMS.map((p, i) => (
                <Reveal key={p.name} delay={i}>
                  <motion.a
                    href={p.url}
                    target="_blank"
                    rel="noreferrer"
                    whileHover={{ y: -8 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem',
                      padding: '1.8rem',
                      border: '1px solid var(--line)',
                      borderRadius: 8,
                      background: '#fffdf8',
                      height: '100%',
                      position: 'relative',
                      overflow: 'hidden',
                      boxShadow: 'var(--shadow)',
                    }}
                  >
                    <span
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: 3,
                        background: p.color,
                      }}
                    />
                    <span
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: '1.5rem',
                        fontWeight: 600,
                        color: p.color,
                      }}
                    >
                      {p.name}
                    </span>
                    <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>{p.desc}</span>
                    <span
                      style={{
                        marginTop: 'auto',
                        paddingTop: '1rem',
                        fontSize: '0.72rem',
                        letterSpacing: '0.18em',
                        textTransform: 'uppercase',
                        color: 'var(--gold-light)',
                      }}
                    >
                      Book Now →
                    </span>
                  </motion.a>
                </Reveal>
              ))}
            </div>
          )}
        </Carousel>
      </div>
    </section>
  )
}
