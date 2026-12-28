import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { db, COLLECTIONS } from '@/lib/firebase';
import { createNotification } from '@/features/notifications/services/notificationService';

export const PICKUP_NOTE_PRESETS = {
  claimant: [
    'On my way now',
    'Running 10 min late',
    "I've arrived outside",
    'Please message when ready',
  ],
  donor: [
    'Ready for pickup now',
    'Left it at the front porch',
    'Running 5 min behind',
    'Please text when outside',
  ],
};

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

function normalizeNoteDoc(docSnap) {
  const data = docSnap.data() || {};
  return {
    id: docSnap.id,
    ...data,
    createdAt: toIsoDate(data.createdAt),
  };
}

/**
 * Subscribes to short coordination notes for a single active reservation.
 * Scoped strictly to donor & claimant participants via Firestore security rules.
 */
export function subscribePickupNotes(reservationId, userId, onData, onError) {
  if (!reservationId || !userId) {
    onData([]);
    return () => {};
  }

  const q = query(
    collection(db, COLLECTIONS.PICKUP_NOTES),
    where('reservationId', '==', String(reservationId)),
    limit(50)
  );

  return onSnapshot(
    q,
    (snap) => {
      const items = snap.empty
        ? []
        : snap.docs
            .map(normalizeNoteDoc)
            .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      onData(items);
    },
    (err) => {
      onData([]);
      if (onError) onError(err);
    }
  );
}

/**
 * Sends a short coordination note on an active reservation and dispatches
 * a non-blocking in-app notification to the other participant.
 */
export async function sendPickupNote({
  reservation,
  senderUser,
  senderRole,
  text,
}) {
  if (!reservation?.id || !reservation?.listingId) {
    throw new Error('An active reservation is required to send a note.');
  }
  if (!senderUser?.uid) {
    throw new Error('You must be signed in to send a note.');
  }
  if (senderRole !== 'donor' && senderRole !== 'claimant') {
    throw new Error('Invalid participant role.');
  }

  const cleanText = String(text || '').trim().slice(0, 240);
  if (!cleanText) {
    throw new Error('Enter a short note before sending.');
  }

  const senderName = String(
    senderUser.displayName || senderUser.email?.split('@')[0] || 'Neighbor'
  )
    .trim()
    .slice(0, 120);

  const payload = {
    reservationId: String(reservation.id),
    listingId: String(reservation.listingId),
    donorId: String(reservation.donorId),
    claimantId: String(reservation.claimantId),
    senderId: String(senderUser.uid),
    senderName,
    senderRole,
    text: cleanText,
    createdAt: serverTimestamp(),
  };

  let createdRef;
  try {
    createdRef = await addDoc(collection(db, COLLECTIONS.PICKUP_NOTES), payload);
  } catch (err) {
    if (err?.code === 'permission-denied') {
      throw new Error(
        'Quick notes could not be sent yet. Make sure the latest Firestore rules are deployed.'
      );
    }
    throw err;
  }

  const recipientId =
    senderRole === 'donor' ? reservation.claimantId : reservation.donorId;
  const recipientLink = senderRole === 'donor' ? '/my-claims' : '/my-listings';

  if (recipientId && recipientId !== senderUser.uid) {
    createNotification({
      userId: recipientId,
      type: 'reservation',
      eventType: 'pickup_note',
      title: `Pickup note on ${reservation.listingTitle || 'your meal'}`,
      message: `${senderName}: ${cleanText}`,
      link: recipientLink,
      listingId: reservation.listingId,
      reservationId: reservation.id,
    }).catch(() => {});
  }

  return {
    id: createdRef.id,
    ...payload,
    createdAt: new Date().toISOString(),
  };
}
