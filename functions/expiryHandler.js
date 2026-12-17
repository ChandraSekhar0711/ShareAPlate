const FOOD_LISTINGS_COLLECTION = 'food_listings';
const DEFAULT_BATCH_SIZE = 400;
const MAX_BATCH_SIZE = 450;

/**
 * Safely parses `bestBefore` / `bestBeforeTimestamp` values across Firestore
 * Timestamps, serialized timestamps, ISO strings, Date objects, and epoch ms.
 * Returns epoch milliseconds, or `null` if missing or invalid.
 */
function parseBestBeforeMs(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  if (typeof value.toDate === 'function') {
    const date = value.toDate();
    const ms = date instanceof Date ? date.getTime() : NaN;
    return Number.isFinite(ms) ? ms : null;
  }

  if (typeof value === 'object') {
    const rawSeconds =
      typeof value.seconds === 'number'
        ? value.seconds
        : typeof value._seconds === 'number'
          ? value._seconds
          : null;
    if (rawSeconds !== null) {
      const rawNanos =
        typeof value.nanoseconds === 'number'
          ? value.nanoseconds
          : typeof value._nanoseconds === 'number'
            ? value._nanoseconds
            : 0;
      const ms = rawSeconds * 1000 + Math.floor(rawNanos / 1e6);
      return Number.isFinite(ms) ? ms : null;
    }
  }

  if (value instanceof Date) {
    const ms = value.getTime();
    return Number.isFinite(ms) ? ms : null;
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const ms = new Date(trimmed).getTime();
    return Number.isFinite(ms) ? ms : null;
  }

  return null;
}

/**
 * Idempotently transitions `food_listings` with `status == 'available'` whose
 * `bestBefore` has passed (`<= nowMs`) to `status: 'expired'`.
 *
 * - Never modifies `reserved`, `ready_for_pickup`, `picked_up`, `delivered`,
 *   `completed`, or `onDelivery` documents.
 * - Never deletes expired documents.
 * - Safely skips and logs documents with missing or invalid `bestBefore`.
 * - Uses batched writes with optimistic `updateTime` preconditions and per-doc
 *   transaction fallback so concurrent claims are never overwritten.
 */
async function runListingExpiryJob({
  db,
  FieldValue,
  logger = console,
  nowMs = Date.now(),
  batchSize = DEFAULT_BATCH_SIZE,
} = {}) {
  if (!db || !FieldValue) {
    throw new Error('Firestore db and FieldValue are required to run listing expiry.');
  }

  const effectiveBatchSize = Math.max(
    1,
    Math.min(MAX_BATCH_SIZE, Number(batchSize) || DEFAULT_BATCH_SIZE)
  );

  let scannedCount = 0;
  let expiredCount = 0;
  let skippedInvalidCount = 0;
  let skippedRaceCount = 0;
  let failedCount = 0;

  const candidates = [];
  let lastDoc = null;

  while (true) {
    let pageQuery = db
      .collection(FOOD_LISTINGS_COLLECTION)
      .where('status', '==', 'available')
      .limit(effectiveBatchSize);

    if (lastDoc) {
      pageQuery = pageQuery.startAfter(lastDoc);
    }

    const snap = await pageQuery.get();
    if (!snap || snap.empty || !Array.isArray(snap.docs) || snap.docs.length === 0) {
      break;
    }

    for (const docSnap of snap.docs) {
      scannedCount += 1;
      const data = typeof docSnap.data === 'function' ? docSnap.data() || {} : {};

      if (data.status !== 'available') {
        continue;
      }

      if (data.activeReservationId || data.claimedById) {
        continue;
      }

      const bestBeforeMs = parseBestBeforeMs(data.bestBefore ?? data.bestBeforeTimestamp);
      if (bestBeforeMs === null) {
        skippedInvalidCount += 1;
        logger.warn(
          '[ListingExpiry] Skipping available listing with missing or invalid bestBefore',
          {
            listingId: docSnap.id,
            bestBefore: data.bestBefore ?? null,
          }
        );
        continue;
      }

      if (bestBeforeMs <= nowMs) {
        candidates.push(docSnap);
      }
    }

    if (snap.docs.length < effectiveBatchSize) {
      break;
    }
    lastDoc = snap.docs[snap.docs.length - 1];
  }

  for (let i = 0; i < candidates.length; i += effectiveBatchSize) {
    const chunk = candidates.slice(i, i + effectiveBatchSize);
    const batch = db.batch();
    const updatePayload = {
      status: 'expired',
      expiredAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      expiredReason: 'best_before_passed',
    };

    for (const docSnap of chunk) {
      if (docSnap.updateTime) {
        batch.update(docSnap.ref, updatePayload, {
          lastUpdateTime: docSnap.updateTime,
        });
      } else {
        batch.update(docSnap.ref, updatePayload);
      }
    }

    try {
      await batch.commit();
      expiredCount += chunk.length;
    } catch (batchErr) {
      logger.warn(
        '[ListingExpiry] Batch commit failed; falling back to per-document atomic transactions',
        {
          chunkSize: chunk.length,
          error: batchErr?.message || String(batchErr),
        }
      );

      for (const docSnap of chunk) {
        try {
          if (typeof db.runTransaction !== 'function') {
            failedCount += 1;
            continue;
          }

          const outcome = await db.runTransaction(async (tx) => {
            const freshSnap = await tx.get(docSnap.ref);
            if (!freshSnap || !freshSnap.exists) {
              return 'skipped_race';
            }
            const freshData =
              typeof freshSnap.data === 'function' ? freshSnap.data() || {} : {};
            if (
              freshData.status !== 'available' ||
              freshData.activeReservationId ||
              freshData.claimedById
            ) {
              return 'skipped_race';
            }

            const freshBestBeforeMs = parseBestBeforeMs(
              freshData.bestBefore ?? freshData.bestBeforeTimestamp
            );
            if (freshBestBeforeMs === null || freshBestBeforeMs > nowMs) {
              return 'skipped_race';
            }

            tx.update(docSnap.ref, {
              status: 'expired',
              expiredAt: FieldValue.serverTimestamp(),
              updatedAt: FieldValue.serverTimestamp(),
              expiredReason: 'best_before_passed',
            });
            return 'expired';
          });

          if (outcome === 'expired') {
            expiredCount += 1;
          } else {
            skippedRaceCount += 1;
          }
        } catch (docErr) {
          failedCount += 1;
          logger.error('[ListingExpiry] Failed to expire food listing', {
            listingId: docSnap.id,
            error: docErr?.message || String(docErr),
          });
        }
      }
    }
  }

  const summary = {
    scannedCount,
    expiredCount,
    skippedInvalidCount,
    skippedRaceCount,
    failedCount,
  };

  logger.info('[ListingExpiry] Scheduled run completed', summary);
  return summary;
}

module.exports = {
  FOOD_LISTINGS_COLLECTION,
  parseBestBeforeMs,
  runListingExpiryJob,
};
