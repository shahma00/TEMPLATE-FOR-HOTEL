import { motion } from 'framer-motion'
import Reveal from './Reveal'
import Parallax from './Parallax'
import Carousel from './Carousel'
import { ATTRACTIONS } from '../data'
import { SITE } from '../site.config'

export default function PlacesToVisit() {
  return (
    <section id="places" className="section" style={{ background: 'var(--bg)' }}>
      <div className="container">
        <Reveal>
          <span className="eyebrow">Explore the Region</span>
          <h2 style={{ fontSize: 'clamp(2rem, 4.5vw, 3.4rem)', margin: '1rem 0' }}>
            Places to <span className="gold-text">visit</span>
          </h2>
          <div className="divider" />
          <p style={{ color: 'var(--muted)', maxWidth: 560 }}>
            From ancient temples to sacred rivers, discover the spiritual and historical treasures that
            surround {SITE.brand.name} in {SITE.location.city}.
          </p>
        </Reveal>

        <Carousel>
          {(scrollRef, onScroll) => (
            <div
              ref={scrollRef}
              onScroll={onScroll}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '1.6rem',
                marginTop: '3rem',
              }}
            >
              {ATTRACTIONS.map((a, i) => (
            <Reveal key={a.id} delay={i % 3}>
              <motion.article
                whileHover={{ y: -8 }}
                transition={{ duration: 0.5 }}
                style={{
                  position: 'relative',
                  borderRadius: 6,
                  overflow: 'hidden',
                  height: 360,
                  border: '1px solid var(--line)',
                  background: '#fffdf8',
                  boxShadow: 'var(--shadow)',
                }}
              >
                <Parallax amount={36}>
                  <motion.img
                    src={a.image}
                    alt={a.title}
                    loading="lazy"
                    decoding="async"
                    whileHover={{ scale: 1.1 }}
                    transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                    style={{ width: '100%', height: 432, objectFit: 'cover', marginTop: -36 }}
                  />
                </Parallax>
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(180deg, transparent 35%, rgba(12,10,7,0.9) 100%)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    padding: '1.6rem',
                  }}
                >
                  <span
                    style={{
                      fontSize: '0.66rem',
                      letterSpacing: '0.22em',
                      textTransform: 'uppercase',
                      color: 'var(--gold-light)',
                      marginBottom: '0.5rem',
                    }}
                  >
                    {a.distance}
                  </span>
                  <h3 style={{ fontSize: '1.45rem', marginBottom: '0.4rem', color: '#f6f1e7' }}>{a.title}</h3>
                  <p style={{ color: 'rgba(246,241,231,0.82)', fontSize: '0.86rem', lineHeight: 1.55 }}>{a.desc}</p>
                </div>
              </motion.article>
            </Reveal>
          ))}
            </div>
          )}
        </Carousel>
      </div>
    </section>
  )
}
