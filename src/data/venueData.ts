export const VENUE_INFO = {
  name: 'Red Square Villas',
  shortTagline: 'Natural Fresh Food, 3rd Floor Skybar & Boutique Stay',
  addressLine: 'Kangundo Rd, Nairobi',
  landmarkLine: 'Towards Njiru near Kayole Junction · Adjacent to Headquarters Villas',
  hoursSummary: 'Open 24 Hours · Hotel Check-in from 14:00',
  primaryPhoneDisplay: '0745 230 209',
  primaryPhoneTel: '+254745230209',
  secondaryPhoneDisplay: '0743 501 684',
  secondaryPhoneTel: '+254743501684',
  googleRating: '4.1',
  googleReviewCount: '1,136',
  facebookFollowers: '5.6K+',
  instagramHandle: '@redsquarevillas',
  typicalStay: '30 min – 4 hr dining & lounge stay',
  mapsSearchUrl: 'https://www.google.com/maps/search/?api=1&query=Red+Square+Villas+Kangundo+Rd+Nairobi',
  wazeUrl: 'https://www.waze.com/live-map/directions?q=Red%20Square%20Villas%20Kangundo%20Rd%20Nairobi',
} as const;

export const VENUE_IMAGES = {
  heroSkybar: '/assets/aistudio/WhatsApp_Image_2026-12-13_at_11.41.04__1__7d2e4914.jpeg',
  nyamaChoma: '/assets/aistudio/WhatsApp_Image_2026-12-13_at_11.41.04_02313170.jpeg',
  vipLounge: '/assets/aistudio/WhatsApp_Image_2026-12-13_at_11.41.03_c753a2f1.jpeg',
  guestSuite: '/assets/aistudio/WhatsApp_Image_2026-12-13_at_11.41.04__3__d9e36dc8.jpeg',
  gardenDining: '/assets/aistudio/WhatsApp_Image_2026-12-13_at_11.41.04__2__16869d08.jpeg',
} as const;

export interface DiningCategoryItem {
  id: string;
  name: string;
  category: 'choma' | 'kitchen' | 'drinks';
  categoryLabel: string;
  description: string;
  servingNote: string;
}

export const DINING_OFFERINGS: DiningCategoryItem[] = [
  {
    id: 'mbuzi-choma',
    name: 'Charcoal Mbuzi Choma',
    category: 'choma',
    categoryLabel: 'Nyama Choma Grill',
    description:
      'Tender cuts of goat roasted slowly over glowing hardwood charcoal, sliced to order with sea salt, lime, and house-made kachumbari.',
    servingNote: 'Quarter, Half & Full Kg Boards',
  },
  {
    id: 'kuku-choma',
    name: 'Spiced Kuku Choma',
    category: 'choma',
    categoryLabel: 'Nyama Choma Grill',
    description:
      'Flame-grilled whole or half chicken marinated in fresh Kenyan herbs, garlic, and citrus for smoky, crisp-skinned sharing.',
    servingNote: 'Served with Ugali, Mukimo or Chips',
  },
  {
    id: 'all-you-can-eat',
    name: 'All-You-Can-Eat & Family Platters',
    category: 'kitchen',
    categoryLabel: 'Kitchen & Platters',
    description:
      'Generous natural and fresh dishes built for family tables, group celebrations, and long weekend lunches in a warm, welcoming setup.',
    servingNote: 'Indoor Dining · Garden Patio · Private Dining Room',
  },
  {
    id: 'wet-fry-greens',
    name: 'Natural Fresh Kitchen Classics',
    category: 'kitchen',
    categoryLabel: 'Kitchen & Platters',
    description:
      'Freshly prepared Kenyan mains, sautéed seasonal greens, traditional stews, and hearty platters cooked from scratch throughout the day and night.',
    servingNote: 'Prepared Fresh 24/7',
  },
  {
    id: 'happy-hour-bites',
    name: 'Happy-Hour Grill Bites',
    category: 'drinks',
    categoryLabel: 'Drinks & Happy Hour',
    description:
      'Sizzling grill skewers, platters, and bar bites paired with happy-hour specials for after-work meetups along Kangundo Road.',
    servingNote: 'Daily Happy-Hour Dining',
  },
  {
    id: 'chilled-bar-menu',
    name: 'Chilled Beers, Spirits & Fresh Juices',
    category: 'drinks',
    categoryLabel: 'Drinks & Happy Hour',
    description:
      'Ice-cold local & imported lagers, top-shelf spirits, signature bar mixes, and fresh-pressed juices served at your table or rooftop.',
    servingNote: 'Full Bar · Bottle Service',
  },
];

export interface NightlifeScheduleItem {
  id: string;
  title: string;
  tag: 'rhumba' | 'dj' | 'sports';
  tagLabel: string;
  cadence: string;
  description: string;
  space: string;
}

