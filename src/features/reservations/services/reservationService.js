import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { db, COLLECTIONS } from '@/lib/firebase';
import {
  canTransitionListingStatus,
  canTransitionReservationStatus,
  isReservationAccepted,
  isReservationPending,
  isReservationTerminal,
  LISTING_STATUS,
  RESERVATION_EXPIRY_MINUTES,
  RESERVATION_STATUS,
} from '@/features/food-listings/constants/foodCategories';
import { parseBestBeforeMs } from '@/features/food-listings/utils/listingExpiry';
import { createNotification } from '@/features/notifications/services/notificationService';
import { syncPublicCommunityStats } from '@/features/food-listings/services/foodService';

function toIsoTimestamp(value) {
  if (!value) return null;
  if (typeof value?.toDate === 'function') {
    return value.toDate().toISOString();
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function normalizeReservationDoc(item) {
  const data = item.data();
  return {
    id: item.id,
    requestId: data.requestId || item.id,
    ...data,
    createdAt: toIsoTimestamp(data.createdAt) || new Date().toISOString(),
    updatedAt: toIsoTimestamp(data.updatedAt),
    acceptedAt: toIsoTimestamp(data.acceptedAt || data.pickupConfirmedAt),
    pickedUpAt: toIsoTimestamp(data.pickedUpAt),
    completedAt: toIsoTimestamp(data.completedAt),
    cancelledAt: toIsoTimestamp(data.cancelledAt),
    rejectedAt: toIsoTimestamp(data.rejectedAt),
    expiredAt: toIsoTimestamp(data.expiredAt),
    expiresAt: toIsoTimestamp(data.expiresAt),
  };
}

export function isReservationExpired(reservation, nowMs = Date.now()) {
  if (!reservation) return false;
  if (reservation.status === RESERVATION_STATUS.EXPIRED) return true;
  if (isReservationTerminal(reservation.status)) return false;
  if (reservation.status === RESERVATION_STATUS.PICKED_UP) return false;

  const expiresIso = toIsoTimestamp(reservation.expiresAt);
  if (!expiresIso) return false;
  return new Date(expiresIso).getTime() <= nowMs;
}

function computeExpiryIso(bestBefore, minutes = RESERVATION_EXPIRY_MINUTES) {
  const now = Date.now();
  const defaultExpiry = now + minutes * 60 * 1000;
  if (!bestBefore) {
    return new Date(defaultExpiry).toISOString();
  }
  const bestBeforeMs = new Date(bestBefore).getTime();
  if (Number.isNaN(bestBeforeMs)) {
    return new Date(defaultExpiry).toISOString();
  }
  // Cap at bestBefore if earlier, while guaranteeing at least a 15-minute minimum window
  const minExpiry = now + 15 * 60 * 1000;
  return new Date(Math.max(minExpiry, Math.min(defaultExpiry, bestBeforeMs))).toISOString();
}

function generatePickupCode() {
  return `SAP-${Math.floor(1000 + Math.random() * 9000)}`;
}

async function resolveTargetReservationId(listingId, preferredReservationId = null) {
  if (preferredReservationId) return preferredReservationId;
  if (!listingId) return null;

  // Legacy fallback only when activeReservationId is missing on an older listing doc
  const q = query(
    collection(db, COLLECTIONS.RESERVATIONS),
    where('listingId', '==', listingId),
    limit(25)
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;

  const active = snap.docs
    .map(normalizeReservationDoc)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .find((item) => !isReservationTerminal(item.status));

  return active?.id || null;
}

export async function fetchReservations(user) {
  if (!user?.uid) return [];

  const q = query(
    collection(db, COLLECTIONS.RESERVATIONS),
    where('claimantId', '==', user.uid),
    limit(100)
  );
  const snap = await getDocs(q);
  if (snap.empty) return [];

  return snap.docs
    .map(normalizeReservationDoc)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function subscribeReservations(userId, onData, onError) {
  if (!userId) {
    onData([]);
    return () => {};
  }

  const q = query(
    collection(db, COLLECTIONS.RESERVATIONS),
    where('claimantId', '==', userId),
    limit(100)
  );

  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData([]);
        return;
      }
      const remote = snap.docs
        .map(normalizeReservationDoc)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      onData(remote);
    },
    (err) => {
      if (err?.code !== 'permission-denied') {
        console.warn('Error subscribing to reservations:', err?.message || err);
      }
      onData([]);
      if (onError) onError(err);
    }
  );
}

export function subscribeDonorReservations(userId, onData, onError) {
  if (!userId) {
    onData([]);
    return () => {};
  }

  const q = query(
    collection(db, COLLECTIONS.RESERVATIONS),
    where('donorId', '==', userId),
    limit(100)
  );

  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData([]);
        return;
      }
      const remote = snap.docs
        .map(normalizeReservationDoc)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      onData(remote);
    },
    (err) => {
      if (err?.code !== 'permission-denied') {
        console.warn('Error subscribing to donor reservations:', err?.message || err);
      }
      onData([]);
      if (onError) onError(err);
    }
  );
}

