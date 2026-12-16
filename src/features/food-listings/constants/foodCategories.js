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
  ON_DELIVERY: 'onDelivery',
  DELIVERED: 'delivered',
  COMPLETED: 'completed',
  EXPIRED: 'expired',
};

export const RESERVATION_STATUS = {
  RESERVED: 'reserved',
  ON_DELIVERY: 'onDelivery',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

export const VALID_LISTING_TRANSITIONS = {
  [LISTING_STATUS.AVAILABLE]: [LISTING_STATUS.RESERVED, LISTING_STATUS.EXPIRED],
  [LISTING_STATUS.RESERVED]: [LISTING_STATUS.ON_DELIVERY, LISTING_STATUS.AVAILABLE],
  [LISTING_STATUS.ON_DELIVERY]: [LISTING_STATUS.DELIVERED],
  [LISTING_STATUS.DELIVERED]: [],
  [LISTING_STATUS.COMPLETED]: [],
  [LISTING_STATUS.EXPIRED]: [LISTING_STATUS.AVAILABLE],
};

export function canTransitionListingStatus(fromStatus, toStatus) {
  if (!fromStatus || !toStatus) return false;
  if (fromStatus === toStatus) return false;
  const allowed = VALID_LISTING_TRANSITIONS[fromStatus] || [];
  return allowed.includes(toStatus);
}

export function getListingStatusLabel(status) {
  switch (status) {
    case LISTING_STATUS.AVAILABLE:
      return 'Available';
    case LISTING_STATUS.RESERVED:
      return 'Reserved';
    case LISTING_STATUS.ON_DELIVERY:
      return 'onDelivery';
    case LISTING_STATUS.DELIVERED:
      return 'Delivered';
    case LISTING_STATUS.COMPLETED:
      return 'Completed';
    case LISTING_STATUS.EXPIRED:
      return 'Expired';
    default:
      return status || 'Available';
  }
}

export function getCategoryLabel(value) {
  return FOOD_CATEGORIES.find((item) => item.value === value)?.label || 'Prepared Meals';
}
