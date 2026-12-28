import { fetchFoodListings } from '@/features/food-listings/services/foodService';
import { getCategoryLabel, LISTING_STATUS } from '@/features/food-listings/constants/foodCategories';
import { isActivePublicPreviewListing } from '@/features/food-listings/utils/publicListing';

function buildLastSixMonthBuckets(now = new Date()) {
  const buckets = [];
  for (let offset = 5; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    buckets.push({ key, month, meals: 0, weightLbs: 0, co2Kg: 0 });
  }
  return buckets;
}

export function buildImpactMetrics(listings = []) {
  const safeListings = Array.isArray(listings) ? listings : [];

  const totalServings = safeListings.reduce(
    (sum, item) => sum + (Number(item.servings) || 0),
    0
  );
  const totalWeight = safeListings.reduce(
    (sum, item) => sum + (Number(item.weightLbs) || 0),
    0
  );

  const uniqueDonors = new Set(
    safeListings.map((item) => item.donorId).filter(Boolean)
  );
  const uniqueContributors = new Set();
  safeListings.forEach((item) => {
    if (item.donorId) uniqueContributors.add(item.donorId);
    if (item.claimedById) uniqueContributors.add(item.claimedById);
  });
  const uniqueNeighborhoods = new Set(
    safeListings
      .map((item) => String(item.neighborhood || '').trim().toLowerCase())
      .filter(Boolean)
  );

  const availableCount = safeListings.filter((item) =>
    isActivePublicPreviewListing(item)
  ).length;
  const completedCount = safeListings.filter(
    (item) =>
      item.status === LISTING_STATUS.DELIVERED ||
      item.status === LISTING_STATUS.COMPLETED
  ).length;
  const claimedOrCompletedCount = safeListings.filter(
    (item) =>
      item.status === LISTING_STATUS.DELIVERED ||
      item.status === LISTING_STATUS.COMPLETED ||
      item.status === LISTING_STATUS.PICKED_UP ||
      item.status === LISTING_STATUS.READY_FOR_PICKUP ||
      item.status === LISTING_STATUS.ON_DELIVERY ||
      item.status === LISTING_STATUS.RESERVED
  ).length;

  const nowMs = Date.now();
  const DAY_MS = 24 * 60 * 60 * 1000;
  const last30Cutoff = nowMs - 30 * DAY_MS;
  const prev30Cutoff = nowMs - 60 * DAY_MS;

  let mealsLast30Days = 0;
  let mealsPrev30Days = 0;
  let weightLast30Days = 0;
  let weightPrev30Days = 0;

  const buckets = buildLastSixMonthBuckets();
  const bucketLookup = {};
  buckets.forEach((b) => {
    bucketLookup[b.key] = b;
  });

  safeListings.forEach((item) => {
    const createdDate = item.createdAt ? new Date(item.createdAt) : null;
    if (!createdDate || Number.isNaN(createdDate.getTime())) return;

    const servings = Number(item.servings) || 0;
    const weight = Number(item.weightLbs) || 0;
    const createdMs = createdDate.getTime();

    if (createdMs >= last30Cutoff) {
      mealsLast30Days += servings;
      weightLast30Days += weight;
    } else if (createdMs >= prev30Cutoff && createdMs < last30Cutoff) {
      mealsPrev30Days += servings;
      weightPrev30Days += weight;
    }

    const key = `${createdDate.getFullYear()}-${String(
      createdDate.getMonth() + 1
    ).padStart(2, '0')}`;
    const bucket = bucketLookup[key];
    if (!bucket) return;
    bucket.meals += servings;
    bucket.weightLbs = Math.round((bucket.weightLbs + weight) * 10) / 10;
    bucket.co2Kg = Math.round(bucket.weightLbs * 1.24);
  });

  const mealsDeltaPercent =
    mealsPrev30Days > 0
      ? Math.round(((mealsLast30Days - mealsPrev30Days) / mealsPrev30Days) * 1000) / 10
      : null;
  const weightDeltaPercent =
    weightPrev30Days > 0
      ? Math.round(((weightLast30Days - weightPrev30Days) / weightPrev30Days) * 1000) / 10
      : null;

  const categoryCounts = {};
  safeListings.forEach((item) => {
    const label = getCategoryLabel(item.category || 'prepared-meals');
    categoryCounts[label] = (categoryCounts[label] || 0) + 1;
  });

  const totalListings = safeListings.length;
  const categoryBreakdown =
    totalListings > 0
      ? Object.entries(categoryCounts)
          .map(([category, count]) => ({
            category,
            count,
            share: Math.round((count / totalListings) * 100),
          }))
          .sort((a, b) => b.count - a.count)
      : [];

  const roundedWeight = Math.round(totalWeight);
  const foodRescuedKg =
    totalWeight > 0 ? Math.round(totalWeight * 0.45359237 * 10) / 10 : 0;
  const co2AvoidedKg = Math.round(totalWeight * 1.24);
  const handoffRate =
    claimedOrCompletedCount > 0
      ? Math.round((completedCount / claimedOrCompletedCount) * 100)
      : 0;

  return {
    totals: {
      mealsShared: totalServings,
      foodRescuedLbs: roundedWeight,
      foodRescuedKg,
      co2AvoidedKg,
      activeNeighbors: uniqueContributors.size || uniqueDonors.size,
      activeDonors: uniqueDonors.size,
      activeNeighborhoods: uniqueNeighborhoods.size,
      availableListings: availableCount,
      completedListings: completedCount,
      totalListings,
      handoffRate,
      mealsLast30Days,
      mealsPrev30Days,
      mealsDeltaPercent,
      weightLast30Days: Math.round(weightLast30Days),
      weightPrev30Days: Math.round(weightPrev30Days),
      weightDeltaPercent,
    },
    monthlyHistory: buckets.map(({ month, meals, weightLbs, co2Kg }) => ({
      month,
      meals,
      weightLbs,
      weightKg: Math.round(weightLbs * 0.45359237 * 10) / 10,
      co2Kg,
    })),
    categoryBreakdown,
  };
}

export async function getImpactMetrics() {
  const listings = await fetchFoodListings();
  return buildImpactMetrics(listings);
}
