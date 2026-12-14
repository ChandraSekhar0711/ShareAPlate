# Firestore Schema

## Collections

### `users/{uid}`
- `uid` (string): Firebase Auth UID
- `displayName` (string): Public display name
- `email` (string): Account email
- `role` (`donor` | `recipient` | `volunteer` | `admin`)
- `neighborhood` (string): Primary district
- `bio` (string): Community description
- `verified` (boolean): Admin verification flag
- `mealsShared` (number)
- `mealsClaimed` (number)
- `createdAt` (timestamp)

### `food_listings/{listingId}`
- `title` (string)
- `description` (string)
- `category` (string)
- `servings` (number)
- `weightLbs` (number)
- `bestBefore` (ISO string / timestamp)
- `pickupAddress` (string)
- `neighborhood` (string)
- `coordinates` (`{ lat: number, lng: number }`)
- `geohash` (string, precision 7)
- `dietaryTags` (string[])
- `imageUrl` (string)
- `status` (`available` | `reserved` | `completed` | `expired`)
- `donorId` (string)
- `donorName` (string)
- `createdAt` (timestamp)

### `reservations/{reservationId}`
- `listingId` (string)
- `listingTitle` (string)
- `donorName` (string)
- `claimantId` (string)
- `claimantName` (string)
- `pickupCode` (string)
- `status` (`confirmed` | `picked_up` | `cancelled`)
- `createdAt` (timestamp)

### `notifications/{notificationId}`
- `userId` (string)
- `type` (`reservation` | `nearby` | `impact`)
- `title` (string)
- `message` (string)
- `read` (boolean)
- `createdAt` (timestamp)

### `reports/{reportId}`
- `targetType` (`listing` | `user`)
- `targetTitle` (string)
- `reporter` (string)
- `reason` (string)
- `status` (`open` | `resolved` | `dismissed`)
- `createdAt` (timestamp)
