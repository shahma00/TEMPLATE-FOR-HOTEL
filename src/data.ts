import { SITE, whatsappLink } from './site.config'

// ── Re-export brand config so components can import everything from data.ts ──
export const CONTACT = {
  name: SITE.brand.name,
  tagline: SITE.brand.tagline,
  address: SITE.contact.address,
  phone: SITE.contact.phone,
  phone2: SITE.contact.phone2,
  whatsapp: SITE.contact.whatsapp,
  email: SITE.contact.email,
  maps: SITE.contact.maps,
}

export const WHATSAPP_LINK = whatsappLink()

// Google rating + review count (keep these in sync with your real Google Business Profile)
export const RATING = SITE.rating
export const REVIEW_COUNT = SITE.reviewCount

export const GOOGLE_REVIEWS_URL = SITE.googleReviewsUrl

export const BOOKING_PLATFORMS = [
  {
    name: 'MakeMyTrip',
    desc: 'Book Hotel Vishnu Vihar on MakeMyTrip',
    url: 'https://www.makemytrip.com/hotels/hotel_vishnu_vihar-details-gaya.html',
    color: '#ffd24d',
  },
  {
    name: 'Goibibo',
    desc: 'Best price guarantee on rooms',
    url: 'https://www.goibibo.com/hotels/',
    color: '#3db4e8',
  },
  {
    name: 'Tripadvisor',
    desc: 'Read traveller reviews & ratings',
    url: 'https://www.tripadvisor.in/',
    color: '#34e0a1',
  },
  {
    name: 'Google Reviews',
    desc: 'See what guests say on Google',
    url: GOOGLE_REVIEWS_URL,
    color: '#ea4335',
  },
]

const A = '/optimized/'
const OPT = '/optimized/'
// Local fallback poster (used until the production hero video is uploaded)
export const HERO_POSTER = A + 'hero-1.webp'
export const HERO_VIDEO = A + 'hero.mp4'
export const ABOUT_IMAGE = A + 'hero-1.webp'

// Swipeable hero image carousel (real Hotel Vishnu Vihar photos from MakeMyTrip)
export const HERO_SLIDES = [
  A + 'hero-1.webp',
  A + 'hero-2.webp',
  OPT + 'gallery-2-opt.webp',
]

export const ROOMS = [
  {
    id: 'deluxe',
    name: 'Executive Room AC',
    price: '₹2,729',
    guests: 2,
    size: '280 sq.ft',
    desc: 'Spacious, air-conditioned room with a king bed, study corner and modern furnishings — ideal for pilgrims and business travellers alike.',
    features: ['King Bed', 'Smart TV', 'Free Wi-Fi', 'Room Service', 'Work Desk'],
    image: OPT + 'rooms/deluxe-opt.webp',
  },
  {
    id: 'executive',
    name: 'Premium Room — Garden View AC',
    price: '₹2,985',
    guests: 3,
    size: '280 sq.ft',
    desc: 'Bright, airy room overlooking our lush garden lawn, with a king bed and all the comforts of a relaxed stay.',
    features: ['Garden View', 'King Bed', 'Air Conditioning', 'In-room Dining', 'Daily Housekeeping'],
    image: OPT + 'rooms/suite-opt.webp',
  },
  {
    id: 'presidential',
    name: 'Presidential Suite with Bathtub AC',
    price: '₹6,732',
    guests: 4,
    size: '500 sq.ft',
    desc: 'Our grand two-bedroom suite with a bathtub, temple view and premium amenities — perfect for families and special occasions.',
    features: ['2 Bedrooms', 'Bathtub', 'Temple View', 'Telephone', '24x7 Concierge'],
    image: OPT + 'rooms/quad2-opt.webp',
  },
]

