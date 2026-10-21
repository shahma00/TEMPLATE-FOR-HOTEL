// Generates a branded Open Graph / social-share image (1200x630) that includes
// the GR monogram logo, hotel name and tagline on a luxury dark background.
// Run: node scripts/gen-og-image.mjs
import sharp from 'sharp'

const W = 1200
const H = 630

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#211c15"/>
      <stop offset="0.55" stop-color="#1c1813"/>
      <stop offset="1" stop-color="#0f0d0a"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.32" r="0.7">
      <stop offset="0" stop-color="#c9a24b" stop-opacity="0.18"/>
      <stop offset="1" stop-color="#c9a24b" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e6cf94"/>
      <stop offset="1" stop-color="#b08d4f"/>
    </linearGradient>
  </defs>

  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>

  <!-- thin gold frame -->
  <rect x="28" y="28" width="${W - 56}" height="${H - 56}" rx="18"
        fill="none" stroke="#c9a24b" stroke-opacity="0.35" stroke-width="2"/>

  <!-- BRAND LOGO (hero) — larger GR monogram, centered -->
  <g transform="translate(600 250)">
    <rect x="-130" y="-166" width="260" height="332" rx="20" fill="#ffffff"/>
    <rect x="-130" y="-166" width="260" height="332" rx="20" fill="none"
          stroke="url(#gold)" stroke-width="3"/>
    <text x="0" y="58" font-family="Georgia, 'Cormorant Garamond', serif" font-size="210"
          font-weight="700" fill="#c9a24b" text-anchor="middle" letter-spacing="-6">GR</text>
  </g>

  <!-- Hotel name -->
  <text x="600" y="468" font-family="'Jost', 'Helvetica Neue', Arial, sans-serif"
        font-size="44" font-weight="700" letter-spacing="7" fill="#f6f1e7"
        text-anchor="middle">HOTEL TEMPLATE</text>

  <!-- gold divider -->
  <rect x="510" y="490" width="180" height="3" rx="1.5" fill="url(#gold)"/>

  <!-- tagline -->
  <text x="600" y="534" font-family="'Cormorant Garamond', Georgia, serif"
        font-size="28" font-style="italic" fill="#c9a86a"
        text-anchor="middle">Your Premier Destination for Luxury &amp; Comfort</text>

  <!-- location -->
  <text x="600" y="572" font-family="'Jost', Arial, sans-serif"
        font-size="19" letter-spacing="3" fill="#b9ad97"
        text-anchor="middle">YOUR CITY · YOUR STATE · YOUR COUNTRY</text>
</svg>`

await sharp(Buffer.from(svg)).png({ quality: 100 }).toFile('public/og-image.png')
console.log('Wrote public/og-image.png (1200x630)')
