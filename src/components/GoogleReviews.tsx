import { motion } from 'framer-motion'
import Reveal from './Reveal'
import Carousel from './Carousel'
import { GOOGLE_REVIEWS_URL, CONTACT, RATING, REVIEW_COUNT } from '../data'

const REVIEWS = [
  {
    name: 'Uday T.',
    rating: 5,
    text: 'Stay was very good along with location, facilities, safety and delicious food. Overall it was a very pleasant stay. Staff behaviour was excellent.',
  },
  {
    name: 'Hemant J.',
    rating: 5,
    text: 'Great place to stay complemented by good food. The place is very open and airy with a large lawn to relax. Courteous and helpful staff.',
  },
  {
    name: 'Rifat E.',
    rating: 4,
    text: 'Good space for parking, staff are well mannered, and the food is delicious. Convenient location close to the main attractions.',
  },
  {
    name: 'Dilip S.',
    rating: 4,
    text: 'Nice room, good tasty food. The hotel is well located and easy to reach from the railway station.',
  },
  {
    name: 'Manoj K. P.',
    rating: 5,
    text: 'Located in a peaceful ambience with a garden full of beautiful flowers. The staff is very cooperative and the food served was very good and homely.',
  },
  {
    name: 'Shalu B.',
    rating: 5,
    text: 'The location is in a prime area, rooms are clean, quick service, food is good. I would recommend Hotel Vishnu Vihar.',
  },
]

function StarsSummary({ n }: { n: number }) {
  return (
    <div style={{ display: 'flex', gap: '0.12rem', color: 'var(--gold)', fontSize: '1.05rem' }} aria-label={`${n} out of 5 stars`}>
      {'★'.repeat(n)}
      <span style={{ color: 'var(--line)' }}>{'★'.repeat(5 - n)}</span>
    </div>
  )
}

export default function GoogleReviews() {
  return (
    <section id="reviews" className="section">
      <div className="container">
        <Reveal>
          <span className="eyebrow">Guest Experiences</span>
          <h2 style={{ fontSize: 'clamp(2rem, 4.5vw, 3.4rem)', margin: '1rem 0' }}>
            Loved by travellers on <span className="gold-text">Google</span>
          </h2>
          <div className="divider" />
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', margin: '0.5rem 0 1rem' }}>
            <span style={{ fontFamily: 'var(--font-serif)', fontSize: '2.4rem', color: 'var(--ink)', lineHeight: 1 }}>{RATING}</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
              <StarsSummary n={Math.round(RATING)} />
              <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>{REVIEW_COUNT}+ reviews on Google</span>
            </div>
          </div>
          <p style={{ color: 'var(--muted)', maxWidth: 560 }}>
            Real stories from guests who stayed with us. Read all reviews and ratings on Google.
          </p>
        </Reveal>

        <Carousel>
          {(scrollRef, onScroll) => (
            <div
              ref={scrollRef}
              onScroll={onScroll}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: '1.6rem',
                marginTop: '2.8rem',
              }}
            >
              {REVIEWS.map((r, i) => (
                <Reveal key={r.name} delay={i}>
                  <motion.article
                    whileHover={{ y: -6 }}
                    transition={{ duration: 0.5 }}
                    style={{
                      border: '1px solid var(--line)',
                      borderRadius: 8,
                      padding: '1.8rem',
                      background: '#fffdf8',
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.9rem',
                      boxShadow: 'var(--shadow)',
                    }}
                  >
                    <div style={{ display: 'flex', gap: '0.15rem', color: 'var(--gold)', fontSize: '1.1rem' }}>
                      {'★'.repeat(r.rating)}
                      <span style={{ color: 'var(--line)' }}>{'★'.repeat(5 - r.rating)}</span>
                    </div>
                    <p style={{ color: 'var(--ink)', fontStyle: 'italic', fontFamily: 'var(--font-serif)', fontSize: '1.05rem' }}>
                      “{r.text}”
                    </p>
                    <span style={{ marginTop: 'auto', color: 'var(--gold-deep)', fontSize: '0.85rem', letterSpacing: '0.05em' }}>
                      — {r.name}
                    </span>
                  </motion.article>
                </Reveal>
              ))}
            </div>
          )}
        </Carousel>

        <Reveal delay={1}>
          <div
            style={{
              marginTop: '2.8rem',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '1rem',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderTop: '1px solid var(--line)',
              paddingTop: '2rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ fontFamily: 'var(--font-serif)', fontSize: '2.4rem', fontWeight: 700, color: 'var(--gold-deep)' }}>{RATING}</span>
              <div>
                <Stars value={RATING} />
                <div style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>{REVIEW_COUNT} reviews on Google</div>
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem' }}>
              <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noreferrer" className="btn btn-solid">
                View All Google Reviews
              </a>
              <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noreferrer" className="btn" aria-label="Leave a review on Google">
                ★ Rate us on Google
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* Renders 5 stars with half-star support (e.g. 4.5 → 4 full + 1 half) */
function Stars({ value }: { value: number }) {
  const full = Math.floor(value)
  const half = value - full >= 0.5
  const empty = 5 - full - (half ? 1 : 0)
  return (
    <div
      style={{ color: 'var(--gold)', letterSpacing: '0.1em', display: 'inline-flex', alignItems: 'center' }}
      aria-label={`${value} out of 5 stars`}
    >
      <span>{'★'.repeat(full)}</span>
      {half && (
        <span style={{ position: 'relative', display: 'inline-block', width: '1em' }}>
          <span style={{ color: 'var(--line)', position: 'absolute', left: 0, top: 0 }}>★</span>
          <span style={{ position: 'relative', width: '0.5em', overflow: 'hidden', display: 'inline-block' }}>★</span>
        </span>
      )}
      <span style={{ color: 'var(--line)' }}>{'★'.repeat(empty)}</span>
    </div>
  )
}
