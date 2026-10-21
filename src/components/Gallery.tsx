import { motion } from 'framer-motion'
import Reveal from './Reveal'
import Carousel from './Carousel'
import { GALLERY } from '../data'

export default function Gallery() {
  return (
    <section id="gallery" className="section">
      <div className="container">
        <Reveal>
          <span className="eyebrow">Gallery</span>
          <h2 style={{ fontSize: 'clamp(2rem, 4.5vw, 3.4rem)', margin: '1rem 0' }}>
            A glimpse of <span className="gold-text">elegance</span>
          </h2>
          <div className="divider" />
        </Reveal>

        <div className="gallery-grid" style={{ marginTop: '2.5rem' }}>
          {GALLERY.map((src, i) => (
            <Reveal key={i} delay={i % 4}>
              <motion.div
                className="gallery-item"
                whileHover={{ scale: 1.03 }}
                transition={{ type: 'spring', stiffness: 200, damping: 26 }}
                style={{ overflow: 'hidden', borderRadius: 6, border: '1px solid var(--line)', willChange: 'transform' }}
              >
                <img
                  src={src}
                  alt={`Gallery ${i + 1}`}
                  loading="lazy"
                  decoding="async"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', minHeight: 220, display: 'block' }}
                />
              </motion.div>
            </Reveal>
          ))}
        </div>

        {/* Mobile: smooth horizontal slide */}
        <Carousel>
          {(scrollRef, onScroll) => (
            <div className="gallery-track" ref={scrollRef} onScroll={onScroll}>
              {GALLERY.map((src, i) => (
                <div className="gallery-slide" key={i}>
                  <img
                    src={src}
                    alt={`Gallery ${i + 1}`}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              ))}
            </div>
          )}
        </Carousel>
      </div>
    </section>
  )
}
