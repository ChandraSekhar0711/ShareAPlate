export const FOOD_CATEGORIES = [
  { value: 'all', label: 'All Categories' },
  { value: 'prepared-meals', label: 'Prepared Meals' },
  { value: 'fresh-produce', label: 'Fresh Produce' },
  { value: 'bakery', label: 'Bakery & Bread' },
  { value: 'pantry', label: 'Pantry Staples' },
  { value: 'vegetarian', label: 'Vegetarian / Vegan' },
  { value: 'snacks', label: 'Snacks & Beverages' },
];

export const DIETARY_TAGS = [
  'Vegetarian',
  'Vegan',
  'Gluten-Free',
  'Dairy-Free',
  'Nut-Free',
  'Halal',
];

export const LISTING_STATUS = {
  AVAILABLE: 'available',
  RESERVED: 'reserved',
  COMPLETED: 'completed',
  EXPIRED: 'expired',
};

export function getCategoryLabel(value) {
  return FOOD_CATEGORIES.find((item) => item.value === value)?.label || 'Prepared Meals';
}
