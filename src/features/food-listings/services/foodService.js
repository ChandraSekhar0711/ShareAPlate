import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, COLLECTIONS } from '@/lib/firebase';
import { encodeGeohash } from '@/features/discovery/services/geohashService';
import { LISTING_STATUS } from '../constants/foodCategories';

const STORAGE_KEY = 'shareaplate_food_listings_v1';

export const INITIAL_FOOD_LISTINGS = [
  {
    id: 'listing-1',
    title: 'Homemade Roasted Tomato & Basil Pasta',
    description:
      'Four sealed glass containers of fresh penne pasta tossed with slow-roasted cherry tomatoes, olive oil, and garden basil. Prepared this morning in a smoke-free kitchen.',
    category: 'prepared-meals',
    servings: 6,
    weightLbs: 4.5,
    bestBefore: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
    pickupAddress: '214 Oakwood Ave, Front Porch Cooler',
    neighborhood: 'Maple Heights',
    contactInfo: 'elena.patel@example.org',
    dietaryTags: ['Vegetarian', 'Nut-Free'],
    imageUrl: '/images/food-homemade-pasta.jpg',
    status: LISTING_STATUS.AVAILABLE,
    donorId: 'demo-donor-1',
    donorName: 'Elena Patel',
    donorVerified: true,
    coordinates: { lat: 37.7795, lng: -122.4235 },
    geohash: encodeGeohash(37.7795, -122.4235),
    createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
  },
  {
    id: 'listing-2',
    title: 'Organic Produce & Sourdough Bakery Basket',
    description:
      'Surplus morning harvest from our community garden paired with two crusty country sourdough loaves from Hearth & Grain Cafe. Crisp apples, kale, tomatoes, and citrus.',
    category: 'fresh-produce',
    servings: 10,
    weightLbs: 9.2,
    bestBefore: new Date(Date.now() + 20 * 60 * 60 * 1000).toISOString(),
    pickupAddress: '88 Market St, Community Sharing Table',
    neighborhood: 'Downtown District',
    contactInfo: 'james@hearthgrain.org',
    dietaryTags: ['Vegan', 'Dairy-Free', 'Nut-Free'],
    imageUrl: '/images/food-fresh-produce.jpg',
    status: LISTING_STATUS.AVAILABLE,
    donorId: 'demo-donor-2',
    donorName: 'James Chen',
    donorVerified: true,
    coordinates: { lat: 37.7742, lng: -122.4162 },
    geohash: encodeGeohash(37.7742, -122.4162),
    createdAt: new Date(Date.now() - 95 * 60 * 1000).toISOString(),
  },
  {
    id: 'listing-3',
    title: 'Warm Red Lentil & Spinach Soup Pots',
    description:
      'Slow-simmered spiced red lentil soup packed in BPA-free quart containers. Mild seasoning, high protein, ideal for families or busy students.',
    category: 'vegetarian',
    servings: 8,
    weightLbs: 6.0,
    bestBefore: new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString(),
    pickupAddress: '410 Cedar Plaza, Lobby Desk',
    neighborhood: 'University District',
    contactInfo: 'aisha.m@riversideaid.org',
    dietaryTags: ['Vegan', 'Gluten-Free', 'Dairy-Free'],
    imageUrl: '/images/hero-community-table.jpg',
    status: LISTING_STATUS.AVAILABLE,
    donorId: 'demo-donor-3',
    donorName: 'Aisha Morales',
    donorVerified: true,
    coordinates: { lat: 37.7689, lng: -122.4291 },
    geohash: encodeGeohash(37.7689, -122.4291),
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'listing-4',
    title: 'Community Kitchen Vegetable Curry Trays',
    description:
      'Six sealed aluminum meal trays of organic seasonal vegetable curry and steamed jasmine rice left over from our noon volunteer prep session.',
    category: 'prepared-meals',
    servings: 12,
    weightLbs: 11.4,
    bestBefore: new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString(),
    pickupAddress: '125 Riverfront Way, Kitchen Side Door',
    neighborhood: 'Riverside',
    contactInfo: 'kitchen@communityharvest.org',
    dietaryTags: ['Vegetarian', 'Gluten-Free'],
    imageUrl: '/images/about-community-kitchen.jpg',
    status: LISTING_STATUS.RESERVED,
    donorId: 'demo-donor-4',
    donorName: 'Community Harvest Kitchen',
    donorVerified: true,
    coordinates: { lat: 37.7838, lng: -122.4095 },
    geohash: encodeGeohash(37.7838, -122.4095),
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
];

function readLocalListings() {
  if (typeof window === 'undefined') return INITIAL_FOOD_LISTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_FOOD_LISTINGS));
      return INITIAL_FOOD_LISTINGS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_FOOD_LISTINGS;
  } catch {
    return INITIAL_FOOD_LISTINGS;
  }
}

