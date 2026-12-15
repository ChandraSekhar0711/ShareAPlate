import { fetchFoodListings } from '@/features/food-listings/services/foodService';

const MONTHLY_HISTORY = [
  { month: 'Jul', meals: 410, weightLbs: 615, co2Kg: 760 },
  { month: 'Aug', meals: 468, weightLbs: 702, co2Kg: 870 },
  { month: 'Sep', meals: 520, weightLbs: 780, co2Kg: 965 },
  { month: 'Oct', meals: 590, weightLbs: 885, co2Kg: 1095 },
  { month: 'Nov', meals: 642, weightLbs: 963, co2Kg: 1190 },
  { month: 'Dec', meals: 617, weightLbs: 945, co2Kg: 1170 },
];

const CATEGORY_BREAKDOWN = [
  { category: 'Prepared Meals', share: 42 },
  { category: 'Fresh Produce', share: 28 },
  { category: 'Bakery & Bread', share: 16 },
  { category: 'Pantry Staples', share: 9 },
  { category: 'Snacks & Drinks', share: 5 },
];

export function buildImpactMetrics(listings = []) {
  const activeServings = listings.reduce((sum, item) => sum + (Number(item.servings) || 0), 0);
  const activeWeight = listings.reduce((sum, item) => sum + (Number(item.weightLbs) || 0), 0);

  return {
    totals: {
      mealsShared: 3247 + activeServings,
      foodRescuedLbs: Math.round(4890 + activeWeight),
      co2AvoidedKg: Math.round((4890 + activeWeight) * 1.24),
      activeNeighbors: 186,
    },
    monthlyHistory: MONTHLY_HISTORY,
    categoryBreakdown: CATEGORY_BREAKDOWN,
  };
}

export async function getImpactMetrics() {
  const listings = await fetchFoodListings();
  return buildImpactMetrics(listings);
}