export const NIGHTLIFE_PROGRAMMING: NightlifeScheduleItem[] = [
  {
    id: 'rhumba-nights',
    title: 'Rhumba & Live Music Nights',
    tag: 'rhumba',
    tagLabel: 'Rhumba & Live',
    cadence: 'Weekly Evening Sessions',
    description:
      'Smooth classic Rhumba rhythms, live acoustic performances, and soulful vibes where friends and families settle in for an unhurried evening.',
    space: 'Main Lounge & 3rd Floor Skybar',
  },
  {
    id: 'dj-themed-nights',
    title: 'Resident DJ Sets & Themed Parties',
    tag: 'dj',
    tagLabel: 'DJ & Themed',
    cadence: 'Friday & Saturday · Late Night',
    description:
      'Curated Nairobi DJ lineups spinning Afrobeats, Amapiano, Gengetone, and timeless throwbacks with full VIP lounge bottle service.',
    space: '3rd Floor Rooftop & VIP Booths',
  },
  {
    id: 'matchday-screens',
    title: 'Football Watch Parties on Big Screens',
    tag: 'sports',
    tagLabel: 'Matchday Screens',
    cadence: 'Live Matchdays · Premier League & UCL',
    description:
      'High-definition big screens across the bar and outdoor deck, pairing live matchday atmosphere with sizzling choma platters and cold drinks.',
    space: 'Bar Deck & Outdoor Terrace',
  },
  {
    id: 'private-vip',
    title: 'VIP Lounges & Private Dining Gatherings',
    tag: 'dj',
    tagLabel: 'DJ & Themed',
    cadence: 'By Reservation · 24/7 Availability',
    description:
      'Dedicated private dining room and plush VIP booths ideal for birthdays, family dinners, and celebratory group nights.',
    space: 'VIP Wing & Private Dining Room',
  },
];

export interface RoomTier {
  id: string;
  name: string;
  occupancy: string;
  highlights: string[];
  description: string;
  checkInNote: string;
}

export const ROOM_TIERS: RoomTier[] = [
  {
    id: 'standard-villa-room',
    name: 'Standard Villa Guest Room',
    occupancy: '1 – 2 Guests',
    highlights: ['Free High-Speed Wi-Fi', 'Free Secure Parking', 'Check-in from 14:00'],
    description:
      'Clean, quiet, thoughtfully furnished guest room designed for restful overnight stays, transit stopovers, or weekend retreats away from traffic.',
    checkInNote: '24/7 Reception Desk',
  },
  {
    id: 'deluxe-villa-suite',
    name: 'Deluxe Villa Suite',
    occupancy: '2 Guests · Extra Lounge Space',
    highlights: ['King Bedding & Lounge Seating', 'Free Wi-Fi & Room Service', 'Direct Skybar & Restaurant Access'],
    description:
      'Spacious suite with warm walnut finishes, crisp linens, and direct access to 24-hour natural fresh dining and 3rd floor rooftop evening vibes.',
    checkInNote: 'Check-in from 14:00',
  },
  {
    id: 'family-stay-package',
    name: 'Family-Friendly Villa Stay',
    occupancy: '2 – 4 Guests · Family Setup',
    highlights: ['Adjoining Comfort Layout', 'Family Dining Access', 'Free On-Site Parking'],
    description:
      'Tailored for visiting families seeking a safe, welcoming compound with hearty fresh meals, attentive cheerful staff, and calm resting quarters.',
    checkInNote: 'Flexible Group Inquiries',
  },
];

export const POPULAR_HOURS_WINDOWS = [
  { label: 'Morning', window: '08:00 – 11:30', vibe: 'Quiet · Fresh Breakfast & Coffee', level: 25 },
  { label: 'Midday Lunch', window: '12:00 – 15:30', vibe: 'Steady · Family Dining & Check-ins from 14:00', level: 58 },
  { label: 'Happy Hour', window: '16:30 – 19:30', vibe: 'Lively · Choma Grill & Sundowners', level: 78 },
  { label: 'Peak Night', window: '20:00 – 01:00', vibe: 'Vibrant · Skybar, DJ Sets & Matchdays (up to 15 min wait)', level: 92 },
  { label: 'Late Night', window: '01:00 – 07:30', vibe: 'Open 24/7 · Late Grill & Overnight Guests', level: 35 },
];

export const GUEST_TESTIMONIALS = [
  {
    author: 'Red Square Villas Hospitality Promise',
    context: 'Property Note · Kangundo Rd, Nairobi',
    quote:
      'Known as the center of all natural and fresh food, the place with a family-based setup. Our hotelier services are exemplary, and our staff are cheerful and accommodating.',
  },
  {
    author: 'Nairobi Community Vibe',
    context: '4.1 Rating · 1,136 Google Reviews',
    quote:
      'Karibu Red Square Villas — good food, great service, clean aesthetics, and a team always ready to host you proper. From the 3rd floor rooftop skybar to the choma grill, you feel right at home.',
  },
];
