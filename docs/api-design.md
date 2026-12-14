# API Design

## `GET /api/health`
Returns service liveness metadata for uptime probes and deployment verification.

### Response (`200 OK`)
```json
{
  "status": "ok",
  "service": "shareaplate",
  "timestamp": "2026-12-14T09:00:00.000Z"
}
```

## Client-Side Firebase Service Contracts
- **Auth (`src/features/auth/services/authService.js`)**: `loginWithEmail`, `registerWithEmail`, `signInWithProvider`, `requestPasswordReset`, `logoutUser`.
- **Food Listings (`src/features/food-listings/services/foodService.js`)**: `fetchFoodListings`, `createFoodListing`, `updateFoodListingStatus`, `deleteFoodListing`.
- **Reservations (`src/features/reservations/services/reservationService.js`)**: `fetchReservations`, `claimFoodListing`, `updateReservationStatus`.
- **Impact (`src/features/impact/services/impactService.js`)**: `getImpactMetrics`.
