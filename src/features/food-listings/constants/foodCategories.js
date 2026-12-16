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

/**
 * Configurable reservation expiry window (in minutes).
 * Defaults to 120 minutes (2 hours) if not overridden via env var.
 */
export const RESERVATION_EXPIRY_MINUTES = (() => {
  const parsed = Number(process.env.NEXT_PUBLIC_RESERVATION_EXPIRY_MINUTES);
  return Number.isFinite(parsed) && parsed >= 15 && parsed <= 1440 ? parsed : 120;
})();

/**
 * Food listing lifecycle:
 * available -> reserved -> ready_for_pickup -> picked_up -> delivered
 * Legacy values (onDelivery, completed) are retained for backward compatibility.
 */
export const LISTING_STATUS = {
  AVAILABLE: 'available',
  RESERVED: 'reserved',
  READY_FOR_PICKUP: 'ready_for_pickup',
  PICKED_UP: 'picked_up',
  DELIVERED: 'delivered',
  EXPIRED: 'expired',
  // Legacy statuses kept for backward compatibility with existing Firestore records
  ON_DELIVERY: 'onDelivery',
  COMPLETED: 'completed',
};

/**
 * Reservation lifecycle:
 * reserved -> accepted -> picked_up -> completed
 * Terminal non-completed states: rejected, cancelled, expired
 * Legacy values (onDelivery, confirmed) are retained for backward compatibility.
 */
export const RESERVATION_STATUS = {
  RESERVED: 'reserved',
  ACCEPTED: 'accepted',
  PICKED_UP: 'picked_up',
  COMPLETED: 'completed',
  REJECTED: 'rejected',
  CANCELLED: 'cancelled',
  EXPIRED: 'expired',
  // Legacy statuses kept for backward compatibility with existing Firestore records
  ON_DELIVERY: 'onDelivery',
  CONFIRMED: 'confirmed',
};

export const VALID_LISTING_TRANSITIONS = {
  [LISTING_STATUS.AVAILABLE]: [LISTING_STATUS.RESERVED, LISTING_STATUS.EXPIRED],
  [LISTING_STATUS.RESERVED]: [
    LISTING_STATUS.READY_FOR_PICKUP,
    LISTING_STATUS.AVAILABLE,
    LISTING_STATUS.EXPIRED,
  ],
  [LISTING_STATUS.READY_FOR_PICKUP]: [
    LISTING_STATUS.PICKED_UP,
    LISTING_STATUS.AVAILABLE,
    LISTING_STATUS.EXPIRED,
  ],
  [LISTING_STATUS.ON_DELIVERY]: [
    LISTING_STATUS.PICKED_UP,
    LISTING_STATUS.DELIVERED,
    LISTING_STATUS.AVAILABLE,
  ],
  [LISTING_STATUS.PICKED_UP]: [LISTING_STATUS.DELIVERED],
  [LISTING_STATUS.DELIVERED]: [],
  [LISTING_STATUS.COMPLETED]: [],
  [LISTING_STATUS.EXPIRED]: [LISTING_STATUS.AVAILABLE],
};

export const VALID_RESERVATION_TRANSITIONS = {
  [RESERVATION_STATUS.RESERVED]: [
    RESERVATION_STATUS.ACCEPTED,
    RESERVATION_STATUS.REJECTED,
    RESERVATION_STATUS.CANCELLED,
    RESERVATION_STATUS.EXPIRED,
  ],
  [RESERVATION_STATUS.CONFIRMED]: [
    RESERVATION_STATUS.ACCEPTED,
    RESERVATION_STATUS.PICKED_UP,
    RESERVATION_STATUS.REJECTED,
    RESERVATION_STATUS.CANCELLED,
    RESERVATION_STATUS.EXPIRED,
  ],
  [RESERVATION_STATUS.ACCEPTED]: [
    RESERVATION_STATUS.PICKED_UP,
    RESERVATION_STATUS.CANCELLED,
    RESERVATION_STATUS.EXPIRED,
  ],
  [RESERVATION_STATUS.ON_DELIVERY]: [
    RESERVATION_STATUS.PICKED_UP,
    RESERVATION_STATUS.COMPLETED,
    RESERVATION_STATUS.CANCELLED,
  ],
  [RESERVATION_STATUS.PICKED_UP]: [RESERVATION_STATUS.COMPLETED],
  [RESERVATION_STATUS.COMPLETED]: [],
  [RESERVATION_STATUS.REJECTED]: [],
  [RESERVATION_STATUS.CANCELLED]: [],
  [RESERVATION_STATUS.EXPIRED]: [],
};

