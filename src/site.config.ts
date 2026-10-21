// ============================================================================
//  SITE CONFIG  —  THE ONLY FILE YOU NEED TO EDIT TO REBRAND THIS TEMPLATE
// ----------------------------------------------------------------------------
//  Every hotel-specific value (name, logo, location, contact, SEO, analytics)
//  lives here. Components read from this file, so you can re-skin the entire
//  site for a new client by editing just this one file.
//
//  After editing, run `npm run dev` to preview and `npm run build` to ship.
// ============================================================================

export const SITE = {
  // ── Brand / Logo ────────────────────────────────────────────────────────
  // 👉 EDIT THESE to rebrand. The logo reads as: {prefix} {mark} {suffix}
  brand: {
    name: 'Hotel Vishnu Vihar', // full, formal name
    prefix: 'HOTEL', // first word of the logo (e.g. "HOTEL")
    mark: 'VISHNU VIHAR', // monogram shown in the circular logo badge
    suffix: 'GAYA', // emphasised trailing word (e.g. "INTERNATIONAL")
    tagline: 'A Tranquil Stay in the Pilgrim City of Gaya',
    since: 2005, // founding year (used for "Est." badge + years of excellence)
  },

  // ── Location ─────────────────────────────────────────────────────────────
  location: {
    city: 'Gaya',
    state: 'Bihar',
    country: 'India',
    line: 'Gaya · Bihar · India', // hero eyebrow (used verbatim)
    heartOf: 'the heart of Gaya', // e.g. "in the heart of Your City"
  },

  // ── Contact details (used across the site) ───────────────────────────────
  contact: {
    address: 'Behind Circuit House, Chanakyapuri Colony, Housing Board Colony, Gaya, Bihar 823001',
    phone: '+91-631 222 0000',
    phone2: '+91-631 222 0001',
    whatsapp: '919835000000', // digits only — no "+", used for wa.me links
    email: 'info@hotelvishnuvihar.com',
    maps: 'https://maps.app.goo.gl/hotelvishnuvihar',
    mapsEmbed:
      'https://www.google.com/maps?q=Hotel+Vishnu+Vihar+Gaya&output=embed',
  },

  // ── Google reviews ───────────────────────────────────────────────────────
  rating: 4.2,
  reviewCount: 2262,
  googleReviewsUrl: 'https://www.google.com/maps/place/?q=Hotel+Vishnu+Vihar+Gaya',

  // ── SEO / social meta ────────────────────────────────────────────────────
  seo: {
    domain: 'https://hotelvishnuvihar.com', // canonical + og:url base — live production host
    title: 'Hotel Vishnu Vihar — Comfortable Stay in Gaya, Bihar',
    description:
      'Hotel Vishnu Vihar — a tranquil, comfortable hotel in Gaya, Bihar. Spacious AC rooms, on-site multi-cuisine restaurant, banquet halls & free parking. Close to Vishnupad Temple & Gaya Junction. Rated 4.2/5 by 2,200+ guests.',
    keywords:
      'hotel Gaya, hotels in Gaya Bihar, Hotel Vishnu Vihar Gaya, rooms near Vishnupad Temple, stay near Gaya Junction, banquet hall Gaya, wedding venue Gaya, best hotel Gaya Bihar, budget hotel Gaya, AC rooms Gaya, Bodhgaya stay, pilgrimage hotel Gaya',
    author: 'Hotel Vishnu Vihar',
    ogImage: 'https://hotelvishnuvihar.com/og-image.png',
    themeColor: '#1c1813',
  },

  // ── Analytics ─────────────────────────────────────────────────────────────
  // GoatCounter — privacy-friendly, cookie-free. Leave `goatcounter: ''` to
  // keep analytics DISABLED (no third-party requests are made). Set it to your
  // project code (the part before `.goatcounter.com`) to enable.
  analytics: {
    goatcounter: '', // e.g. "myhotel" → https://myhotel.goatcounter.com/count
    // Google Analytics 4 — leave blank ("") to keep disabled.
    // Get your ID from analytics.google.com (starts with "G-").
    ga4: '', // e.g. "G-XXXXXXXXXX"
  },

  // ── Search Console / site verification ──────────────────────────────────
  // Paste the token from Google Search Console (the content of the
  // <meta name="google-site-verification" ...> tag) to claim the site. Leave
  // blank ("") until you have it — the meta tag stays empty and harmless.
  verification: {
    google: '', // e.g. "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8"
  },

  // ── Booking backend ──────────────────────────────────────────────────────
  // Bookings are emailed to you via Formspree (free tier: 50 submissions/mo).
  // Create a form at formspree.io, then paste its ID below (the part after
  // "formspree.io/f/"). Leave blank ("") to disable server submission (the
  // guest still gets a confirmation + WhatsApp handoff).
  booking: {
    formspreeId: '', // e.g. "xleqnabc" — leave "" to disable server email
    // Set TRUE when deployed on Netlify (the verify-price function runs there,
    // so prices are server-verified and tamper-proof). Set FALSE for pure
    // static hosts like Surge where no server function exists — the client
    // pricing engine is trusted instead (booking still works, but a local
    // tamperer can't be stopped without a server).
    serverVerify: true,
    // ── Online payments (Razorpay) ────────────────────────────────────────
    // The checkout flow is currently a SECURE PROTOTYPE: it simulates the
    // Razorpay order/verify steps so the UI is fully clickable, but NO real
    // money is charged. To go live:
    //   1. Create a Razorpay account → get your Key ID (publishable) + Secret.
    //   2. Put the SECRET in a server env var (RAZORPAY_SECRET) — never ship
    //      it to the browser. The Key ID below is safe to expose.
    //   3. Set `live: false` for test mode (uses Razorpay's test cards) and
    //      flip to `live: true` only after end-to-end testing.
    //   4. Replace razorpayCreateOrder/razorpayVerify in src/lib/booking.ts
    //      with real calls to a Netlify Function that uses the secret.
    razorpay: {
      enabled: false, // ← flip to true once real keys + server function exist
      keyId: '', // publishable Key ID, e.g. "rzp_test_xxxxxxxxxxxx"
      live: false, // false = test mode (no real charges)
    },
  },

  // ── Default WhatsApp message (##website is replaced at runtime) ──────────
  whatsappMessage: 'Hii, I am interested in one of your service. ##website',

  // ── Social profiles (footer + sameAs) ───────────────────────────────────
  social: {
    facebook: 'https://www.facebook.com/hotelvishnuvihar',
    instagram: 'https://www.instagram.com/hotelvishnuvihar',
    youtube: 'https://www.youtube.com/',
    tripadvisor: 'https://www.tripadvisor.in/',
  },

  // ── Trust signals (owner-editable; shown in the "Trusted by" band) ──────
  // Update the numbers/links to match the hotel's real profiles. These are
  // displayed as static credibility badges — no API calls, so they always
  // render even if a network is slow.
  trust: {
    guestsServed: 100000, // approximate total guests hosted to date
    awards: [
      { label: 'Travellers’ Choice', source: 'Tripadvisor' },
      { label: 'Certificate of Excellence', source: 'Tripadvisor' },
    ],
    ratings: {
      google: { score: 4.2, count: 2262, url: 'https://www.google.com/maps/place/?q=Hotel+Vishnu+Vihar+Gaya' },
      tripadvisor: { score: 4.0, count: 424, url: 'https://www.tripadvisor.in/' },
      booking: { score: 8.0, count: 545, url: 'https://www.booking.com/' },
    },
    mapsUrl: 'https://maps.app.goo.gl/hotelvishnuvihar',
  },

  // ── Owner admin console ────────────────────────────────────────────────
  // (Prototype auth stored in localStorage; replace with Supabase roles to
  // go fully live.)
  //
  // SECURITY: the password is NEVER stored in plaintext in the bundle. Only a
  // SHA-256 hash is shipped, and login compares the hash of what you type.
  // To set your own password, run:
  //   node -e "console.log(require('crypto').createHash('sha256').update('YOURPASSWORD').digest('hex'))"
  // and paste the result into passwordHash. Leave `password` blank/empty.
  admin: {
    email: 'admin@hotelvishnuvihar.com', // ← owner's admin email
    password: '', // ← not used at runtime; kept for reference only
    // SHA-256 of the owner password (generated via the node command in the
    // comment above). Default password set at build time: "VvGaya@74b29973!8f91"
    // — CHANGE THIS before going live by running the node command and pasting
    // the new hash here.
    passwordHash: '20d24635f57f6e36e5be6a473fee5b5067b65d646edfb797ffd329369876ce36',
  },
}

// Build a wa.me deep link with an encoded message.
export function whatsappLink(message: string = SITE.whatsappMessage): string {
  return `https://wa.me/${SITE.contact.whatsapp}?text=` + encodeURIComponent(message)
}
