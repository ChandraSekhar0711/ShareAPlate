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
  where,
} from 'firebase/firestore';
import { db, COLLECTIONS } from '@/lib/firebase';
import { encodeGeohash } from '@/features/discovery/services/geohashService';
import { LISTING_STATUS } from '../constants/foodCategories';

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
  const q = query(collection(db, COLLECTIONS.FOOD_LISTINGS), limit(200));
  const snap = await getDocs(q);
  if (snap.empty) return [];
  return sortByNewest(snap.docs.map(normalizeListingDoc));
}

export function subscribeFoodListings(onData, onError) {
  const q = query(collection(db, COLLECTIONS.FOOD_LISTINGS), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData([]);
        return;
      }
      onData(sortByNewest(snap.docs.map(normalizeListingDoc)));
    },
    (err) => {
      if (err?.code !== 'permission-denied') {
        console.warn('Error subscribing to food listings:', err?.message || err);
      }
      onData([]);
      if (onError) onError(err);
    }
  );
}

export async function createFoodListing(payload, currentUser) {
  if (!currentUser?.uid) {
    throw new Error('You must be signed in to post a food listing.');
  }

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
    neighborhood: String(payload.neighborhood || '').trim(),
    coordinates: coords,
    geohash: encodeGeohash(coords.lat, coords.lng, 7),
    dietaryTags: Array.isArray(payload.dietaryTags) ? payload.dietaryTags : [],
    imageUrl: payload.imageUrl || '/images/food-homemade-pasta.jpg',
    status: LISTING_STATUS.AVAILABLE,
    donorId: currentUser.uid,
    donorName:
      currentUser.displayName ||
      currentUser.email?.split('@')[0] ||
      'Neighborhood Donor',
    contactInfo: String(payload.contactInfo || currentUser.email || '').trim(),
  };

  const docRef = await addDoc(collection(db, COLLECTIONS.FOOD_LISTINGS), {
    ...firestoreRecord,
    createdAt: serverTimestamp(),
  });

  return {
    id: docRef.id,
    ...firestoreRecord,
    createdAt: new Date().toISOString(),
  };
}

export async function updateFoodListingStatus(listingId, status) {
  if (!listingId) return;

  await updateDoc(doc(db, COLLECTIONS.FOOD_LISTINGS, listingId), { status });

  if (status === LISTING_STATUS.COMPLETED) {
    try {
      const q = query(
        collection(db, COLLECTIONS.RESERVATIONS),
        where('listingId', '==', listingId),
        limit(20)
      );
      const snap = await getDocs(q);
      await Promise.all(
        snap.docs
          .filter((docSnap) => docSnap.data()?.status === 'confirmed')
          .map((docSnap) => updateDoc(docSnap.ref, { status: 'picked_up' }))
      );
    } catch {
      // Non-blocking sync when donor updates listing directly
    }
  }
}

export async function deleteFoodListing(listingId) {
  if (!listingId) return;
  await deleteDoc(doc(db, COLLECTIONS.FOOD_LISTINGS, listingId));
}
