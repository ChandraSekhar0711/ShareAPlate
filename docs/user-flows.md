# Core User Flows

## 1. Donate Surplus Food
1. User navigates to `/donate`.
2. Completes `FoodForm` (title, category, servings, weight, dietary tags, best-before window, neighborhood via `LocationPicker`, and image via `FoodImageUpload`).
3. Zod validates the payload in `useCreateListing`, computes a geohash via `geohashService`, and persists the listing.
4. User is routed to `/my-listings` to manage pickup status.

## 2. Nearby Discovery & Claim
1. User visits `/nearby` or `/food`.
2. `useUserLocation` resolves browser GPS or a selected neighborhood preset.
3. `useNearbyFood` filters listings within the chosen mile radius using Haversine distances and sorts nearest-first.
4. Selecting a pin on `FoodMap` highlights the listing; clicking `Claim Pickup` creates a reservation with a unique pickup code (`SAP-XXX`) and marks the listing `reserved`.

## 3. Moderation & Verification
1. Admin enters `/admin` to monitor total members, listings, and open safety reports.
2. Under `/admin/users`, moderators toggle verification badges or suspend accounts.
3. Under `/admin/listings` and `/admin/reports`, moderators close expired listings and resolve safety tickets.