export const EVENTS = [
  {
    id: 'wedding',
    title: 'Wedding',
    desc: 'Celebrate your dream wedding in our elegant and spacious venue.',
    image: OPT + 'event-wedding.jpg',
  },
  {
    id: 'birthday',
    title: 'Birthday Party',
    desc: 'Host an unforgettable birthday party with our exceptional event services.',
    image: OPT + 'event-birthday.jpg',
  },
  {
    id: 'meeting',
    title: 'Meetings & Conferences',
    desc: 'Conduct successful meetings and conferences in our state-of-the-art facilities.',
    image: OPT + 'event-meeting.jpg',
  },
  {
    id: 'anniversary',
    title: 'Anniversary Party',
    desc: 'Mark your anniversary with a memorable celebration in our beautiful hall.',
    image: OPT + 'event-anniversary.jpg',
  },
  {
    id: 'engagement',
    title: 'Engagement Party',
    desc: 'Celebrate your engagement with elegance and style in our stunning venue.',
    image: OPT + 'event-engagement.jpg',
  },
  {
    id: 'celebration',
    title: 'Celebration',
    desc: 'Host unforgettable celebrations with our exquisite event services.',
    image: OPT + 'event-celebration.jpg',
  },
]

export const GALLERY = [
  OPT + 'gallery-jd-1.webp',
  OPT + 'gallery-jd-2.webp',
  OPT + 'gallery-jd-3.webp',
  OPT + 'gallery-jd-4.webp',
  OPT + 'gallery-jd-5.webp',
  OPT + 'rooms/deluxe-opt.webp',
  OPT + 'rooms/suite-opt.webp',
  OPT + 'rooms/quad2-opt.webp',
  OPT + 'rooms/room-1-opt.webp',
  OPT + 'rooms/room-2-opt.webp',
  OPT + 'gallery-1-opt.webp',
  OPT + 'gallery-2-opt.webp',
  OPT + 'gallery-3-opt.webp',
  OPT + 'gallery-4-opt.webp',
  OPT + 'gallery-5-opt.webp',
  OPT + 'gallery-6-opt.webp',
]

export const BENEFITS = [
  { title: 'Exclusive Member Rates', desc: 'Unlock privileged pricing reserved only for our rewards members.' },
  { title: 'Special Offer on Stay & Dining', desc: 'Curated packages that blend luxurious stays with fine dining.' },
  { title: 'Banquet / Celebration Offers', desc: 'Make every gathering royal with our celebration packages.' },
]

export const AMENITIES = [
  { icon: '📶', title: 'Free Wi-Fi', desc: 'Complimentary high-speed Wi-Fi across all rooms & public areas.' },
  { icon: '🍽', title: 'Multi-Cuisine Restaurant', desc: 'On-site restaurant serving Indian, Chinese & continental dishes.' },
  { icon: '🅿', title: 'Free Parking', desc: 'Secure on-site parking for cars and coaches.' },
  { icon: '🛎', title: '24/7 Front Desk', desc: 'Round-the-clock reception and personalised service.' },
  { icon: '🥂', title: 'Banquet & Lawn', desc: 'Function halls and a large garden lawn for weddings & events.' },
  { icon: '☕', title: 'In-Room Dining', desc: 'Round-the-clock room service, whenever you desire.' },
  { icon: '❄', title: 'Air-Conditioned', desc: 'Climate-controlled comfort in every room and lounge.' },
  { icon: '🧺', title: 'Laundry Service', desc: 'Same-day laundry and dry-cleaning on request.' },
  { icon: '🔒', title: '24/7 Security', desc: 'CCTV-monitored premises with trained security staff.' },
  { icon: '🚖', title: 'Travel Desk', desc: 'Taxi, airport/station transfers & local pilgrimage tours.' },
  { icon: '🛗', title: 'Elevator / Lift', desc: 'Easy access to all floors for elderly and specially-abled guests.' },
  { icon: '🔌', title: 'Power Backup', desc: 'Uninterrupted stay with full power backup.' },
]

