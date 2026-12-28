import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { db, COLLECTIONS } from '@/lib/firebase';

function toIsoDate(value) {
  if (!value) return new Date().toISOString();
  if (typeof value?.toDate === 'function') {
    return value.toDate().toISOString();
  }
  if (typeof value === 'number') {
    return new Date(value).toISOString();
  }
  return String(value);
}

function normalizeRatingDoc(docSnap) {
  const data = docSnap.data() || {};
  return {
    id: docSnap.id,
    ...data,
    createdAt: toIsoDate(data.createdAt),
  };
}

export function buildRatingDocId(reservationId, raterId) {
  return `${String(reservationId)}_${String(raterId)}`;
}

/**
 * Submits an immutable 1-5 star feedback rating with optional short note
 * for a completed pickup reservation.
 */
export async function submitPickupRating({
  reservation,
  raterUser,
  raterRole,
  score,
  note = '',
}) {
  if (!reservation?.id || !reservation?.listingId) {
    throw new Error('A completed reservation is required to submit feedback.');
  }
  if (!raterUser?.uid) {
    throw new Error('You must be signed in to submit a rating.');
  }
  if (raterRole !== 'donor' && raterRole !== 'claimant') {
    throw new Error('Invalid participant role for rating.');
  }

  const parsedScore = Math.round(Number(score));
  if (!Number.isInteger(parsedScore) || parsedScore < 1 || parsedScore > 5) {
    throw new Error('Please select a star rating from 1 to 5.');
  }

  const isDonor = raterRole === 'donor';
  const rateeId = isDonor ? reservation.claimantId : reservation.donorId;
  const rateeName = String(
    isDonor
      ? reservation.claimantName || 'Neighbor'
      : reservation.donorName || 'Community Donor'
  )
    .trim()
    .slice(0, 120);

  if (!rateeId || rateeId === raterUser.uid) {
    throw new Error('Cannot submit a rating for yourself.');
  }

  const raterName = String(
    raterUser.displayName || raterUser.email?.split('@')[0] || 'Community Member'
  )
    .trim()
    .slice(0, 120);
  const cleanNote = String(note || '').trim().slice(0, 280);
  const listingTitle = String(reservation.listingTitle || 'Shared Meal')
    .trim()
    .slice(0, 160);

  const ratingId = buildRatingDocId(reservation.id, raterUser.uid);
  const payload = {
    reservationId: String(reservation.id),
    listingId: String(reservation.listingId),
    listingTitle,
    raterId: String(raterUser.uid),
    raterName,
    raterRole,
    rateeId: String(rateeId),
    rateeName,
    score: parsedScore,
    note: cleanNote,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, COLLECTIONS.RATINGS, ratingId), payload);
  } catch (err) {
    if (err?.code === 'permission-denied') {
      throw new Error(
        'Ratings could not be saved yet. Make sure the latest Firestore rules are deployed.'
      );
    }
    throw err;
  }

  return {
    id: ratingId,
    ...payload,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Subscribes to ratings authored by the signed-in user so UI can show
 * submitted badges and prevent duplicate prompts.
 */
export function subscribeRatingsAuthoredByUser(userId, onData, onError) {
  if (!userId) {
    onData([]);
    return () => {};
  }

  const q = query(
    collection(db, COLLECTIONS.RATINGS),
    where('raterId', '==', userId),
    limit(150)
  );

  return onSnapshot(
    q,
    (snap) => {
      const items = snap.empty ? [] : snap.docs.map(normalizeRatingDoc);
      onData(items);
    },
    (err) => {
      onData([]);
      if (onError) onError(err);
    }
  );
}

/**
 * Subscribes to ratings received by a user (for profile reputation summary).
 */
export function subscribeRatingsReceivedByUser(userId, onData, onError) {
  if (!userId) {
    onData([]);
    return () => {};
  }

  const q = query(
    collection(db, COLLECTIONS.RATINGS),
    where('rateeId', '==', userId),
    limit(150)
  );

  return onSnapshot(
    q,
    (snap) => {
      const items = snap.empty
        ? []
        : snap.docs
            .map(normalizeRatingDoc)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      onData(items);
    },
    (err) => {
      onData([]);
      if (onError) onError(err);
    }
  );
}

export function calculateAverageRating(ratings = []) {
  if (!Array.isArray(ratings) || ratings.length === 0) {
    return { average: 0, count: 0 };
  }
  const sum = ratings.reduce((acc, item) => acc + (Number(item?.score) || 0), 0);
  return {
    average: Math.round((sum / ratings.length) * 10) / 10,
    count: ratings.length,
  };
}
