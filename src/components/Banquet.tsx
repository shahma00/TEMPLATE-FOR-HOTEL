import { motion } from 'framer-motion'
import Reveal from './Reveal'
import Parallax from './Parallax'
import Carousel from './Carousel'
import { EVENTS, WHATSAPP_LINK } from '../data'
import { SITE } from '../site.config'

export default function Banquet() {
  const enquire = (eventTitle: string) => {
    const text = encodeURIComponent(
      `Hii, I would like to enquire about hosting a "${eventTitle}" at ${SITE.brand.name}. ` +
      `Could you please share availability, packages and pricing?`
    )
    window.open(`https://wa.me/${SITE.contact.whatsapp}?text=${text}`, '_blank', 'noopener')
  }

  return (
    <section id="banquet" className="section" style={{ background: 'var(--bg-soft)' }}>
      <div className="container">
        <Reveal>
          <span className="eyebrow">Banquet & Celebrations</span>
          <h2 style={{ fontSize: 'clamp(2rem, 4.5vw, 3.4rem)', margin: '1rem 0' }}>
            We make each event <span className="gold-text">royal</span>
          </h2>
          <div className="divider" />
          <p style={{ color: 'var(--muted)', maxWidth: 560 }}>
            Celebrate happiness with our function halls and spacious garden lawn, paired with delicious
            culinary delights. From dream weddings to corporate conferences — every gathering becomes
            unforgettable.
          </p>
        </Reveal>

        <Carousel>
          {(scrollRef, onScroll) => (
            <div
              ref={scrollRef}
              onScroll={onScroll}
              style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.6rem', marginTop: '3rem' }}
            >
              {EVENTS.map((ev, i) => (
            <Reveal key={ev.id} delay={i % 3}>
              <motion.article
                whileHover={{ y: -8 }}
                transition={{ duration: 0.5 }}
                style={{ position: 'relative', borderRadius: 6, overflow: 'hidden', height: 340, border: '1px solid var(--line)' }}
              >
                <Parallax amount={36}>
                  <motion.img
                    src={ev.image}
                    alt={ev.title}
                    loading="lazy"
                    decoding="async"
                    whileHover={{ scale: 1.1 }}
                    transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                    style={{ width: '100%', height: 412, objectFit: 'cover', marginTop: -36 }}
                  />
                </Parallax>
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(180deg, transparent 30%, rgba(12,10,7,0.92) 100%)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    padding: '1.6rem',
                  }}
                >
                  <h3 style={{ fontSize: '1.5rem', marginBottom: '0.4rem', color: '#f6f1e7' }}>{ev.title}</h3>
                  <p style={{ color: 'rgba(246,241,231,0.82)', fontSize: '0.88rem' }}>{ev.desc}</p>
                  <button onClick={() => enquire(ev.title)} className="btn btn-solid" style={{ marginTop: '1rem', alignSelf: 'flex-start', padding: '0.7rem 1.4rem', fontSize: '0.72rem' }}>
                    Enquire
                  </button>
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
