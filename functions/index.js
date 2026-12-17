const { onSchedule } = require('firebase-functions/v2/scheduler');
const logger = require('firebase-functions/logger');
const { getApps, initializeApp } = require('firebase-admin/app');
const { FieldValue, getFirestore } = require('firebase-admin/firestore');
const { runListingExpiryJob } = require('./expiryHandler');

if (!getApps().length) {
  initializeApp();
}

const db = getFirestore();

/**
 * Scheduled Cloud Function running every 5 minutes in UTC to transition
 * overdue `available` food listings (`bestBefore <= server time`) to `expired`.
 */
exports.expireAvailableFoodListings = onSchedule(
  {
    schedule: 'every 5 minutes',
    timeZone: 'UTC',
    retryCount: 2,
    memory: '256MiB',
  },
  async () => {
    const summary = await runListingExpiryJob({
      db,
      FieldValue,
      logger,
      nowMs: Date.now(),
    });

    if (summary.failedCount > 0) {
      throw new Error(
        `Listing expiry finished with ${summary.failedCount} failed update(s).`
      );
    }

    return summary;
  }
);
