import { motion } from 'framer-motion'
import { useState, useRef, useEffect, useCallback } from 'react'
import { scrollToId } from '../hooks/useLenis'
import { CONTACT, HERO_SLIDES, RATING, REVIEW_COUNT } from '../data'
import { SITE } from '../site.config'

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.18, delayChildren: 0.4 } },
}
const item = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 1, ease: [0.22, 1, 0.36, 1] } },
}

/* Renders 5 stars with smooth fractional fill (e.g. 4.4 → 4 full + 1 at 40%) */
function Stars({ value }: { value: number }) {
  return (
    <span
      style={{ fontSize: '0.95rem', letterSpacing: '0.05em', display: 'inline-flex' }}
      aria-label={`${value} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, i) => {
        const fill = Math.max(0, Math.min(1, value - i))
        const pct = Math.round(fill * 100)
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              background: `linear-gradient(90deg, #f5c542 ${pct}%, rgba(245,197,66,0.25) ${pct}%)`,
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
              WebkitTextFillColor: 'transparent',
            }}
          >
            ★
          </span>
        )
      })}
    </span>
  )
}

export default function Hero() {
  const slides = HERO_SLIDES
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const touchX = useRef<number | null>(null)

  const go = useCallback(
    (next: number) => {
      const total = slides.length
      setIndex(((next % total) + total) % total)
    },
    [slides.length],
  )

  // Auto-advance every 5s unless the user is hovering / swiping.
  useEffect(() => {
    if (paused) return
    const t = setInterval(() => setIndex((i) => (i + 1) % slides.length), 5000)
    return () => clearInterval(t)
  }, [paused, slides.length])

  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.touches[0].clientX
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return
    const dx = e.changedTouches[0].clientX - touchX.current
    if (Math.abs(dx) > 45) go(index + (dx < 0 ? 1 : -1))
    touchX.current = null
  }

  return (
    <section
      id="home"
      className="hero-section"
      style={{ position: 'relative', minHeight: 680, overflow: 'hidden', background: '#1c1813' }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Horizontally swipable image carousel */}
      <div
        className="hero-track"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          width: `${slides.length * 100}%`,
          transform: `translateX(-${index * (100 / slides.length)}%)`,
          transition: 'transform 0.9s cubic-bezier(0.22,1,0.36,1)',
        }}
      >
        {slides.map((src, i) => (
          <div
            key={i}
            style={{ position: 'relative', width: `${100 / slides.length}%`, height: '100%', flex: '0 0 auto' }}
          >
            <img
              src={src}
              alt=""
              aria-hidden
              {...({ fetchpriority: i === 0 ? 'high' : 'low' } as any)}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                animation: i === index ? 'heroZoom 20s ease-out forwards' : 'none',
                willChange: 'transform',
                pointerEvents: 'none',
              }}
            />
          </div>
        ))}
      </div>

      {/* Elegant gradient overlay for legibility */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(28,24,19,0.55) 0%, rgba(28,24,19,0.25) 35%, rgba(28,24,19,0.65) 100%), radial-gradient(120% 90% at 50% 40%, transparent 40%, rgba(28,24,19,0.5) 100%)',
          pointerEvents: 'none',
        }}
      />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="container"
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          padding: '0 1.5rem',
        }}
      >
        <motion.span variants={item} className="eyebrow">
          {SITE.location.line}
        </motion.span>

        <motion.div variants={item} className="est-badge" style={{ marginTop: '0.9rem' }}>
          Est. <strong>{SITE.brand.since}</strong>
        </motion.div>

        <motion.div
          variants={item}
          className="hero-rating-pill"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.6rem',
            marginTop: '1.1rem',
            padding: '0.5rem 1rem',
            borderRadius: 99,
            background: 'rgba(246, 241, 231, 0.1)',
            border: '1px solid rgba(201, 162, 75, 0.4)',
            backdropFilter: 'blur(8px)',
            color: 'var(--cream)',
            fontSize: '0.8rem',
            letterSpacing: '0.02em',
          }}
        >
          <Stars value={RATING} />
          <span style={{ opacity: 0.85 }}>{RATING} · {REVIEW_COUNT} reviews on Google</span>
        </motion.div>

        <motion.h1
          variants={item}
          style={{ fontSize: 'clamp(2.8rem, 9vw, 7rem)', margin: '1.2rem 0', fontWeight: 600, color: 'var(--cream)' }}
        >
          {SITE.brand.prefix} <span className="gold-text">{SITE.brand.mark}</span> {SITE.brand.suffix}
        </motion.h1>

        <motion.p
          variants={item}
          style={{ maxWidth: 620, color: 'rgba(246,241,231,0.82)', fontSize: 'clamp(1rem, 2vw, 1.25rem)', fontStyle: 'italic', fontFamily: 'var(--font-serif)' }}
        >
          “{CONTACT.tagline}”
        </motion.p>

        <motion.div variants={item} style={{ display: 'flex', gap: '1rem', marginTop: '2.4rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button onClick={() => scrollToId('reservation')} className="btn btn-solid">
            Reserve a Stay
          </button>
          <button onClick={() => scrollToId('rooms')} className="btn">
            Explore Rooms
          </button>
        </motion.div>
      </motion.div>

      <motion.div
        className="scroll-cue"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1.5 }}
        style={{ position: 'absolute', bottom: 34, left: '50%', transform: 'translateX(-50%)' }}
      >
        <span className="label">Scroll</span>
        <span className="scroll-dot" />
      </motion.div>

      {/* Prev / Next controls */}
      <button
        type="button"
        className="hero-nav hero-prev"
        onClick={() => go(index - 1)}
        aria-label="Previous photo"
      >
        ‹
      </button>
      <button
        type="button"
        className="hero-nav hero-next"
        onClick={() => go(index + 1)}
        aria-label="Next photo"
      >
        ›
      </button>

      {/* Dots */}
      <div
        className="hero-dots"
        style={{ position: 'absolute', bottom: 64, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '0.5rem', zIndex: 3 }}
      >
        {slides.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Go to photo ${i + 1}`}
            onClick={() => go(i)}
            style={{
              width: i === index ? 26 : 9,
              height: 9,
              borderRadius: 99,
              border: 'none',
              cursor: 'pointer',
              background: i === index ? 'var(--gold)' : 'rgba(246,241,231,0.45)',
              transition: 'width 0.3s ease, background 0.3s ease',
            }}
          />
        ))}
      </div>
    </section>
  )
}