export const BOOKING_MENU = [
  {
    id: 'stay',
    title: 'Room Stay',
    tagline: 'Luxury accommodation',
    desc: 'Deluxe, Executive & Presidential suites with 24/7 concierge.',
    icon: '🛏',
  },
  {
    id: 'event',
    title: 'Event / Banquet',
    tagline: 'Celebrations & conferences',
    desc: 'Weddings, birthdays, meetings & more in regal venues.',
    icon: '🥂',
  },
] as const

const W = '/optimized/place-'
export const ATTRACTIONS = [
  {
    id: 'attraction-1',
    title: 'Vishnupad Temple',
    desc: 'Ancient temple on the Falgu river with a footprint said to be Lord Vishnu’s — Gaya’s most sacred pilgrimage site.',
    distance: '3 km · Gaya',
    image: W + 'vishnupad.webp',
  },
  {
    id: 'attraction-2',
    title: 'Mahabodhi Temple',
    desc: 'UNESCO World Heritage site where Lord Buddha attained enlightenment — the spiritual heart of nearby Bodhgaya.',
    distance: '15 km · Bodhgaya',
    image: W + 'mahabodhi.webp',
  },
  {
    id: 'attraction-3',
    title: 'The Great Buddha Statue',
    desc: 'A towering 25-metre stone statue of the Buddha, consecrated in 1989, near the Mahabodhi Temple complex.',
    distance: '15 km · Bodhgaya',
    image: W + 'buddha.webp',
  },
  {
    id: 'attraction-4',
    title: 'Mangla Gauri Temple',
    desc: 'One of the 18 Maha Shakti Peethas, dedicated to Goddess Sati, set on a hill with carved reliefs and city views.',
    distance: '4 km · Gaya',
    image: W + 'mangla.webp',
  },
  {
    id: 'attraction-5',
    title: 'Gaya Junction Railway Station',
    desc: 'The main rail gateway to Gaya, just 2 km away — making the hotel ideal for transit and pilgrimage stays.',
    distance: '2 km · Gaya',
    image: W + 'gayajn.webp',
  },
  {
    id: 'attraction-6',
    title: 'Bodhgaya Temple Complex',
    desc: 'The serene temple complex of Bodhgaya, centred on the Mahabodhi Temple and surrounded by monasteries from across the world.',
    distance: '15 km · Bodhgaya',
    image: W + 'museum.webp',
  },
]

export const FAQS = [
  { q: 'What are the check-in and check-out times?', a: 'Check-in is from 12:00 PM and check-out is until 12:00 PM. Early check-in or late check-out can be arranged on request, subject to availability and may incur a charge.' },
  { q: 'Do you offer airport or station transfers?', a: 'Yes. Our travel desk arranges pick-up and drop from Gaya Junction railway station (2 km) and Gaya Airport. Just let us know your arrival details.' },
  { q: 'Is breakfast included with the room?', a: 'Complimentary breakfast is included with most room bookings, served at our on-site multi-cuisine restaurant with Indian, Chinese and continental options.' },
  { q: 'Can I host a wedding or event at the hotel?', a: 'Absolutely. We have function halls and a large garden lawn for weddings, birthdays, anniversaries and corporate events. Tap “Enquire” on any event to chat with our team on WhatsApp.' },
  { q: 'What is your cancellation policy?', a: 'Free cancellation is available up to check-in on most plans. Cancellations within 48 hours may be charged for one night. Group and event bookings follow a separate policy shared at confirmation.' },
  { q: 'Are children and extra beds allowed?', a: 'Children of all ages are welcome. One child under 6 stays free using existing bedding. Extra beds and cribs are available on request at a nominal charge.' },
  { q: 'Is parking available?', a: 'Yes, we provide secure free on-site parking for cars and coaches, monitored by CCTV and security staff round the clock.' },
  { q: 'Do you accept online payment?', a: 'We accept UPI, all major cards, and net-banking. A advance confirmation can be paid online; the balance is settled at check-out.' },
]
