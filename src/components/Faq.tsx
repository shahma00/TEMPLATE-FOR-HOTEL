import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Reveal from './Reveal'
import { FAQS } from '../data'

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0)

  return (
    <section id="faq" className="section" style={{ background: 'var(--bg-soft)' }}>
      <div className="container" style={{ maxWidth: 880, margin: '0 auto' }}>
        <Reveal>
          <span className="eyebrow">Good to Know</span>
          <h2 style={{ fontSize: 'clamp(2rem, 4.5vw, 3.4rem)', margin: '1rem 0' }}>
            Frequently asked <span className="gold-text">questions</span>
          </h2>
          <div className="divider center" />
        </Reveal>

        <div className="faq-list">
          {FAQS.map((f, i) => {
            const isOpen = open === i
            return (
              <Reveal key={f.q} delay={i % 4}>
                <div className="faq-item">
                  <button
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    className="faq-q"
                  >
                    <span className="faq-q-text">{f.q}</span>
                    <span
                      aria-hidden
                      className="faq-toggle"
                      style={{ transform: isOpen ? 'rotate(45deg)' : 'none' }}
                    >
                      +
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        style={{ overflow: 'hidden' }}
                      >
                        <p className="faq-a">{f.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