function writeLocalListings(listings) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(listings));
  } catch {
    // Ignore storage quota errors
  }
}

function normalizeListingDoc(item) {
  const data = item.data();
  return {
    id: item.id,
    ...data,
    createdAt:
      typeof data.createdAt?.toDate === 'function'
        ? data.createdAt.toDate().toISOString()
        : data.createdAt || new Date().toISOString(),
  };
}

function sortByNewest(items) {
  return [...items].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function fetchFoodListings() {
  const local = readLocalListings();
  try {
    const q = query(collection(db, COLLECTIONS.FOOD_LISTINGS), limit(100));
    const snap = await getDocs(q);
    if (snap.empty) return local;
    const remote = sortByNewest(snap.docs.map(normalizeListingDoc));
    return [...remote, ...local.filter((l) => !remote.some((r) => r.id === l.id))];
  } catch {
    return local;
  }
}

export function subscribeFoodListings(onData, onError) {
  const q = query(collection(db, COLLECTIONS.FOOD_LISTINGS), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const local = readLocalListings();
      if (snap.empty) {
        onData(local);
        return;
      }
      const remote = sortByNewest(snap.docs.map(normalizeListingDoc));
      const merged = [
        ...remote,
        ...local.filter((l) => !remote.some((r) => r.id === l.id)),
      ];
      onData(merged);
    },
    (err) => {
      onData(readLocalListings());
      if (onError) onError(err);
    }
  );
}

export async function createFoodListing(payload, currentUser) {
  const coords = {
    lat: Number(payload.coordinates?.lat) || 0,
    lng: Number(payload.coordinates?.lng) || 0,
  };
  const servings = Number(payload.servings) || 1;
  const weightLbs =
    Number(payload.weightLbs) || Math.max(1, Math.round(servings * 0.75 * 10) / 10);

  const firestoreRecord = {
    title: String(payload.title || '').trim(),
    description: String(payload.description || '').trim(),
    category: String(payload.category || 'prepared-meals'),
    servings,
    weightLbs,
    bestBefore: payload.bestBefore || new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
    pickupAddress: String(payload.pickupAddress || '').trim(),
    neighborhood: String(payload.neighborhood || 'Local Community').trim(),
    coordinates: coords,
    geohash: encodeGeohash(coords.lat, coords.lng, 7),
    dietaryTags: Array.isArray(payload.dietaryTags) ? payload.dietaryTags : [],
    imageUrl: payload.imageUrl || '/images/food-homemade-pasta.jpg',
    status: LISTING_STATUS.AVAILABLE,
    donorId: currentUser?.uid || 'local-user',
    donorName:
      currentUser?.displayName ||
      currentUser?.email?.split('@')[0] ||
      'Neighborhood Donor',
  };

  let createdId = `listing-${Date.now()}`;
  try {
    if (currentUser?.uid) {
      const docRef = await addDoc(collection(db, COLLECTIONS.FOOD_LISTINGS), {
        ...firestoreRecord,
        createdAt: serverTimestamp(),
      });
      createdId = docRef.id;
    }
  } catch {
    // Fallback to local persistence when Firestore rules disallow writes
  }

  const finalRecord = {
    ...firestoreRecord,
    contactInfo: payload.contactInfo || currentUser?.email || '',
    donorVerified: Boolean(currentUser),
    createdAt: new Date().toISOString(),
    id: createdId,
  };
  const updated = [finalRecord, ...readLocalListings()];
  writeLocalListings(updated);
  return finalRecord;
}

export async function updateFoodListingStatus(listingId, status) {
  try {
    await updateDoc(doc(db, COLLECTIONS.FOOD_LISTINGS, listingId), { status });
  } catch {
    // Update local copy regardless
  }
  const updated = readLocalListings().map((item) =>
    item.id === listingId ? { ...item, status } : item
  );
  writeLocalListings(updated);
  return updated;
}

export async function deleteFoodListing(listingId) {
  try {
    await deleteDoc(doc(db, COLLECTIONS.FOOD_LISTINGS, listingId));
  } catch {
    // Remove local copy regardless
  }
  const updated = readLocalListings().filter((item) => item.id !== listingId);
  writeLocalListings(updated);
  return updated;
}
