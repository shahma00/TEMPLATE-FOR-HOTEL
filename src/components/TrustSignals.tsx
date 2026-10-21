import { motion } from 'framer-motion'
import Reveal from './Reveal'
import { SITE } from '../site.config'

/* A compact "trusted by" credibility band: real review-platform ratings,
   guests-served count, awards and a Google Maps link. All values are
   owner-editable in src/site.config.ts (SITE.trust) and render statically
   so they never block on a slow network. */
export default function TrustSignals() {
  const { trust } = SITE
  const g = trust.guestsServed.toLocaleString('en-IN')

  const platforms = [
    {
      name: 'Google',
      score: trust.ratings.google.score,
      count: trust.ratings.google.count,
      url: trust.ratings.google.url,
      color: '#4285F4',
      badge: 'G',
    },
    {
      name: 'Tripadvisor',
      score: trust.ratings.tripadvisor.score,
      count: trust.ratings.tripadvisor.count,
      url: trust.ratings.tripadvisor.url,
      color: '#34E0A1',
      badge: 'TA',
    },
    {
      name: 'Booking.com',
      score: trust.ratings.booking.score,
      count: trust.ratings.booking.count,
      url: trust.ratings.booking.url,
      color: '#003580',
      badge: 'B',
    },
  ]

  return (
    <section className="trust-band" aria-label="Guest ratings and trust signals">
      <div className="container">
        <Reveal>
          <div className="trust-inner">
            {/* Guests served + awards */}
            <div className="trust-block trust-served">
              <div className="trust-served-num">{g}+</div>
              <div className="trust-served-label">Guests served</div>
              <div className="trust-awards" aria-label="Awards">
                {trust.awards.map((a) => (
                  <span key={a.label} className="trust-award">
                    <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden>
                      <path d="M12 2l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.8 6.1 20.8l1.2-6.6L2.5 9l6.6-.9z" />
                    </svg>
                    {a.label} · {a.source}
                  </span>
                ))}
              </div>
            </div>

            {/* Review platform ratings */}
            <div className="trust-ratings">
              {platforms.map((p, i) => (
                <motion.a
                  key={p.name}
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  className="trust-rating"
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  aria-label={`${p.name} rating ${p.score} from ${p.count} reviews`}
                >
                  <span className="trust-badge" style={{ background: p.color }}>{p.badge}</span>
                  <span className="trust-rating-meta">
                    <span className="trust-rating-score">{p.score}</span>
                    <span className="trust-rating-name">{p.name}</span>
                  </span>
                  <span className="trust-rating-count">{p.count.toLocaleString('en-IN')} reviews</span>
                </motion.a>
              ))}
            </div>

            {/* Map link */}
            <a className="trust-map" href={trust.mapsUrl} target="_blank" rel="noreferrer">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
                <path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11Z" strokeLinejoin="round" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              <span>View on Google Maps</span>
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
