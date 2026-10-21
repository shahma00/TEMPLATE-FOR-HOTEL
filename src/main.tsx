import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { SITE } from './site.config'
import './index.css'
import './styles-extra.css'
import './portal.css'

// Always open the site at the very top (hero), never restore a previous
// scroll position — fixes the "opens scrolled to the reservation table" glitch.
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual'
}

// ── Apply config-driven SEO / social meta at runtime ────────────────────────
// This lets you rebrand the whole site (title, description, OG tags) by editing
// only src/site.config.ts — no need to touch index.html.
function applySeo() {
  const { seo } = SITE
  const set = (selector: string, attr: string, value: string) => {
    const el = document.head.querySelector(selector) as HTMLElement | null
    if (el) el.setAttribute(attr, value)
  }
  const meta = (name: string, content: string) => {
    let el = document.head.querySelector(`meta[name="${name}"], meta[property="${name}"]`) as HTMLElement | null
    if (!el) {
      el = document.createElement('meta')
      if (name.startsWith('og:') || name.startsWith('twitter:')) el.setAttribute('property', name)
      else el.setAttribute('name', name)
      document.head.appendChild(el)
    }
    el.setAttribute('content', content)
  }

  document.title = seo.title
  set('link[rel="canonical"]', 'href', seo.domain + '/')
  meta('description', seo.description)
  meta('keywords', seo.keywords)
  meta('author', seo.author)
  meta('theme-color', seo.themeColor)
  meta('og:site_name', seo.title)
  meta('og:title', seo.title)
  meta('og:description', seo.description)
  meta('og:url', seo.domain + '/')
  meta('og:image', seo.ogImage)
  meta('twitter:title', seo.title)
  meta('twitter:description', seo.description)
  meta('twitter:image', seo.ogImage)
}

applySeo()

// ── Google Analytics 4 (config-driven; off until SITE.analytics.ga4 is set) ──
if (SITE.analytics.ga4) {
  const gaId = SITE.analytics.ga4
  const s = document.createElement('script')
  s.async = true
  s.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`
  document.head.appendChild(s)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ;(window as any).dataLayer = (window as any).dataLayer || []
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ;(window as any).gtag = function () {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ;(window as any).dataLayer.push(arguments)
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ;(window as any).gtag('js', new Date())
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ;(window as any).gtag('config', gaId)
}

// ── Register the PWA service worker (installable + offline) ──
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