export function assertListingClaimableInTx(liveListing, listingId, claimantUid, nowMs = Date.now()) {
  if (!liveListing) {
    throw new Error('This food listing no longer exists.');
  }
  if (liveListing.donorId === claimantUid) {
    throw new Error('You cannot claim your own food listing.');
  }
  if (liveListing.status === LISTING_STATUS.EXPIRED) {
    throw new Error('This food listing has expired and can no longer be claimed.');
  }
  if (
    liveListing.status !== LISTING_STATUS.AVAILABLE ||
    liveListing.activeReservationId ||
    liveListing.claimedById
  ) {
    throw new Error(
      'This food listing has already been claimed by another neighbor.'
    );
  }
  if (!canTransitionListingStatus(liveListing.status, LISTING_STATUS.RESERVED)) {
    throw new Error('This listing is not currently open for pickup requests.');
  }

  const bestBeforeMs = parseBestBeforeMs(
    liveListing.bestBefore ?? liveListing.bestBeforeTimestamp
  );
  if (bestBeforeMs === null) {
    console.warn(
      '[Claim] Listing has missing or invalid bestBefore:',
      listingId,
      liveListing.bestBefore ?? null
    );
    throw new Error(
      'This food listing does not have a valid expiry time and cannot be claimed.'
    );
  }
  if (bestBeforeMs <= nowMs) {
    throw new Error('This food listing has expired and can no longer be claimed.');
  }
}

/**
 * Step 1 – Atomic Food Claiming:
 * Runs a Firestore transaction so concurrent users cannot claim the same listing.
 * Creates a brand-new unique reservation document and updates listing -> reserved.
 * Exact pickup address remains hidden on the reservation until the donor accepts.
 */
