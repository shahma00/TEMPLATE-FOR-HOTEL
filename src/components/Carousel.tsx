import { useRef, useState, useCallback, type ReactNode, type Ref, type UIEvent } from 'react'

/**
 * Wraps a horizontal-scroll container with tinted, blurry arrow buttons
 * (mobile only). Arrows auto-hide at the start/end of the scroll range.
 */
export default function Carousel({
  children,
}: {
  children: (scrollRef: Ref<HTMLDivElement>, onScroll: (e: UIEvent<HTMLDivElement>) => void) => ReactNode
}) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  const update = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setAtStart(el.scrollLeft <= 2)
    setAtEnd(el.scrollLeft >= max - 2)
  }, [])

  const go = (dir: number) => {
    const el = scrollRef.current
    if (!el) return
    el.scrollBy({ left: dir * Math.round(el.clientWidth * 0.8), behavior: 'smooth' })
  }

  return (
    <div className="carousel-wrap">
      <button
        type="button"
        className={`carousel-arrow left${atStart ? ' hidden' : ''}`}
        onClick={() => go(-1)}
        aria-label="Scroll left"
        tabIndex={-1}
      >
        ‹
      </button>
      {children(scrollRef, update)}
      <button
        type="button"
        className={`carousel-arrow right${atEnd ? ' hidden' : ''}`}
        onClick={() => go(1)}
        aria-label="Scroll right"
        tabIndex={-1}
      >
        ›
      </button>
    </div>
  )
}
