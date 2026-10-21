import { motion } from 'framer-motion'
import Reveal from './Reveal'
import { AMENITIES } from '../data'

export default function Amenities() {
  return (
    <section id="amenities" className="section" style={{ background: 'var(--bg)' }}>
      <div className="container">
        <Reveal>
          <span className="eyebrow">Facilities & Services</span>
          <h2 style={{ fontSize: 'clamp(2rem, 4.5vw, 3.4rem)', margin: '1rem 0' }}>
            Everything you need for a <span className="gold-text">perfect stay</span>
          </h2>
          <div className="divider" />
          <p style={{ color: 'var(--muted)', maxWidth: 560 }}>
            Thoughtful amenities and attentive service — crafted so you can simply relax and enjoy your time with us.
          </p>
        </Reveal>

        <div className="amenities-grid">
          {AMENITIES.map((a, i) => (
            <Reveal key={a.title} delay={i % 4}>
              <motion.div
                whileHover={{ y: -6 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="amenity-card"
              >
                <span aria-hidden className="amenity-icon">
                  {a.icon}
                </span>
                <div>
                  <h4 className="amenity-title">{a.title}</h4>
                  <p className="amenity-desc">{a.desc}</p>
                </div>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