export function canTransitionListingStatus(fromStatus, toStatus) {
  if (!fromStatus || !toStatus) return false;
  if (fromStatus === toStatus) return false;
  const allowed = VALID_LISTING_TRANSITIONS[fromStatus] || [];
  return allowed.includes(toStatus);
}

export function canTransitionReservationStatus(fromStatus, toStatus) {
  if (!fromStatus || !toStatus) return false;
  if (fromStatus === toStatus) return false;
  const allowed = VALID_RESERVATION_TRANSITIONS[fromStatus] || [];
  return allowed.includes(toStatus);
}

export function isListingReadyForPickup(status) {
  return (
    status === LISTING_STATUS.READY_FOR_PICKUP ||
    status === LISTING_STATUS.ON_DELIVERY
  );
}

export function isListingDelivered(status) {
  return (
    status === LISTING_STATUS.DELIVERED ||
    status === LISTING_STATUS.COMPLETED
  );
}

export function isReservationPending(status) {
  return (
    status === RESERVATION_STATUS.RESERVED ||
    status === RESERVATION_STATUS.CONFIRMED
  );
}

export function isReservationAccepted(status) {
  return (
    status === RESERVATION_STATUS.ACCEPTED ||
    status === RESERVATION_STATUS.ON_DELIVERY
  );
}

export function isReservationTerminal(status) {
  return (
    status === RESERVATION_STATUS.COMPLETED ||
    status === RESERVATION_STATUS.REJECTED ||
    status === RESERVATION_STATUS.CANCELLED ||
    status === RESERVATION_STATUS.EXPIRED
  );
}

export function getListingStatusLabel(status) {
  switch (status) {
    case LISTING_STATUS.AVAILABLE:
      return 'Available';
    case LISTING_STATUS.RESERVED:
      return 'Reserved';
    case LISTING_STATUS.READY_FOR_PICKUP:
    case LISTING_STATUS.ON_DELIVERY:
      return 'Ready for Pickup';
    case LISTING_STATUS.PICKED_UP:
      return 'Picked Up';
    case LISTING_STATUS.DELIVERED:
    case LISTING_STATUS.COMPLETED:
      return 'Delivered';
    case LISTING_STATUS.EXPIRED:
      return 'Expired';
    default:
      return status || 'Available';
  }
}

export function getReservationStatusLabel(status, perspective = 'claimant') {
  switch (status) {
    case RESERVATION_STATUS.RESERVED:
    case RESERVATION_STATUS.CONFIRMED:
      return perspective === 'donor'
        ? 'Pending Approval'
        : 'Requested — Awaiting Donor Approval';
    case RESERVATION_STATUS.ACCEPTED:
    case RESERVATION_STATUS.ON_DELIVERY:
      return perspective === 'donor'
        ? 'Accepted — Ready for Pickup'
        : 'Accepted — Ready for Pickup';
    case RESERVATION_STATUS.PICKED_UP:
      return perspective === 'donor'
        ? 'Picked Up — Awaiting Receipt Confirmation'
        : 'Picked Up — Confirm Received';
    case RESERVATION_STATUS.COMPLETED:
      return perspective === 'donor' ? 'Delivered' : 'Completed';
    case RESERVATION_STATUS.REJECTED:
      return 'Rejected';
    case RESERVATION_STATUS.CANCELLED:
      return 'Cancelled';
    case RESERVATION_STATUS.EXPIRED:
      return 'Expired';
    default:
      return status || 'Reserved';
  }
}

export function getCategoryLabel(value) {
  return FOOD_CATEGORIES.find((item) => item.value === value)?.label || 'Prepared Meals';
}
