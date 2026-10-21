// Local preview server for the PRODUCTION build (dist/) that also serves the
// Netlify `verify-price` function locally. This lets us test the real built
// site (with the strict CSP and server-side price verification) without
// needing `netlify dev` (which runs Vite dev mode and trips the CSP on its
// inline React-refresh preamble).
//
// Usage:  node scripts/local-preview.mjs   →  http://localhost:4173

import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

const DIST = path.resolve('dist')
const PORT = 4173

// ── Mirror of netlify/functions/verify-price.ts pricing logic ──────────────
const ROOM_PRICES = { deluxe: 1600, executive: 1800, presidential: 2200 }
const PROMOS = { GRVIP15: 0.15, STAY5: 0.05 }
const TIER_DISCOUNT = { Silver: 0.05, Gold: 0.1, Platinum: 0.15 }
const HOSTEL_GST = 0.05
const SERVICE_GST = 0.07625
const PEAK = [['2026-07-08','2026-07-12',0.35],['2026-08-01','2026-08-20',0.3],['2026-10-01','2026-10-10',0.25],['2026-12-20','2027-01-05',0.4]]
const SURGE = new Set(['2026-07-09','2026-07-10','2026-08-15','2026-08-16','2026-12-25','2026-12-31','2027-01-01'])
const DEAL = new Set(['2026-07-14','2026-07-21','2026-07-28','2026-08-04','2026-08-11','2026-08-18'])
const parseISO = (s) => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d) }
const eachDate = (a,b) => { const o=[]; let c=parseISO(a); const e=parseISO(b); while(c<e){ o.push(c.toISOString().slice(0,10)); c=new Date(c.getTime()+86400000) } return o }
const inW = (d,s,e) => d>=s && d<=e
function nightly(base, date){ const dt=parseISO(date); const dow=dt.getDay(); let f=1; if(dow===5||dow===6)f+=0.12; if(SURGE.has(date))f+=0.6; if(DEAL.has(date))f-=0.1; for(const[s,e,p]of PEAK){if(inW(date,s,e)){f+=p;break}} return Math.round((base*f)/10)*10 }
function computeTotal({roomType,checkIn,checkOut,rooms,promo,memberTier}){
  const base = ROOM_PRICES[roomType]; if(!base) return {error:'Unknown room type'}
  if(!checkIn||!checkOut) return {error:'Missing dates'}
  const dates = eachDate(checkIn,checkOut); if(!dates.length) return {error:'Invalid date range'}
  const r = Math.max(1, Math.min(20, Math.floor(rooms||1)))
  const baseRate = dates.reduce((s,d)=>s+nightly(base,d),0)
  const gross = baseRate*r
  const pk = (promo||'').trim().toUpperCase()
  const promoDisc = PROMOS[pk]!=null ? gross*PROMOS[pk] : 0
  const memberDisc = memberTier && TIER_DISCOUNT[memberTier]!=null ? gross*TIER_DISCOUNT[memberTier] : 0
  const discount = Math.round(promoDisc+memberDisc)
  const taxable = Math.round(gross-discount)
  const h1 = Math.round(baseRate*HOSTEL_GST), s1 = Math.round(baseRate*SERVICE_GST)
  const taxes = (h1+s1)*r
  return { total: taxable+taxes, roomRate: gross, taxes, nights: dates.length }
}

const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.webp':'image/webp', '.xml':'application/xml', '.ico':'image/x-icon', '.txt':'text/plain' }

const server = http.createServer((req, res) => {
  // Netlify function shim
  if (req.url.startsWith('/.netlify/functions/verify-price')) {
    let body = ''
    req.on('data', (c) => (body += c))
    req.on('end', () => {
      let input = {}
      try { input = body ? JSON.parse(body) : {} } catch {}
      const result = computeTotal(input)
      if ('error' in result) { res.writeHead(400, {'Content-Type':'application/json'}); return res.end(JSON.stringify(result)) }
      const payload = JSON.stringify({ ...result, ts: Date.now() })
      const signature = crypto.createHmac('sha256', process.env.PRICE_SIGNING_KEY || 'dev-only-insecure-signing-key-change-me').update(payload).digest('hex').slice(0,32)
      res.writeHead(200, {'Content-Type':'application/json', 'Cache-Control':'no-store'})
      res.end(JSON.stringify({ ...result, signature }))
    })
    return
  }
  // Static file serving from dist
  let urlPath = decodeURIComponent(req.url.split('?')[0])
  if (urlPath === '/') urlPath = '/index.html'
  let filePath = path.join(DIST, urlPath)
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    // SPA fallback
    filePath = path.join(DIST, 'index.html')
  }
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found') }
    const ext = path.extname(filePath)
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' })
    res.end(data)
  })
})

server.listen(PORT, () => console.log(`Local preview (prod build + verify-price) → http://localhost:${PORT}`))
