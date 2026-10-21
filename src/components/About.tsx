import { motion } from 'framer-motion'
import Reveal from './Reveal'
import Parallax from './Parallax'
import CountUp from './CountUp'
import { BENEFITS, ABOUT_IMAGE } from '../data'
import { SITE } from '../site.config'

const stats = [
  { value: 20, suffix: '+', label: 'Years of Hospitality' },
  { value: 60, suffix: '+', label: 'Comfortable Rooms' },
  { value: 2, suffix: '', label: 'Banquet & Lawn' },
  { value: 24, suffix: '/7', label: 'Front Desk' },
]

export default function About() {
  return (
    <section id="about" className="section" style={{ background: 'var(--bg)' }}>
      <div className="container" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 'clamp(2rem, 6vw, 6rem)', alignItems: 'center' }}>
        <Reveal>
          <span className="eyebrow">About the Hotel</span>
          <h2 className="section-title" style={{ fontSize: 'clamp(2rem, 4.5vw, 3.4rem)', margin: '1rem 0' }}>
            A tranquil retreat in the pilgrim city of Gaya
          </h2>
          <div className="divider" />
          <p style={{ color: 'var(--muted)', maxWidth: 520 }}>
            We celebrate over <strong style={{ color: 'var(--gold-deep)' }}>{new Date().getFullYear() - SITE.brand.since}+ years</strong> of welcoming pilgrims and
            travellers. {SITE.brand.name} blends comfortable, well-appointed rooms with warm
            hospitality — a peaceful home base {SITE.location.heartOf}, close to Vishnupad Temple
            and Gaya Junction.
          </p>

          <div className="about-benefits" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '1.5rem', marginTop: '2.5rem' }}>
            {BENEFITS.map((b, i) => (
              <Reveal key={b.title} delay={i}>
                <h4 style={{ color: 'var(--gold-deep)', fontSize: '1.15rem', marginBottom: '0.4rem' }}>{b.title}</h4>
                <p style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>{b.desc}</p>
              </Reveal>
            ))}
          </div>
        </Reveal>

        <Reveal delay={1}>
          <div className="about-media" style={{ position: 'relative' }}>
            <Parallax amount={40}>
              <motion.img
                src={ABOUT_IMAGE}
                alt={SITE.brand.name}
                loading="lazy"
                decoding="async"
                whileHover={{ scale: 1.03 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                style={{ width: '100%', borderRadius: 4, boxShadow: '0 40px 80px rgba(0,0,0,0.5)', display: 'block' }}
              />
            </Parallax>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4, duration: 0.9 }}
              className="about-badge"
              style={{
                position: 'absolute',
                bottom: -28,
                left: -20,
                background: 'linear-gradient(120deg, var(--gold), var(--gold-light))',
                color: '#fff',
                padding: '1.2rem 1.5rem',
                borderRadius: 4,
                boxShadow: '0 20px 50px rgba(33,28,21,0.25)',
                maxWidth: 'calc(100% - 1.5rem)',
              }}
            >
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', fontWeight: 700, lineHeight: 1 }}>21+</div>
              <div style={{ fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', marginTop: 4 }}>Years of Excellence</div>
            </motion.div>
          </div>
        </Reveal>
      </div>

      <div className="container" style={{ marginTop: 'clamp(3rem, 8vw, 6rem)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1.5rem', borderTop: '1px solid var(--line)', paddingTop: '2.5rem' }}>
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i}>
              <div style={{ textAlign: 'center' }}>
                <div className="gold-text" style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2rem,4vw,3rem)', fontWeight: 700 }}>
                  <CountUp to={s.value} suffix={s.suffix} />
                </div>
                <div style={{ color: 'var(--muted)', fontSize: '0.78rem', letterSpacing: '0.15em', textTransform: 'uppercase' }}>{s.label}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
