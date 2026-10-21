import { motion } from 'framer-motion'
import Reveal from './Reveal'
import Parallax from './Parallax'
import Carousel from './Carousel'
import { ROOMS } from '../data'
import { scrollToId as scroll } from '../hooks/useLenis'

export default function Rooms() {
  return (
    <section id="rooms" className="section">
      <div className="container">
        <Reveal>
          <span className="eyebrow">Accommodation</span>
          <h2 style={{ fontSize: 'clamp(2rem, 4.5vw, 3.4rem)', margin: '1rem 0' }}>
            Rooms crafted for <span className="gold-text">quiet luxury</span>
          </h2>
          <div className="divider" />
        </Reveal>

        <Carousel>
          {(scrollRef, onScroll) => (
            <div
              ref={scrollRef}
              onScroll={onScroll}
              style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginTop: '2.5rem' }}
            >
              {ROOMS.map((room, i) => (
            <Reveal key={room.id} delay={i}>
              <motion.article
                whileHover={{ y: -10 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="room-card"
                style={{
                  background: '#fffdf8',
                  border: '1px solid var(--line)',
                  borderRadius: 6,
                  overflow: 'hidden',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  boxShadow: 'var(--shadow)',
                }}
              >
                <div style={{ overflow: 'hidden', position: 'relative', height: 320 }}>
                  <Parallax amount={28}>
                    <motion.img
                      src={room.image}
                      alt={room.name}
                      loading="lazy"
                      decoding="async"
                      whileHover={{ scale: 1.08 }}
                      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                      style={{ width: '100%', height: 384, objectFit: 'cover', marginTop: -32 }}
                    />
                  </Parallax>
                  <span style={{ position: 'absolute', top: 16, left: 16, background: 'rgba(33,28,21,0.78)', color: 'var(--gold-light)', padding: '0.4rem 0.9rem', fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', borderRadius: 3 }}>
                    {room.size}
                  </span>
                </div>
                <div style={{ padding: '1.8rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <h3 style={{ fontSize: '1.6rem', color: 'var(--ink)' }}>{room.name}</h3>
                    <span className="gold-text" style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', fontWeight: 700 }}>{room.price}</span>
                  </div>
                  <p style={{ color: 'var(--muted)', fontSize: '0.92rem', margin: '0.8rem 0 1.2rem' }}>{room.desc}</p>
                  <ul style={{ listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
                    {room.features.map((f) => (
                      <li key={f} style={{ fontSize: '0.72rem', letterSpacing: '0.08em', color: 'var(--gold-deep)', border: '1px solid var(--line-gold)', padding: '0.3rem 0.7rem', borderRadius: 20 }}>
                        {f}
                      </li>
                    ))}
                  </ul>
                  <button onClick={() => scroll('reservation')} className="btn" style={{ marginTop: 'auto', justifyContent: 'center' }}>
                    Book {room.name}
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