export async function claimFoodListing(listing, user, claimantProfile = null) {
  if (!user?.uid) {
    throw new Error('Please sign in to claim a food listing.');
  }
  if (!listing?.id) {
    throw new Error('Invalid food listing.');
  }
  if (listing?.donorId && listing.donorId === user.uid) {
    throw new Error('You cannot claim your own food listing.');
  }

  const listingRef = doc(db, COLLECTIONS.FOOD_LISTINGS, listing.id);
  const reservationRef = doc(collection(db, COLLECTIONS.RESERVATIONS));
  const uniqueRequestId = reservationRef.id;
  const pickupCode = generatePickupCode();

  const claimantName = String(
    claimantProfile?.displayName ||
      user.displayName ||
      user.email?.split('@')[0] ||
      'Neighborhood Member'
  ).trim();
  const claimantEmail = String(claimantProfile?.email || user.email || '').trim();
  const claimantNeighborhood = String(claimantProfile?.neighborhood || '').trim();
  const claimantRole = String(claimantProfile?.role || 'recipient').trim();
  const claimantVerified = Boolean(claimantProfile?.verified);

  const txResult = await runTransaction(db, async (tx) => {
    const listingSnap = await tx.get(listingRef);
    if (!listingSnap.exists()) {
      throw new Error('This food listing no longer exists.');
    }

    const liveListing = listingSnap.data();
    assertListingClaimableInTx(liveListing, listing.id, user.uid);

    const donorId = String(liveListing.donorId || listing.donorId || '');
    const donorName = String(
      liveListing.donorName || listing.donorName || 'Community Donor'
    );
    const listingTitle = String(
      liveListing.title || listing.title || 'Community Meal'
    );
    const expiresAt = computeExpiryIso(liveListing.bestBefore || listing.bestBefore);

    // Protect exact donor pickup address & contact until donor accepts the request
    const reservationPayload = {
      requestId: uniqueRequestId,
      listingId: String(listing.id),
      listingTitle,
      listingImageUrl: String(
        liveListing.imageUrl || listing.imageUrl || '/images/food-homemade-pasta.jpg'
      ),
      listingServings: Number(liveListing.servings || listing.servings || 1),
      listingCategory: String(liveListing.category || listing.category || 'prepared-meals'),
      listingBestBefore: liveListing.bestBefore || listing.bestBefore || null,
      donorId,
      donorName,
      claimantId: user.uid,
      claimantName,
      claimantEmail,
      claimantNeighborhood,
      claimantRole,
      claimantVerified,
      pickupCode,
      neighborhood: String(liveListing.neighborhood || listing.neighborhood || '').trim(),
      pickupAddress: '',
      pickupInstructions: '',
      donorContact: '',
      coordinates: null,
      status: RESERVATION_STATUS.RESERVED,
      pickupConfirmed: false,
      expiresAt,
    };

    tx.set(reservationRef, {
      ...reservationPayload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    tx.update(listingRef, {
      status: LISTING_STATUS.RESERVED,
      activeReservationId: uniqueRequestId,
      activeReservationExpiresAt: expiresAt,
      claimedById: user.uid,
      claimedByName: claimantName,
      pickupCode,
      updatedAt: serverTimestamp(),
    });

    return {
      reservation: {
        id: uniqueRequestId,
        ...reservationPayload,
        createdAt: new Date().toISOString(),
      },
      donorId,
      listingTitle,
    };
  });

  if (txResult.donorId) {
    try {
      await createNotification({
        userId: txResult.donorId,
        type: 'reservation',
        eventType: 'claim_requested',
        eventKey: `claim_requested:${uniqueRequestId}`,
        link: '/my-listings',
        listingId: String(listing.id),
        reservationId: uniqueRequestId,
        title: `New Food Request — ${txResult.listingTitle}`,
        message: `${claimantName} requested self-pickup for "${txResult.listingTitle}" (Code ${pickupCode}). Review and accept or reject in My Listings.`,
      });
    } catch (err) {
      console.warn('Unable to send claim notification to donor:', err?.message || err);
    }
  }

  syncPublicCommunityStats().catch(() => {});

  return txResult.reservation;
}

/**
 * Step 2 – Donor Accepts Pickup Request:
 * Atomically transitions reservation -> accepted and listing -> ready_for_pickup,
 * unlocks donor's pickup address, coordinates, and instructions onto the reservation,
 * and notifies the claimant with directions & pickup instructions.
 */
export async function acceptReservationByDonor({
  reservationId = null,
  listingId = null,
  donorUser,
  pickupInstructions = '',
}) {
  if (!donorUser?.uid) {
    throw new Error('Please sign in to accept this pickup request.');
  }

  const resolvedResId = await resolveTargetReservationId(listingId, reservationId);
  if (!resolvedResId) {
    throw new Error('No active pickup request found for this listing.');
  }

  const reservationRef = doc(db, COLLECTIONS.RESERVATIONS, resolvedResId);

  const txResult = await runTransaction(db, async (tx) => {
    const resSnap = await tx.get(reservationRef);
    if (!resSnap.exists()) {
      throw new Error('Pickup request not found.');
    }

    const reservation = normalizeReservationDoc(resSnap);
    const resolvedListingId = listingId || reservation.listingId;
    if (!resolvedListingId) {
      throw new Error('Associated food listing could not be found.');
    }

    const listingRef = doc(db, COLLECTIONS.FOOD_LISTINGS, resolvedListingId);
    const listingSnap = await tx.get(listingRef);
    if (!listingSnap.exists()) {
      throw new Error('Food listing not found.');
    }

    const listingData = listingSnap.data();

    if (listingData.donorId !== donorUser.uid) {
      throw new Error('Only the donor who created this listing can accept pickup requests.');
    }

    if (
      listingData.activeReservationId &&
      listingData.activeReservationId !== reservation.id
    ) {
      throw new Error(
        'This request is no longer active and cannot overwrite a newer reservation.'
      );
    }

    if (isReservationTerminal(reservation.status)) {
      throw new Error(
        `This pickup request is already ${reservation.status} and cannot be accepted.`
      );
    }

    if (isReservationExpired(reservation)) {
      throw new Error(
        'This pickup request has expired. Please reopen the listing for a new claim.'
      );
    }

    if (!canTransitionReservationStatus(reservation.status, RESERVATION_STATUS.ACCEPTED)) {
      throw new Error(
        `Cannot accept pickup request from status "${reservation.status}".`
      );
    }

    if (!canTransitionListingStatus(listingData.status, LISTING_STATUS.READY_FOR_PICKUP)) {
      throw new Error(
        `Listing must be Reserved before accepting pickup (current status: ${listingData.status}).`
      );
    }

    const unlockedAddress = String(listingData.pickupAddress || '').trim();
    const unlockedInstructions = String(
      pickupInstructions || listingData.pickupInstructions || unlockedAddress || ''
    ).trim();
    const unlockedContact = String(listingData.contactInfo || '').trim();
    const unlockedCoordinates =
      listingData.coordinates &&
      typeof listingData.coordinates.lat === 'number' &&
      typeof listingData.coordinates.lng === 'number'
        ? { lat: listingData.coordinates.lat, lng: listingData.coordinates.lng }
        : null;
    const extendedExpiresAt = computeExpiryIso(listingData.bestBefore);

    tx.update(reservationRef, {
      status: RESERVATION_STATUS.ACCEPTED,
      donorId: donorUser.uid,
      pickupAddress: unlockedAddress,
      pickupInstructions: unlockedInstructions,
      donorContact: unlockedContact,
      coordinates: unlockedCoordinates,
      pickupConfirmed: false,
      acceptedAt: serverTimestamp(),
      expiresAt: extendedExpiresAt,
      updatedAt: serverTimestamp(),
    });

    tx.update(listingRef, {
      status: LISTING_STATUS.READY_FOR_PICKUP,
      activeReservationId: reservation.id,
      activeReservationExpiresAt: extendedExpiresAt,
      acceptedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      listingId: resolvedListingId,
      reservationId: reservation.id,
      claimantId: reservation.claimantId || listingData.claimedById || null,
      donorName: listingData.donorName || 'The donor',
      title: listingData.title || reservation.listingTitle,
      pickupCode: reservation.pickupCode || listingData.pickupCode || '',
      pickupAddress: unlockedAddress,
      pickupInstructions: unlockedInstructions,
      neighborhood: listingData.neighborhood || reservation.neighborhood || '',
      coordinates: unlockedCoordinates,
      status: LISTING_STATUS.READY_FOR_PICKUP,
    };
  });

  if (txResult.claimantId) {
    const instructionSnippet = txResult.pickupInstructions
      ? ` Pickup details: ${txResult.pickupInstructions}.`
      : txResult.pickupAddress
        ? ` Pickup location: ${txResult.pickupAddress}.`
        : '';

    try {
      await createNotification({
        userId: txResult.claimantId,
        type: 'reservation',
        eventType: 'reservation_accepted',
        eventKey: `reservation_accepted:${txResult.reservationId}`,
        link: '/my-claims',
        listingId: txResult.listingId,
        reservationId: txResult.reservationId,
        title: `Request Accepted & Ready for Pickup — ${txResult.title}`,
        message: `${txResult.donorName} accepted your pickup request! Show code ${txResult.pickupCode} at handover.${instructionSnippet} Open My Claims for Get Directions.`,
      });
    } catch (err) {
      console.warn('Unable to send acceptance notification:', err?.message || err);
    }
  }

  return txResult;
}

/**
 * Step 2b – Donor Rejects Pickup Request:
 * Atomically marks ONLY this reservation `rejected`, restores listing to `available`,
 * clears active reservation references, and notifies the claimant.
 */
export async function rejectReservationByDonor({
  reservationId = null,
  listingId = null,
  donorUser,
  reason = '',
}) {
  if (!donorUser?.uid) {
    throw new Error('Please sign in to reject this pickup request.');
  }

  const resolvedResId = await resolveTargetReservationId(listingId, reservationId);
  if (!resolvedResId) {
    throw new Error('No active pickup request found to reject.');
  }

  const reservationRef = doc(db, COLLECTIONS.RESERVATIONS, resolvedResId);

  const txResult = await runTransaction(db, async (tx) => {
    const resSnap = await tx.get(reservationRef);
    if (!resSnap.exists()) {
      throw new Error('Pickup request not found.');
    }

    const reservation = normalizeReservationDoc(resSnap);
    const resolvedListingId = listingId || reservation.listingId;
    if (!resolvedListingId) {
      throw new Error('Associated food listing could not be found.');
    }

    const listingRef = doc(db, COLLECTIONS.FOOD_LISTINGS, resolvedListingId);
    const listingSnap = await tx.get(listingRef);
    if (!listingSnap.exists()) {
      throw new Error('Food listing not found.');
    }

    const listingData = listingSnap.data();

    if (listingData.donorId !== donorUser.uid) {
      throw new Error('Only the donor who created this listing can reject pickup requests.');
    }

    if (
      listingData.activeReservationId &&
      listingData.activeReservationId !== reservation.id
    ) {
      throw new Error('This pickup request is no longer active.');
    }

    if (isReservationTerminal(reservation.status)) {
      throw new Error(`This pickup request is already ${reservation.status}.`);
    }

    if (!canTransitionReservationStatus(reservation.status, RESERVATION_STATUS.REJECTED)) {
      throw new Error(
        'Only pending pickup requests can be rejected. Use cancel for accepted pickups.'
      );
    }

    if (!canTransitionListingStatus(listingData.status, LISTING_STATUS.AVAILABLE)) {
      throw new Error('This listing cannot be restored to Available from its current state.');
    }

    const trimmedReason = String(reason || '').trim().slice(0, 240);

    tx.update(reservationRef, {
      status: RESERVATION_STATUS.REJECTED,
      rejectedBy: donorUser.uid,
      rejectionReason: trimmedReason,
      rejectedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    tx.update(listingRef, {
      status: LISTING_STATUS.AVAILABLE,
      activeReservationId: null,
      activeReservationExpiresAt: null,
      claimedById: null,
      claimedByName: null,
      pickupCode: null,
      updatedAt: serverTimestamp(),
    });

    return {
      listingId: resolvedListingId,
      reservationId: reservation.id,
      claimantId: reservation.claimantId || listingData.claimedById || null,
      donorName: listingData.donorName || 'The donor',
      title: listingData.title || reservation.listingTitle,
      reason: trimmedReason,
      status: LISTING_STATUS.AVAILABLE,
    };
  });

  if (txResult.claimantId && txResult.claimantId !== donorUser.uid) {
    try {
      await createNotification({
        userId: txResult.claimantId,
        type: 'reservation',
        eventType: 'reservation_rejected',
        eventKey: `reservation_rejected:${txResult.reservationId}`,
        link: '/my-claims',
        listingId: txResult.listingId,
        reservationId: txResult.reservationId,
        title: `Pickup request declined — ${txResult.title}`,
        message: txResult.reason
          ? `${txResult.donorName} could not accept your pickup request for "${txResult.title}": ${txResult.reason}`
          : `${txResult.donorName} declined your pickup request for "${txResult.title}". Browse nearby listings for other available meals.`,
      });
    } catch {
      // Non-blocking notification
    }
  }

  syncPublicCommunityStats().catch(() => {});

  return txResult;
}

/**
 * Step 3 – Self-Pickup Handover Verification:
 * Donor verifies the claimant's pickup code during in-person handover.
 * Atomically transitions reservation -> picked_up and listing -> picked_up,
 * marks pickupConfirmed: true, and notifies the claimant to Confirm Received.
 */
export async function verifyPickupHandoverByDonor({
  reservationId = null,
  listingId = null,
  pickupCodeInput = '',
  donorUser,
}) {
  if (!donorUser?.uid) {
    throw new Error('Please sign in to verify pickup.');
  }

  const normalizedInput = String(pickupCodeInput || '').trim().toUpperCase();
  if (!normalizedInput) {
    throw new Error('Enter the claimant’s pickup verification code to confirm handover.');
  }

  const resolvedResId = await resolveTargetReservationId(listingId, reservationId);
  if (!resolvedResId) {
    throw new Error('No active accepted pickup found for this listing.');
  }

  const reservationRef = doc(db, COLLECTIONS.RESERVATIONS, resolvedResId);

  const txResult = await runTransaction(db, async (tx) => {
    const resSnap = await tx.get(reservationRef);
    if (!resSnap.exists()) {
      throw new Error('Pickup reservation not found.');
    }

    const reservation = normalizeReservationDoc(resSnap);
    const resolvedListingId = listingId || reservation.listingId;
    if (!resolvedListingId) {
      throw new Error('Associated food listing could not be found.');
    }

    const listingRef = doc(db, COLLECTIONS.FOOD_LISTINGS, resolvedListingId);
    const listingSnap = await tx.get(listingRef);
    if (!listingSnap.exists()) {
      throw new Error('Food listing not found.');
    }

    const listingData = listingSnap.data();

    if (listingData.donorId !== donorUser.uid) {
      throw new Error('Only the donor can verify pickup handover.');
    }

    if (
      listingData.activeReservationId &&
      listingData.activeReservationId !== reservation.id
    ) {
      throw new Error('This reservation is no longer the active pickup for this listing.');
    }

    if (isReservationTerminal(reservation.status)) {
      throw new Error(`This reservation is already ${reservation.status}.`);
    }

    if (isReservationExpired(reservation)) {
      throw new Error('This pickup window has expired.');
    }

    if (!canTransitionReservationStatus(reservation.status, RESERVATION_STATUS.PICKED_UP)) {
      throw new Error(
        `Pickup must be accepted before verifying handover (current status: ${reservation.status}).`
      );
    }

    if (!canTransitionListingStatus(listingData.status, LISTING_STATUS.PICKED_UP)) {
      throw new Error(
        `Listing must be Ready for Pickup before handover verification (current status: ${listingData.status}).`
      );
    }

    const expectedCode = String(reservation.pickupCode || listingData.pickupCode || '')
      .trim()
      .toUpperCase();
    if (!expectedCode || normalizedInput !== expectedCode) {
      throw new Error(
        'Pickup code does not match. Ask the claimant for the code shown in My Claimed Pickups.'
      );
    }

    tx.update(reservationRef, {
      status: RESERVATION_STATUS.PICKED_UP,
      pickupConfirmed: true,
      pickedUpAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    tx.update(listingRef, {
      status: LISTING_STATUS.PICKED_UP,
      pickupConfirmed: true,
      pickedUpAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      listingId: resolvedListingId,
      reservationId: reservation.id,
      claimantId: reservation.claimantId || listingData.claimedById || null,
      donorName: listingData.donorName || 'The donor',
      title: listingData.title || reservation.listingTitle,
      status: LISTING_STATUS.PICKED_UP,
    };
  });

  if (txResult.claimantId) {
    try {
      await createNotification({
        userId: txResult.claimantId,
        type: 'reservation',
        eventType: 'pickup_verified',
        eventKey: `pickup_verified:${txResult.reservationId}`,
        link: '/my-claims',
        listingId: txResult.listingId,
        reservationId: txResult.reservationId,
        title: `Pickup Verified — ${txResult.title}`,
        message: `${txResult.donorName} verified your pickup code for "${txResult.title}". Tap "Confirm Received" in My Claims to complete the handoff.`,
      });
    } catch (err) {
      console.warn('Unable to send pickup verification notification:', err?.message || err);
    }
  }

  return txResult;
}

/**
 * Cancel an active Reserved or Accepted claim before handover:
 * Atomically marks ONLY this reservation `cancelled`, restores listing to `available`,
 * clears active reservation references, and notifies the other party.
 */
export async function cancelReservedClaim({ reservationId = null, listingId = null, actorUser }) {
  if (!actorUser?.uid) {
    throw new Error('Please sign in to cancel this pickup request.');
  }

  const resolvedResId = await resolveTargetReservationId(listingId, reservationId);
  if (!resolvedResId) {
    throw new Error('No active reservation found to cancel.');
  }

  const reservationRef = doc(db, COLLECTIONS.RESERVATIONS, resolvedResId);

  const txResult = await runTransaction(db, async (tx) => {
    const resSnap = await tx.get(reservationRef);
    if (!resSnap.exists()) {
      throw new Error('Pickup reservation not found.');
    }

    const reservation = normalizeReservationDoc(resSnap);
    const resolvedListingId = listingId || reservation.listingId;
    if (!resolvedListingId) {
      throw new Error('Associated food listing not found.');
    }

    const listingRef = doc(db, COLLECTIONS.FOOD_LISTINGS, resolvedListingId);
    const listingSnap = await tx.get(listingRef);
    if (!listingSnap.exists()) {
      throw new Error('Food listing not found.');
    }

    const listingData = listingSnap.data();

    if (
      listingData.activeReservationId &&
      listingData.activeReservationId !== reservation.id
    ) {
      throw new Error('This pickup request is no longer active.');
    }

    if (isReservationTerminal(reservation.status)) {
      throw new Error(`This pickup request is already ${reservation.status}.`);
    }

    if (!canTransitionReservationStatus(reservation.status, RESERVATION_STATUS.CANCELLED)) {
      throw new Error('This pickup can no longer be cancelled after handover.');
    }

    const isDonor = listingData.donorId === actorUser.uid;
    const isClaimant =
      reservation.claimantId === actorUser.uid ||
      listingData.claimedById === actorUser.uid;

    if (!isDonor && !isClaimant) {
      throw new Error('You do not have permission to cancel this pickup.');
    }

    if (!canTransitionListingStatus(listingData.status, LISTING_STATUS.AVAILABLE)) {
      throw new Error('This listing can no longer be reopened after handover.');
    }

    tx.update(reservationRef, {
      status: RESERVATION_STATUS.CANCELLED,
      cancelledBy: actorUser.uid,
      cancelledAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    tx.update(listingRef, {
      status: LISTING_STATUS.AVAILABLE,
      activeReservationId: null,
      activeReservationExpiresAt: null,
      claimedById: null,
      claimedByName: null,
      pickupCode: null,
      pickupConfirmed: false,
      updatedAt: serverTimestamp(),
    });

    return {
      listingId: resolvedListingId,
      reservationId: reservation.id,
      isDonor,
      targetUserId: isDonor
        ? reservation.claimantId || listingData.claimedById
        : listingData.donorId,
      donorName: listingData.donorName || 'The donor',
      claimantName: reservation.claimantName || listingData.claimedByName || 'The claimant',
      title: listingData.title || reservation.listingTitle,
      status: LISTING_STATUS.AVAILABLE,
    };
  });

  if (txResult.targetUserId && txResult.targetUserId !== actorUser.uid) {
    try {
      await createNotification({
        userId: txResult.targetUserId,
        type: 'reservation',
        eventType: 'reservation_cancelled',
        eventKey: `reservation_cancelled:${txResult.reservationId}`,
        link: txResult.isDonor ? '/my-claims' : '/my-listings',
        listingId: txResult.listingId,
        reservationId: txResult.reservationId,
        title: txResult.isDonor
          ? `Pickup cancelled by donor — ${txResult.title}`
          : `Pickup request cancelled — ${txResult.title}`,
        message: txResult.isDonor
          ? `${txResult.donorName} cancelled the pickup for "${txResult.title}". The listing has been reopened.`
          : `${txResult.claimantName} cancelled their pickup request for "${txResult.title}". Your listing is Available again.`,
      });
    } catch {
      // Non-blocking notification
    }
  }

  syncPublicCommunityStats().catch(() => {});

  return {
    listingId: txResult.listingId,
    reservationId: txResult.reservationId,
    status: LISTING_STATUS.AVAILABLE,
  };
}

/**
 * Step 4 – Completion (Claimant Confirms Received):
 * Atomically transitions reservation -> completed and listing -> delivered,
 * records completion timestamps, and notifies the donor.
 * Supports picked_up (standard flow) and legacy onDelivery records.
 */
export async function confirmReceivedByClaimant({
  reservationId = null,
  listingId = null,
  claimantUser,
}) {
  if (!claimantUser?.uid) {
    throw new Error('Please sign in to confirm receipt.');
  }

  const resolvedResId = await resolveTargetReservationId(listingId, reservationId);
  if (!resolvedResId) {
    throw new Error('No active pickup reservation found to complete.');
  }

  const reservationRef = doc(db, COLLECTIONS.RESERVATIONS, resolvedResId);

  const txResult = await runTransaction(db, async (tx) => {
    const resSnap = await tx.get(reservationRef);
    if (!resSnap.exists()) {
      throw new Error('Pickup reservation not found.');
    }

    const reservation = normalizeReservationDoc(resSnap);
    const resolvedListingId = listingId || reservation.listingId;
    if (!resolvedListingId) {
      throw new Error('Associated food listing could not be found.');
    }

    const listingRef = doc(db, COLLECTIONS.FOOD_LISTINGS, resolvedListingId);
    const listingSnap = await tx.get(listingRef);
    if (!listingSnap.exists()) {
      throw new Error('Food listing not found.');
    }

    const listingData = listingSnap.data();

    if (
      listingData.activeReservationId &&
      listingData.activeReservationId !== reservation.id
    ) {
      throw new Error('Only the currently active pickup reservation can be completed.');
    }

    if (isReservationTerminal(reservation.status)) {
      throw new Error(`This pickup reservation is already ${reservation.status}.`);
    }

    const effectiveClaimantId = reservation.claimantId || listingData.claimedById;
    if (effectiveClaimantId !== claimantUser.uid) {
      throw new Error('Only the assigned claimant can confirm receipt.');
    }

    if (!canTransitionReservationStatus(reservation.status, RESERVATION_STATUS.COMPLETED)) {
      throw new Error(
        'Please wait for the donor to verify your pickup code at handover before confirming receipt.'
      );
    }

    if (!canTransitionListingStatus(listingData.status, LISTING_STATUS.DELIVERED)) {
      throw new Error(
        `Listing cannot be marked Delivered from status "${listingData.status}".`
      );
    }

    tx.update(reservationRef, {
      status: RESERVATION_STATUS.COMPLETED,
      pickupConfirmed: true,
      completedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    tx.update(listingRef, {
      status: LISTING_STATUS.DELIVERED,
      activeReservationId: reservation.id,
      completedReservationId: reservation.id,
      deliveredAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      listingId: resolvedListingId,
      reservationId: reservation.id,
      donorId: listingData.donorId || reservation.donorId || null,
      claimantName:
        reservation.claimantName || listingData.claimedByName || 'The claimant',
      title: listingData.title || reservation.listingTitle,
      reservationStatus: RESERVATION_STATUS.COMPLETED,
      listingStatus: LISTING_STATUS.DELIVERED,
    };
  });

  if (txResult.donorId) {
    try {
      await createNotification({
        userId: txResult.donorId,
        type: 'reservation',
        eventType: 'receipt_confirmed',
        eventKey: `receipt_confirmed:${txResult.reservationId}`,
        link: '/my-listings',
        listingId: txResult.listingId,
        reservationId: txResult.reservationId,
        title: `Pickup Completed — ${txResult.title}`,
        message: `${txResult.claimantName} confirmed receipt of "${txResult.title}". Your listing status is now Delivered.`,
      });
    } catch (err) {
      console.warn('Unable to notify donor of receipt confirmation:', err?.message || err);
    }
  }

  syncPublicCommunityStats().catch(() => {});

  return {
    listingId: txResult.listingId,
    reservationId: txResult.reservationId,
    reservationStatus: txResult.reservationStatus,
    listingStatus: txResult.listingStatus,
  };
}

/**
 * Expires an overdue pending or accepted reservation via a Firestore transaction,
 * falling back to the trusted server route if the caller is not a participant.
 */
export async function expireReservationIfOverdue({
  reservationId = null,
  listingId = null,
  actorUser = null,
}) {
  const resolvedResId = await resolveTargetReservationId(listingId, reservationId);
  if (!resolvedResId) return { expired: false };

  // Prefer trusted server endpoint when available so expiry works reliably for any authenticated user
  if (actorUser && typeof actorUser.getIdToken === 'function') {
    try {
      const idToken = await actorUser.getIdToken();
      const res = await fetch('/api/reservations/expire', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          reservationId: resolvedResId,
          listingId: listingId || null,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.configured) {
          return data;
        }
      }
    } catch {
      // Fall back to client-side transaction when participant has permission
    }
  }

  const reservationRef = doc(db, COLLECTIONS.RESERVATIONS, resolvedResId);

  const txResult = await runTransaction(db, async (tx) => {
    const resSnap = await tx.get(reservationRef);
    if (!resSnap.exists()) return { expired: false };

    const reservation = normalizeReservationDoc(resSnap);
    if (!isReservationExpired(reservation)) {
      return { expired: false };
    }
    if (
      !isReservationPending(reservation.status) &&
      !isReservationAccepted(reservation.status)
    ) {
      return { expired: false };
    }

    const resolvedListingId = listingId || reservation.listingId;
    const listingRef = doc(db, COLLECTIONS.FOOD_LISTINGS, resolvedListingId);
    const listingSnap = await tx.get(listingRef);
    if (!listingSnap.exists()) return { expired: false };

    const listingData = listingSnap.data();
    if (
      listingData.activeReservationId &&
      listingData.activeReservationId !== reservation.id
    ) {
      return { expired: false };
    }

    tx.update(reservationRef, {
      status: RESERVATION_STATUS.EXPIRED,
      expiredAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (canTransitionListingStatus(listingData.status, LISTING_STATUS.AVAILABLE)) {
      tx.update(listingRef, {
        status: LISTING_STATUS.AVAILABLE,
        activeReservationId: null,
        activeReservationExpiresAt: null,
        claimedById: null,
        claimedByName: null,
        pickupCode: null,
        pickupConfirmed: false,
        updatedAt: serverTimestamp(),
      });
    }

    return {
      expired: true,
      reservationId: reservation.id,
      listingId: resolvedListingId,
      claimantId: reservation.claimantId,
      donorId: listingData.donorId,
      title: listingData.title || reservation.listingTitle,
    };
  });

  if (txResult?.expired) {
    const notifyTargets = [txResult.claimantId, txResult.donorId].filter(Boolean);
    await Promise.allSettled(
      notifyTargets.map((uid) =>
        createNotification({
          userId: uid,
          type: 'reservation',
          eventType: 'reservation_expired',
          eventKey: `reservation_expired:${txResult.reservationId}`,
          link: uid === txResult.donorId ? '/my-listings' : '/my-claims',
          listingId: txResult.listingId,
          reservationId: txResult.reservationId,
          title: `Pickup reservation expired — ${txResult.title}`,
          message:
            uid === txResult.donorId
              ? `The pickup window expired for "${txResult.title}". Your listing has been restored to Available.`
              : `Your pickup reservation for "${txResult.title}" expired and the listing was reopened.`,
        })
      )
    );
    syncPublicCommunityStats().catch(() => {});
  }

  return txResult;
}

// Backward-compatible aliases so existing callers continue working seamlessly
export const confirmPickupByDonor = acceptReservationByDonor;
export const completeDeliveryByClaimant = confirmReceivedByClaimant;
