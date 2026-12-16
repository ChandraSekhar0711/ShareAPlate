import { fetchFoodListings } from '@/features/food-listings/services/foodService';
import { getCategoryLabel, LISTING_STATUS } from '@/features/food-listings/constants/foodCategories';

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
  const uniqueNeighborhoods = new Set(
    safeListings
      .map((item) => String(item.neighborhood || '').trim().toLowerCase())
      .filter(Boolean)
  );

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

  const buckets = buildLastSixMonthBuckets();
  const bucketLookup = {};
  buckets.forEach((b) => {
    bucketLookup[b.key] = b;
  });

  safeListings.forEach((item) => {
    const createdDate = item.createdAt ? new Date(item.createdAt) : null;
    if (!createdDate || Number.isNaN(createdDate.getTime())) return;
    const key = `${createdDate.getFullYear()}-${String(
      createdDate.getMonth() + 1
    ).padStart(2, '0')}`;
    const bucket = bucketLookup[key];
    if (!bucket) return;
    const servings = Number(item.servings) || 0;
    const weight = Number(item.weightLbs) || 0;
    bucket.meals += servings;
    bucket.weightLbs = Math.round((bucket.weightLbs + weight) * 10) / 10;
    bucket.co2Kg = Math.round(bucket.weightLbs * 1.24);
  });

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
  const co2AvoidedKg = Math.round(totalWeight * 1.24);
  const handoffRate =
    claimedOrCompletedCount > 0
      ? Math.round((completedCount / claimedOrCompletedCount) * 100)
      : 0;

  return {
    totals: {
      mealsShared: totalServings,
      foodRescuedLbs: roundedWeight,
      co2AvoidedKg,
      activeNeighbors: uniqueDonors.size,
      activeNeighborhoods: uniqueNeighborhoods.size,
      completedListings: completedCount,
      totalListings,
      handoffRate,
    },
    monthlyHistory: buckets.map(({ month, meals, weightLbs, co2Kg }) => ({
      month,
      meals,
      weightLbs,
      co2Kg,
    })),
    categoryBreakdown,
  };
}

export async function getImpactMetrics() {
  const listings = await fetchFoodListings();
  return buildImpactMetrics(listings);
}
