/**
 * Structured community ecosystem content separated cleanly from UI components.
 * Ready to be connected to admin-managed Firestore collections later.
 *
 * Integrity rules enforced:
 * - No fabricated first-person testimonials or fake partner logos.
 * - Editorial story spotlights clearly explain participation pathways.
 * - Conceptual campaigns are explicitly marked as "Concept" / "Planned".
 * - Scheduled events and published testimonials remain empty until real entries exist.
 */

export const MISSION_THEMES = [
  {
    number: '01',
    title: 'Food Waste',
    description:
      'Edible surplus food from homes, events, and local kitchens often goes unused simply because there is no quick, trustworthy way to pass it on while it is still fresh.',
  },
  {
    number: '02',
    title: 'Food Accessibility',
    description:
      'Connecting available meals with neighbors and community organizations helps bridge everyday gaps with dignity, clear labeling, and free pickup.',
  },
  {
    number: '03',
    title: 'Community Action',
    description:
      'Individuals, restaurants, volunteers, and NGOs each hold a piece of the solution. Local coordination turns everyday kindness into a dependable habit.',
  },
];

/**
 * Curated editorial spotlights showing how different groups participate.
 * Clearly labeled as "Editorial Overview" — replace with published stories from Firestore when available.
 */
export const STORY_SPOTLIGHTS = [
  {
    id: 'spotlight-donors',
    category: 'Donor Perspective',
    contentType: 'Editorial Overview',
    title: 'Turning Everyday Surplus Into a Shared Meal',
    excerpt:
      'From home-cooked trays after family gatherings to unsold bakery loaves at closing time, donors keep wholesome food circulating safely inside their own neighborhood.',
    contributor: 'Households, Kitchens & Cafes',
    image: '/images/story-neighbors-sharing.jpg',
    alt: 'Two neighbors exchanging home-cooked meals in sealed glass containers on a sunlit porch',
    href: '/donate',
    ctaLabel: 'Share a Meal',
  },
  {
    id: 'spotlight-volunteers',
    category: 'Volunteer Pathway',
    contentType: 'Editorial Overview',
    title: 'People Who Keep Local Handoffs Moving',
    excerpt:
      'Community helpers support food awareness, neighborhood drives, and coordination between local kitchens and families who benefit from timely pickups.',
    contributor: 'Local Community Volunteers',
    image: '/images/volunteer-food-drive.jpg',
    alt: 'Diverse volunteers packing fresh produce and kraft meal boxes around a sunlit wooden table',
    href: '/volunteer',
    ctaLabel: 'Volunteer With Us',
  },
  {
    id: 'spotlight-organizations',
    category: 'Community Organizations',
    contentType: 'Editorial Overview',
    title: 'Strengthening Neighborhood Food Networks',
    excerpt:
      'Community kitchens, pantries, and partner NGOs extend the reach of surplus food sharing through structured pickup windows and responsible safety practices.',
    contributor: 'NGOs & Community Kitchens',
    image: '/images/about-community-kitchen.jpg',
    alt: 'Community kitchen team smiling while packing labeled meal containers and fresh vegetable crates',
    href: '/partners',
    ctaLabel: 'Partner With Us',
  },
];

/**
 * Real consented testimonials array.
 * Intentionally empty until verified participant testimonials are collected with consent.
 * Shape: { id, name, role, organization, location, quote, photoUrl }
 */
export const PUBLISHED_TESTIMONIALS = [];

export const VOLUNTEER_OPPORTUNITIES = [
  {
    title: 'Food Collection & Handoff',
    description:
      'Help coordinate scheduled pickups between generous donors and local families or community pantries.',
  },
  {
    title: 'Neighborhood Donation Drives',
    description:
      'Assist with setting up, sorting, and packing wholesome pantry items and fresh produce during drives.',
  },
  {
    title: 'Food Safety Awareness',
    description:
      'Share practical storage, allergen labeling, and waste-reduction guidance within local groups.',
  },
  {
    title: 'Partner & NGO Coordination',
    description:
      'Support communication with cafes, bakeries, campuses, and neighborhood organizations joining ShareAPlate.',
  },
];

export const PARTNER_TYPES = [
  'Restaurants',
  'Hotels & Catering',
  'Cafes & Bakeries',
  'NGOs & Food Banks',
  'Community Kitchens',
  'Educational Institutions',
  'Corporate Organizations',
  'Local Community Groups',
];

export const PARTNER_BENEFITS = [
  {
    title: 'Simple Surplus Posting',
    description:
      'List safe surplus trays or produce in minutes with clear quantity, dietary notes, and pickup windows.',
  },
  {
    title: 'Privacy-First Coordination',
    description:
      'Exact pickup details stay hidden until you explicitly accept a pickup request, verified with a handover code.',
  },
  {
    title: 'Clear Impact Visibility',
    description:
      'Track completed handoffs, estimated weight diverted from waste, and monthly community sharing activity.',
  },
];

/**
 * Conceptual / planned campaigns.
 * Explicitly labeled "Concept" so visitors never confuse planned ideas with launched campaigns.
 */
export const CAMPAIGN_CONCEPTS = [
  {
    id: 'save-every-meal',
    title: 'Save Every Meal',
    purpose: 'Household Waste Awareness',
    status: 'Concept',
    accent: 'olive',
    description:
      'A practical guide and community pledge encouraging households to plan portions, store produce carefully, and share wholesome leftovers early.',
  },
  {
    id: 'feed-your-neighbour',
    title: 'Feed Your Neighbour',
    purpose: 'Local Meal Sharing',
    status: 'Concept',
    accent: 'gold',
    description:
      'An initiative designed to make passing along an extra home-cooked dish on the same block feel simple, respectful, and routine.',
  },
  {
    id: 'weekend-food-drive',
    title: 'Weekend Food Drive',
    purpose: 'Community Pantry Support',
    status: 'Planned',
    accent: 'navy',
    description:
      'Coordinated weekend collection windows where neighbors can bring sealed pantry staples and fresh produce to local community hubs.',
  },
  {
    id: 'zero-food-waste-challenge',
    title: 'Zero Food Waste Challenge',
    purpose: 'Sustainability Learning',
    status: 'Concept',
    accent: 'terracotta',
    description:
      'A seven-day kitchen awareness series helping individuals spot where edible food goes unused and turn habits into savings.',
  },
  {
    id: 'festival-food-sharing',
    title: 'Festival Food Sharing',
    purpose: 'Event Surplus Redistribution',
    status: 'Planned',
    accent: 'gold',
    description:
      'Responsible surplus planning around community gatherings, celebrations, and workshops so untouched prepared food finds a table.',
  },
  {
    id: 'community-kitchen-initiatives',
    title: 'Community Kitchen Collaboration',
    purpose: 'Partner Redistribution',
    status: 'Planned',
    accent: 'olive',
    description:
      'Connecting local caterers and community kitchens to coordinate verified bulk pickups before food loses freshness.',
  },
];

/**
 * Scheduled real-world events.
 * Intentionally empty until verified events are scheduled and published by admins.
 * Shape: { id, title, date, time, location, organizer, description, imageUrl, registrationUrl }
 */
export const SCHEDULED_EVENTS = [];
