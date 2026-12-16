# ShareAPlate — Technical Project Documentation

> Source-reviewed developer handbook for the `main` branch of [ChandraSekhar0711/ShareAPlate](https://github.com/ChandraSekhar0711/ShareAPlate).
>
> **Review basis:** repository tree and source files inspected on 15 December 2026. This document distinguishes code that is implemented from product descriptions, sample data, and recommended future work. It does not assume that a feature is production-ready merely because it appears in the UI or project blueprint.

---

## Quick navigation

- [1. Project overview](#1-project-overview)
- [2. Architecture at a glance](#2-architecture-at-a-glance)
- [3. Repository structure](#3-repository-structure)
- [4. Application startup and runtime](#4-application-startup-and-runtime)
- [5. Routes and navigation](#5-routes-and-navigation)
- [6. Authentication and authorization](#6-authentication-and-authorization)
- [7. Feature walkthroughs](#7-feature-walkthroughs)
  - [Food listings and donation](#71-food-listings-and-donation)
  - [Reservations and pickup](#72-reservations-and-pickup)
  - [Nearby discovery](#73-nearby-food-discovery)
  - [Profile and user metrics](#74-profile-and-user-metrics)
  - [Notifications](#75-notifications)
  - [Impact dashboard](#76-impact-dashboard)
  - [Meal requests](#77-meal-requests)
  - [Admin console](#78-admin-console)
- [8. Firestore data model](#8-firestore-data-model)
- [9. API and external integrations](#9-api-and-external-integrations)
- [10. State management and data flow](#10-state-management-and-data-flow)
- [11. Components and shared UI](#11-components-and-shared-ui)
- [12. Configuration and environment](#12-configuration-and-environment)
- [13. Dependencies](#13-dependencies)
- [14. Security, validation, and error handling](#14-security-validation-and-error-handling)
- [15. Build, deployment, and operations](#15-build-deployment-and-operations)
- [16. Known gaps and recommended improvements](#16-known-gaps-and-recommended-improvements)
- [17. Developer quick reference](#17-developer-quick-reference)
- [18. Troubleshooting](#18-troubleshooting)
- [19. Glossary](#19-glossary)
- [20. Final architecture summary and onboarding checklist](#20-final-architecture-summary-and-onboarding-checklist)

## Project quick reference

| Concern | Implementation |
|---|---|
| Framework | Next.js `14.2.35`, App Router |
| UI runtime | React 18 |
| Styling | Tailwind CSS 4, PostCSS |
| Component primitives | Radix UI, shadcn-style components in `src/components/ui` |
| Authentication | Firebase Authentication (email/password, Google, Apple) |
| Database | Cloud Firestore |
| File storage | Firebase Storage |
| Forms and validation | React Hook Form dependencies are installed; feature schemas use Zod |
| Charts | Recharts |
| Icons | lucide-react |
| Notifications/toasts | Sonner |
| Nearby distance | Browser Geolocation, Nominatim reverse geocoding, custom Haversine calculation |
| Server API routes | One route: `GET /api/health` |
| Backend runtime | No custom application server, API service layer, or Cloud Functions source was found; browser code calls Firebase client SDK directly |
| Deployment config found | `firebase.json`, Firestore/Storage rules and indexes; no Vercel config or CI workflow was present in the inspected tree |

**Important implementation distinction:** ShareAPlate is a Next.js client-heavy web application backed directly by Firebase. It is not currently a conventional Next.js API backend with controllers and server-side business services. Some screens use Firestore; several flows also have seeded/localStorage fallback data; the meal-request board and impact statistics are substantially static/demo-oriented.

---

# 1. Project overview

ShareAPlate is presented as a community food-sharing platform. Its intended use is to let donors publish surplus meals or groceries, let recipients discover and reserve those listings, coordinate pickup, and communicate community impact. Registration supports donor, recipient, and volunteer roles. The Firestore rules also recognize an `admin` role.

### Main user journeys visible in the source

1. A visitor opens the public landing page and can navigate to About, Login, or Register.
2. A user registers or signs in using email/password, Google, or Apple.
3. An authenticated user enters the dashboard workspace.
4. A donor fills out a food listing form, optionally uploads an image, and submits a listing.
5. A user browses food listings or opens the Nearby page, detects their browser location, and selects a radius.
6. A user claims an available listing. The app creates a reservation and a notification, then changes the listing status.
7. A user views profile details, reservations, notifications, and impact summaries.
8. An admin-facing console exposes user, listing, and report moderation screens. The UI shell itself checks authentication, while the actual authorization boundary is expected to be Firestore Security Rules.

### Product capabilities versus implementation status

| Capability | Source-backed status |
|---|---|
| Public landing and About pages | Implemented |
| Email/password authentication | Implemented through Firebase Auth |
| Google and Apple popup authentication | Implemented through Firebase Auth providers |
| Password reset | Implemented |
| User profile document | Created/read/updated through Firestore, with local fallback |
| Food listing create/read/update/delete | Implemented through Firestore client SDK with local fallback |
| Image upload | Firebase Storage upload helper exists and is used by the upload UI |
| Claim/reservation | Firestore write and listing status update exist; not atomic |
| Live Firestore subscriptions | Used for listings, reservations, profiles, notifications, admin users/reports |
| Nearby distance calculation | Implemented in browser after loading listings |
| Geohash encoding | Implemented, and geohash composite index configured; a geohash-range query is not implemented in the inspected listing fetch path |
| Meal request publishing/response | The Requests page uses in-memory sample records; no persistent request service is wired to it |
| Impact analytics | Includes hard-coded historical and baseline figures combined with current listing totals |
| Admin moderation | UI and Firestore service functions exist; role enforcement must be strengthened at route and rule level |
| Backend HTTP API | Only `/api/health` was found |
| Cloud Functions | No Functions source/package was found in the repository tree |

---

# 2. Architecture at a glance

## 2.1 Layered architecture

```mermaid
flowchart TD
    Browser[Browser]
    Routes[Next.js App Router: src/app]
    Shells[Root, dashboard and admin layouts]
    Features[Feature modules: auth, listings, reservations, discovery, users, notifications, impact, admin]
    Hooks[Feature React hooks]
    Services[Firebase client service modules]
    Auth[Firebase Authentication]
    Firestore[(Cloud Firestore)]
    Storage[(Firebase Storage)]
    Local[localStorage demo/fallback data]
    External[Nominatim reverse-geocoding endpoint]

    Browser --> Routes --> Shells --> Features
    Features --> Hooks --> Services
    Services --> Auth
    Services --> Firestore
    Services --> Storage
    Services --> Local
    Features --> External
```

The intended separation is:

- `src/app/`: route composition and page-level UI.
- `src/features/`: domain-specific components, hooks, schemas, constants, and Firebase services.
- `src/context/`: shared authentication/profile and theme providers.
- `src/components/`: shared layout, common states, and UI primitives.
- `src/lib/`: Firebase initialization, constants, utilities, and validators.

This is a feature-sliced frontend architecture. The service files are not server-only services: they import the Firebase browser SDK and are called by Client Components/hooks.

## 2.2 Main claim/reservation flow

```mermaid
sequenceDiagram
    actor Member
    participant Card as FoodCard / ClaimFoodButton
    participant Hook as useReservations
    participant Service as reservationService
    participant DB as Firestore
    participant Notify as notificationService
    participant Listing as foodService

    Member->>Card: Click Claim Pickup
    Card->>Hook: claimFood(listing)
    Hook->>Service: claimFoodListing(listing, user)
    Service->>DB: addDoc(reservations)
    Service->>Notify: createNotification(...)
    Notify->>DB: addDoc(notifications)
    Service->>Listing: updateFoodListingStatus(reserved)
    Listing->>DB: updateDoc(food_listings/{id})
    Service-->>Hook: reservation object
    Hook-->>Card: update local React state
    Card-->>Member: success toast + pickup code
```

**Consistency caveat:** these are separate writes. The reservation, notification, and listing update are not one Firestore transaction or batch. A failure partway through can leave inconsistent state. The service catches some Firestore errors and proceeds with local fallback, which can make a failed remote write look successful in the UI.

## 2.3 Runtime boundaries

The root layout wraps all routes in `ThemeProvider` and `AuthProvider`. The dashboard and admin layouts add an `AuthGuard` and a sidebar. Firebase client configuration is initialized in `src/lib/firebase/config.js`; Firestore, Auth, and Storage are exported from `src/lib/firebase/index.js`.

No custom REST backend was identified for core business features. The only Next.js route handler is a health-check endpoint.

---

# 3. Repository structure

The following is the source-oriented repository tree. Binary images and generated lockfile internals are grouped rather than expanded line-by-line.

```text
.
├── .eslintrc.json
├── .gitignore
├── .idx/
│   ├── airules.md
│   ├── dev.nix
│   ├── integrations.json
│   └── mcp.json
├── .vscode/settings.json
├── GEMINI.md
├── README.md
├── blueprint.md
├── components.json
├── docs/
│   ├── api-design.md
│   ├── architecture.md
│   ├── firestore-schema.md
│   └── user-flows.md
├── eslint.config.mjs
├── firebase-blueprint.json
├── firebase.json
├── firestore.indexes.json
├── firestore.rules
├── jsconfig.json
├── next.config.mjs
├── package.json
├── package-lock.json
├── postcss.config.mjs
├── public/
│   ├── assets/aistudio/*.png
│   ├── icons/plate-mark.svg
│   ├── images/*.jpg
│   ├── logos/logo.svg
│   ├── logo.svg
│   └── Next/Vercel starter SVG assets
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── forgot-password/page.js
│   │   │   ├── login/page.js
│   │   │   └── register/page.js
│   │   ├── (dashboard)/
│   │   │   ├── dashboard/page.js
│   │   │   ├── donate/page.js
│   │   │   ├── food/page.js
│   │   │   ├── impact/page.js
│   │   │   ├── my-listings/page.js
│   │   │   ├── nearby/page.js
│   │   │   ├── notifications/page.js
│   │   │   ├── profile/page.js
│   │   │   ├── requests/page.js
│   │   │   └── layout.js
│   │   ├── (public)/
│   │   │   ├── about/page.js
│   │   │   └── page.js
│   │   ├── admin/
│   │   │   ├── listings/page.js
│   │   │   ├── reports/page.js
│   │   │   ├── users/page.js
│   │   │   ├── page.js
│   │   │   └── layout.js
│   │   ├── api/health/route.js
│   │   ├── globals.css
│   │   ├── layout.js
│   │   ├── not-found.js
│   │   └── favicon.ico
│   ├── assets/
│   │   ├── ImageWithFallback.jsx
│   │   ├── icons/BrandMark.jsx
│   │   └── images/*.jpg
│   ├── components/
│   │   ├── common/{EmptyState,ErrorState,Loading}.jsx
│   │   ├── layout/{Footer,Navbar,Sidebar}.jsx
│   │   └── ui/*.jsx
│   ├── context/
│   │   ├── AuthContext.js
│   │   └── ThemeContext.jsx
│   ├── features/
│   │   ├── admin/{components,hooks,services}/
│   │   ├── auth/{components,hooks,schemas,services,utils}/
│   │   ├── discovery/{components,hooks,services,utils}/
│   │   ├── food-listings/{components,constants,hooks,schemas,services}/
│   │   ├── impact/{components,hooks,services}/
│   │   ├── notifications/{components,hooks,services}/
│   │   ├── reservations/{components,hooks,services}/
│   │   └── users/{components,hooks,services}/
│   ├── hooks/use-mobile.js
│   ├── lib/
│   │   ├── constants/{roles,routes}.js
│   │   ├── firebase/{auth,config,firestore,index,storage}.js
│   │   ├── utils/{dateUtils,index,utils}.js
│   │   └── validators/commonValidators.js
│   ├── sections/{Hero,HowItWorks,Impact,Testimonials}.jsx
│   └── requests.json
├── storage.rules
└── tailwind.config.js
```

## 3.1 Root and tooling files

| File | Responsibility |
|---|---|
| `package.json` | Scripts and direct runtime/development dependencies |
| `package-lock.json` | Exact dependency resolution for npm installs |
| `next.config.mjs` | Next.js configuration; currently minimal |
| `jsconfig.json` | JavaScript project settings and `@/*` import alias |
| `eslint.config.mjs`, `.eslintrc.json` | ESLint configuration; both legacy and flat config files exist |
| `postcss.config.mjs` | Registers `@tailwindcss/postcss` |
| `tailwind.config.js` | Theme extension and Tailwind configuration |
| `components.json` | shadcn-style component generator configuration |
| `.gitignore` | Excludes generated/local files |
| `firebase.json` | Points Firebase CLI to Firestore rules/indexes and Storage rules |
| `firestore.rules` | Database authorization and field validation |
| `firestore.indexes.json` | Composite Firestore indexes |
| `storage.rules` | Storage object access constraints |
| `firebase-blueprint.json` | Declarative entity/schema blueprint; not itself runtime validation |
| `blueprint.md` | Project/product blueprint and intended feature outline |
| `docs/*.md` | Existing high-level architecture, data model, flow, and API notes |
| `.idx/*` | Firebase Studio workspace, integration, and AI-agent environment configuration |
| `GEMINI.md` | AI development guidance; same content/size as `.idx/airules.md` in the tree |
| `public/` | Static images, logos, icons, and starter assets |

## 3.2 App Router files

Route groups `(public)`, `(auth)`, and `(dashboard)` organize layouts without adding those group names to the URL. `page.js` files define route pages; `layout.js` files wrap route subtrees. `src/app/layout.js` is the root layout. `src/app/api/health/route.js` defines the health API.

## 3.3 Feature modules

| Module | Key files | Responsibility |
|---|---|---|
| `features/auth` | `LoginForm.jsx`, `RegisterForm.jsx`, `AuthGuard.jsx`, `authService.js`, `authSchema.js`, `redirectUtils.js`, `useAuth.js` | Sign-in, registration, password reset, session-aware UI, validation and redirect handling |
| `features/food-listings` | `FoodForm.jsx`, `FoodCard.jsx`, `FoodDetails.jsx`, `FoodFilters.jsx`, `FoodImageUpload.jsx`, `foodService.js`, `useFoodListings.js`, `useCreateListing.js`, `foodSchema.js`, `foodCategories.js` | Food listing creation, retrieval, filtering, display, status changes, and deletion |
| `features/reservations` | `ClaimFoodButton.jsx`, `ReservationStatus.jsx`, `reservationService.js`, `useReservations.js` | Claiming listings, storing pickup reservations, and changing reservation status |
| `features/discovery` | `FoodMap.jsx`, `FoodMapMarker.jsx`, `NearbyFoodList.jsx`, `LocationPicker.jsx`, `useNearbyFood.js`, `useUserLocation.js`, `geohashService.js`, `locationService.js`, `distanceCalculator.js` | Browser location, approximate map visualization, distance calculation, and nearby filtering |
| `features/users` | `UserProfile.jsx`, `VerificationBadge.jsx`, `userService.js`, `useUserProfile.js` | Profile read/update and user-level claimed/donated counts |
| `features/notifications` | `NotificationList.jsx`, `notificationService.js`, `useNotifications.js` | User alerts, live subscription, read/unread updates |
| `features/impact` | `ImpactCards.jsx`, `ImpactCharts.jsx`, `impactService.js`, `useImpactMetrics.js` | Aggregate impact cards and chart data |
| `features/admin` | `AdminStatsGrid.jsx`, `UserManagementTable.jsx`, `ListingsModerationTable.jsx`, `ReportsQueue.jsx`, `adminService.js`, `useAdminData.js` | Moderation console and admin data operations |

## 3.4 Shared UI inventory

`src/components/common/` contains `Loading`, `EmptyState`, and `ErrorState`.

`src/components/layout/` contains:
- `Navbar.jsx`: public-site navigation.
- `Footer.jsx`: public-site footer.
- `Sidebar.jsx`: dashboard/admin workspace navigation.

`src/components/ui/` contains reusable Radix/shadcn-style wrappers: accordion, alert-dialog, alert, aspect-ratio, avatar, badge, breadcrumb, button, calendar, card, carousel, chart, checkbox, collapsible, command, context-menu, dialog, drawer, dropdown-menu, form, hover-card, input-otp, input, label, menubar, navigation-menu, pagination, popover, progress, radio-group, resizable, scroll-area, select, separator, sheet, sidebar, skeleton, slider, sonner, switch, table, tabs, textarea, toggle-group, toggle, and tooltip.

`src/assets/ImageWithFallback.jsx` provides image fallback behavior; `src/assets/icons/BrandMark.jsx` provides the application brand mark. `src/sections/` contains the landing-page sections.

---

# 4. Application startup and runtime

## 4.1 Startup sequence

```mermaid
flowchart TD
    A[Browser requests a route] --> B[Next.js App Router resolves page/layout]
    B --> C[src/app/layout.js]
    C --> D[ThemeProvider]
    D --> E[AuthProvider]
    E --> F[Page or nested layout]
    F --> G{Dashboard or admin?}
    G -- Yes --> H[AuthGuard]
    H --> I[Wait for onAuthStateChanged]
    I --> J{Firebase user exists?}
    J -- No --> K[Redirect to /login?redirect=...]
    J -- Yes --> L[Render workspace + Sidebar]
    G -- No --> M[Render public/auth page]
```

1. Next.js resolves the requested route using the App Router.
2. `src/app/layout.js` loads global CSS and three Google font families: Plus Jakarta Sans, Fraunces, and IBM Plex Mono.
3. The root layout wraps the app with `ThemeProvider`, `AuthProvider`, and Sonner `Toaster`.
4. `AuthProvider` subscribes to Firebase Auth using `onAuthStateChanged`.
5. When a user is signed in, it attaches a Firestore `onSnapshot` listener to `users/{uid}`. It exposes `user`, `profile`, `loading`, and `refreshProfile` through context.
6. Dashboard and admin layouts render `AuthGuard`. The guard waits for auth initialization and redirects unauthenticated visitors to Login, preserving a safe target path.
7. Feature hooks subscribe to the relevant Firestore collections and update component state.

## 4.2 Firebase initialization

- `src/lib/firebase/config.js` uses `getApps()` / `getApp()` to avoid initializing the Firebase app more than once.
- `src/lib/firebase/auth.js` exports `auth`, `googleProvider`, and `appleProvider`.
- `src/lib/firebase/firestore.js` exports `db` and the `COLLECTIONS` name map.
- `src/lib/firebase/storage.js` exports Storage and `uploadFoodImage`.
- `src/lib/firebase/index.js` re-exports these modules for feature services.

The code uses the Firebase modular Web SDK (`firebase` package), not the Firebase Admin SDK.

## 4.3 Client/server component boundary

Pages that use browser state, hooks, Firebase client SDK, `window`, or geolocation are marked `'use client'`. The App Router otherwise treats components as Server Components by default. In practice, core data operations are mostly initiated in client hooks and services. No server-side Firebase Admin initialization or server-only data-access layer was found.

---

# 5. Routes and navigation

## 5.1 Complete route map

| URL | Source page | Purpose | Access behavior |
|---|---|---|---|
| `/` | `src/app/(public)/page.js` | Landing page with Hero, How It Works, Impact, Testimonials | Public |
| `/about` | `src/app/(public)/about/page.js` | Mission and community principles | Public |
| `/login` | `src/app/(auth)/login/page.js` | Email/social sign-in | Public |
| `/register` | `src/app/(auth)/register/page.js` | Account creation and role selection | Public |
| `/forgot-password` | `src/app/(auth)/forgot-password/page.js` | Password reset email | Public |
| `/dashboard` | `src/app/(dashboard)/dashboard/page.js` | Workspace overview | AuthGuard |
| `/donate` | `src/app/(dashboard)/donate/page.js` | Create food donation | AuthGuard |
| `/food` | `src/app/(dashboard)/food/page.js` | Browse/filter listings | AuthGuard |
| `/nearby` | `src/app/(dashboard)/nearby/page.js` | Nearby listing map and list | AuthGuard |
| `/requests` | `src/app/(dashboard)/requests/page.js` | Sample community requests board | AuthGuard |
| `/my-listings` | `src/app/(dashboard)/my-listings/page.js` | Listing management UI | AuthGuard |
| `/profile` | `src/app/(dashboard)/profile/page.js` | Profile editor and counts | AuthGuard |
| `/notifications` | `src/app/(dashboard)/notifications/page.js` | Activity alerts | AuthGuard |
| `/impact` | `src/app/(dashboard)/impact/page.js` | Impact cards and charts | AuthGuard |
| `/admin` | `src/app/admin/page.js` | Moderation overview | AuthGuard only in layout |
| `/admin/users` | `src/app/admin/users/page.js` | Member directory | AuthGuard only in layout |
| `/admin/listings` | `src/app/admin/listings/page.js` | Listing moderation | AuthGuard only in layout |
| `/admin/reports` | `src/app/admin/reports/page.js` | Report queue | AuthGuard only in layout |
| `/api/health` | `src/app/api/health/route.js` | JSON health/liveness response | Public GET |

There are no dynamic route segments (`[id]`) or nested parameterized pages in the inspected `src/app` tree.

## 5.2 Route constants and navigation

`src/lib/constants/routes.js` centralizes route strings in `ROUTES`. It also defines:
- `PUBLIC_NAV_ITEMS` for the public navigation.
- `DASHBOARD_NAV_ITEMS` for the workspace sidebar.
- `ADMIN_NAV_ITEMS` for the admin sidebar.

The shared `Sidebar` receives `mode="dashboard"` or `mode="admin"` from the corresponding layout.

## 5.3 Protected-route behavior

`AuthGuard.jsx` is a client-side session gate. `redirectUtils.js` defines protected prefixes and validates redirect targets to reject protocol-relative or malformed external redirects. The dashboard and admin layouts both use `AuthGuard`.

**Not implemented in the UI layout:** the admin layout does not check `profile.role === 'admin'`. Any signed-in user can reach the admin page shell unless Firestore rules prevent the requested data operation. Route hiding or a client-side role check is not a security boundary; enforce admin authorization in Firestore rules and, if server APIs are added, on the server.

---

# 6. Authentication and authorization

## 6.1 Authentication implementation

`src/features/auth/services/authService.js` exports:

| Function | Behavior |
|---|---|
| `loginWithEmail({ email, password, rememberMe })` | Sets Firebase Auth persistence, signs in with email/password, obtains an ID token, stores it in a `firebase-auth-token` cookie |
| `registerWithEmail(...)` | Creates Firebase Auth user, updates display name, stores ID token cookie, attempts to create `users/{uid}` profile |
| `signInWithProvider(providerName, rememberMe)` | Uses Google or Apple popup sign-in; bootstraps a user profile if missing |
| `requestPasswordReset(email)` | Calls Firebase `sendPasswordResetEmail` |
| `logoutUser()` | Signs out and removes the token cookie |
| `getAuthErrorMessage(code)` | Maps common Firebase Auth error codes to user-facing text |

`useAuth()` composes the context with service functions. `AuthContext` is the session/profile source used by UI components.

### Authentication lifecycle

```mermaid
sequenceDiagram
    actor User
    participant Form as LoginForm / RegisterForm
    participant Service as authService
    participant Firebase as Firebase Auth
    participant Context as AuthProvider
    participant Profile as Firestore users/{uid}

    User->>Form: Submit credentials
    Form->>Service: login/register/socialLogin
    Service->>Firebase: Authenticate
    Firebase-->>Service: Firebase UserCredential
    Service->>Service: getIdToken + set cookie
    Service-->>Form: Firebase User
    Firebase-->>Context: onAuthStateChanged
    Context->>Profile: onSnapshot(users/{uid})
    Profile-->>Context: profile document
    Context-->>Form: user/profile/loading context
```

The token cookie is written with `js-cookie`, so it is JavaScript-accessible. No server-side session exchange or HttpOnly cookie mechanism was found. Do not treat this cookie as a secure server session without implementing server-side verification.

## 6.2 Profile bootstrap

For email registration, the service attempts to create a Firestore user document with UID, display name, email, role, neighborhood, bio, verification flag, counters, and server timestamp. For social sign-in, a default donor profile is created only if one does not already exist. Firestore profile creation failures are swallowed and registration continues; `AuthContext` then supplies a fallback profile.

## 6.3 Firestore authorization overview

The rules define helper functions `isSignedIn`, `isOwner`, `isAdmin`, and schema-like validators. See [Firestore data model](#8-firestore-data-model) and [security findings](#14-security-validation-and-error-handling).

- `users`: any authenticated user can read; owner can create/update within constraints; admin can update/delete.
- `food_listings`: public read; signed-in owner can create; donor/admin can update/delete; a non-owner can update only a constrained `status` field.
- `reservations`: any signed-in user can read; signed-in claimant can create a reservation where `claimantId` matches their auth UID; claimant/admin can update status; admin can delete.
- `notifications`: only the matching signed-in user can read/update/delete; creation requires matching `userId`.
- `reports`: signed-in users can create open reports; only admins can read/update/delete.

The rules are the actual authorization layer for direct client Firestore access. Client-side checks are UX controls only.

---

# 7. Feature walkthroughs

## 7.1 Food listings and donation

**Key files:** `FoodForm.jsx` → `useCreateListing.js` → `foodSchema.js` → `foodService.js` → Firestore `food_listings`.

### Creation sequence

1. `/donate` renders `FoodForm`.
2. The form manages title, description, category, servings, weight, best-before, pickup address, neighborhood/coordinates, contact info, dietary tags, and image URL in local React state.
3. `LocationPicker` updates the neighborhood and coordinates.
4. `FoodImageUpload` uploads an image through the Firebase Storage helper and returns a download URL.
5. On submit, `useCreateListing` validates values using `foodListingSchema.safeParse`.
6. `createFoodListing(payload, currentUser)` normalizes values, computes a seven-character geohash, and constructs the Firestore listing record.
7. If a signed-in user is available, the service attempts `addDoc(collection(db, 'food_listings'), ...)` with `serverTimestamp()`.
8. It also writes a client-side localStorage listing and returns a normalized object. The form shows a success toast and navigates to `/my-listings`.

### Listing reads

`useFoodListings()` attaches `subscribeFoodListings()` to a query limited to 100 documents. It merges remote records with local seeded/demo listings, sorts remote listings by `createdAt`, and exposes `listings`, `loading`, `error`, `refresh`, `setStatus`, and `removeListing`.

The `/food` page applies search, category, and status filters in memory. `FoodCard` displays a listing and embeds `ClaimFoodButton`. `FoodDetails` is used as the selected-listing detail surface.

### Status and delete operations

`updateFoodListingStatus()` uses `updateDoc(food_listings/{listingId}, { status })`, then updates localStorage. `deleteFoodListing()` calls `deleteDoc`, then removes the local item. Both catch Firestore errors and still perform the local update.

<details>
<summary>Representative listing service contract</summary>

```js
// Conceptual shape used by the service; the actual service also normalizes
// values, calculates geohash, writes serverTimestamp and local fallback data.
{
  title,
  description,
  category,
  servings,
  weightLbs,
  bestBefore,
  pickupAddress,
  neighborhood,
  coordinates: { lat, lng },
  geohash,
  dietaryTags,
  imageUrl,
  status: "available",
  donorId,
  donorName,
  createdAt
}
```
</details>

**Important implementation notes**
- `fetchFoodListings()` does not filter to `status == 'available'`; the feed page can show multiple statuses and offers a status filter.
- The service uses a maximum of 100 remote listings, not pagination.
- The fallback data includes sample listings with hard-coded coordinates and identities.
- `MyListingsPage` currently receives the shared all-listings collection from `useFoodListings()` and does not filter by the signed-in user's `donorId`. Despite the route label, the page can display other donors' listings.
- Firestore `bestBefore` is written as the form's string value (datetime-local input), while `createdAt` is a Firestore timestamp. The blueprint/docs should not imply a consistent Firestore Timestamp type for `bestBefore`.

## 7.2 Reservations and pickup

**Key files:** `ClaimFoodButton.jsx` → `useReservations.js` → `reservationService.js`.

### Claim sequence

1. `FoodCard` compares the signed-in UID to the listing's `donorId` and disables claiming one's own listing.
2. `ClaimFoodButton` checks availability and prevents duplicate clicks while a claim is in progress.
3. `useReservations.claimFood(listing)` calls `claimFoodListing(listing, user)`.
4. The service rejects a claim on the user's own listing.
5. It generates a short pickup code in the form `SAP-###`.
6. It creates a `reservations` document with listing ID/title, donor name, claimant UID/name, pickup code, `confirmed` status, and timestamp.
7. It creates a notification for the claimant.
8. It changes the listing status to `reserved`, writes a local reservation, and returns it.
9. The UI shows a success toast containing the pickup code.

### Reservation retrieval and status

`fetchReservations(user)` and `subscribeReservations(userId, ...)` query `reservations` with `where('claimantId', '==', user.uid)` and a limit of 50. `useReservations` listens for auth readiness, subscribes by UID, and exposes `claimFood` and `changeStatus`.

`updateReservationStatus(reservationId, status)` updates the reservation document and local fallback. When status becomes `picked_up`, it marks the related listing `completed`; when status becomes `cancelled`, it marks the listing `available`.

**Consistency and security risks**
- Reservation creation and listing status update are not atomic. Two users can race to claim the same available listing.
- Pickup-code generation uses `Math.random()` and only three digits after the prefix; it is not a secure verification token.
- The Firestore rule permits the claimant to update reservation status. It does not constrain allowed status transitions beyond membership in the enum.
- The listing status update is not tied by rule to a reservation state transition or validated claimant/listing relationship.
- `updateReservationStatus` looks up the reservation in localStorage to determine its listing ID. A remote reservation missing from local cache may not trigger the listing update.
- On Firestore write failure, local fallback behavior may still return a successful-looking reservation.

**Recommended next design:** perform claim logic in a trusted server/Cloud Function or a Firestore transaction that reads the listing, verifies `available`, writes the reservation, and updates the listing in one atomic operation. Add idempotency and server-generated pickup codes.

## 7.3 Nearby food discovery

**Key files:** `nearby/page.js`, `useUserLocation.js`, `locationService.js`, `useNearbyFood.js`, `distanceCalculator.js`, `FoodMap.jsx`, `geohashService.js`.

### Current flow

1. `/nearby` starts with an empty `DEFAULT_LOCATION`.
2. The user clicks **Use Current Location**.
3. `requestBrowserLocation()` invokes `navigator.geolocation.getCurrentPosition`.
4. Coordinates are rounded to four decimal places.
5. The service calls Nominatim reverse geocoding to resolve a city/town/neighborhood label. If that lookup fails, it retains `Unknown location` while still returning coordinates.
6. `useNearbyFood(location, radiusMiles)` reads the same shared listing feed from `useFoodListings()`.
7. Each listing's distance is calculated using the Haversine formula in `calculateDistanceMiles`.
8. The list is filtered by the selected radius (1, 2, 3, or 5 miles) and sorted by distance.
9. `FoodMap` renders a custom SVG/grid-based schematic with listing markers. It is not a tile-based map provider; zoom is a visual scale adjustment.

### Geohash implementation versus query implementation

`encodeGeohash(latitude, longitude, precision=7)` implements standard alternating longitude/latitude bisection and Base32 encoding. `matchesGeohashPrefix()` compares a prefix. `createFoodListing()` stores a precision-7 geohash. `firestore.indexes.json` defines a composite index on `food_listings.geohash` and `bestBefore`.

However, the inspected `fetchFoodListings()` and `subscribeFoodListings()` functions only query the collection with `limit(100)`. The geohash range/prefix is not used to retrieve nearby documents. The current nearby feature downloads the capped listing set and filters it in the browser.

The distance helper returns `null` for missing/invalid coordinates. `useNearbyFood` currently converts a null distance to `0.6` miles, which can incorrectly make listings with missing coordinates appear nearby.

**Recommended scalable implementation:** calculate geohash query bounds around the user's coordinates, query each relevant range with Firestore range filters, deduplicate results, then apply exact Haversine distance and radius filtering client-side. Also filter expired/unavailable listings as required by product behavior. For larger scale, use a well-tested geohash library or Firebase's documented geoquery approach rather than relying on prefix equality alone.

## 7.4 Profile and user metrics

**Key files:** `UserProfile.jsx`, `useUserProfile.js`, `userService.js`, `AuthContext.js`.

`useUserProfile()` reads the authenticated user from context and attaches a live listener to `users/{uid}`. `saveUserProfile()` writes updates to localStorage and Firestore; it also attempts to update Firebase Auth's display name when `displayName` changes.

`userService.js` includes:
- `getUserProfile(firebaseUser)`
- `subscribeUserProfile(firebaseUser, onData, onError)`
- `saveUserProfile(firebaseUser, updates)`
- `getUserClaimedMetrics(userId)`: queries reservations by `claimantId`.
- `getUserDonatedMetrics(userId)`: queries food listings by `donorId`.

The profile component uses the two metric queries to set `mealsClaimed` and `mealsShared` counts. It does not currently calculate rescued pounds (`poundsRescued` remains initialized to zero).

**Source issue to fix:** `UserProfile.jsx` imports `getUserMetrics` and `promise` from Zod, but the inspected `userService.js` does not export `getUserMetrics`, and `promise` is unused. This can cause a module export/build error. The metric effect should also guard against a null `userId`, and handle a `null` result before reading `.length`. The current `setMetrics({ ...metrics, ... })` closes over a render's metrics value; a functional state update is safer.

**Data correctness issue:** the profile form allows changing `role`, but Firestore rules intentionally prevent owners from changing their role. `saveUserProfile` catches the failed Firestore write and still returns local data, so the role may appear changed locally without being persisted remotely. Role assignment should be controlled by trusted code/admin policy, not a normal profile editor.

## 7.5 Notifications

**Key files:** `notificationService.js`, `useNotifications.js`, `NotificationList.jsx`.

Notifications are stored in `notifications/{notificationId}` with `userId`, `type`, `title`, `message`, `read`, and `createdAt`.

- `fetchNotifications(userId)` queries by `userId`, limits to 50, normalizes timestamps, and stores the remote result in localStorage.
- `subscribeNotifications()` listens to the same user query.
- `createNotification()` writes a Firestore document for a signed-in user, then prepends the record to localStorage.
- `markNotificationRead(id)` updates one document.
- `markAllNotificationsRead(userId)` queries unread notifications and uses a Firestore batch to set `read: true`.

The `markAllNotificationsRead` local update currently marks every item in the local notification store as read, not only the supplied user's items. This matters if the browser has stale/mixed local data.

## 7.6 Impact dashboard

**Key files:** `impactService.js`, `useImpactMetrics.js`, `ImpactCards.jsx`, `ImpactCharts.jsx`.

`useImpactMetrics()` consumes `useFoodListings()` and derives metrics with `buildImpactMetrics(listings)`. The service adds current listing servings and weights to hard-coded baseline totals (`3247` meals, `4890` lbs) and returns fixed active-neighbor count (`186`), a fixed monthly history array, and a fixed category breakdown.

These values are not calculated from a complete historical Firestore dataset. The page copy calls the figures live aggregate metrics, but the source does not establish that claim. Treat them as demonstration values until a reliable aggregation pipeline is implemented.

**Recommended implementation:** maintain per-user and platform aggregate documents from trusted backend triggers when listing/reservation status changes. Define whether impact counts created, reserved, picked-up, or completed meals; avoid counting active and historical items twice. Store source events and formula/version metadata so estimates are auditable.

## 7.7 Meal requests

**Key file:** `src/app/(dashboard)/requests/page.js`.

The Requests page declares `INITIAL_REQUESTS` in the page module and manages them with `useState`. Search and urgency filters are client-side. Clicking **Offer a Meal** flips `offered` to true in memory and shows a toast.

No Firestore collection service, persistence, authenticated requester identity, notification write, or API request is connected to this page in the inspected source. The toast says the requester has been notified, but the handler only updates local React state and displays the toast. Treat this feature as a UI prototype, not a completed request/offer workflow. `src/requests.json` exists but is empty.

## 7.8 Admin console

**Key files:** `src/app/admin/*`, `useAdminData.js`, `adminService.js`, admin components.

The admin hook subscribes to users and reports and reuses `useFoodListings()` for listings. It exposes actions to toggle verification, toggle user status, resolve reports, change listing status, and delete listings.

`adminService.js` includes Firestore reads/writes for users and reports, plus localStorage fallback fixtures. User and report queries are capped at 100. User verification writes `verified`; user status writes a `status` field; reports can be resolved/dismissed.

**Important mismatch:** `firestore.rules` allows an admin to update users, but `isValidUser` does not include a `status` property in the declared profile validator. The rules' owner update path preserves role and verified status; the admin path is broad. The admin service's `toggleUserStatus()` writes a status field, but the user schema in `docs/firestore-schema.md` and the validation helper do not define it. Review and formalize suspension semantics before relying on them.

The admin layout uses only `AuthGuard`; it does not check the user's role before rendering admin pages. Firestore rules protect some admin data, but the `users` collection is readable by any signed-in user. Admin UI access should be role-gated for UX and every privileged read/write must be enforced by Security Rules or trusted server code.

---

# 8. Firestore data model

The collection constants are defined in `src/lib/firebase/firestore.js`:

```js
{
  USERS: "users",
  FOOD_LISTINGS: "food_listings",
  RESERVATIONS: "reservations",
  REQUESTS: "meal_requests",
  NOTIFICATIONS: "notifications",
  REPORTS: "reports",
  IMPACT_SNAPSHOTS: "impact_snapshots"
}
```

The inspected rules and schema documentation explicitly define `users`, `food_listings`, `reservations`, `notifications`, and `reports`. `meal_requests` and `impact_snapshots` appear in the collection constants, but no matching Firestore rules or implemented service usage were identified in the inspected application flow.

## 8.1 Collections and principal fields

| Collection | Document ID | Main fields | Main access pattern |
|---|---|---|---|
| `users` | Firebase UID | `uid`, `displayName`, `email`, `role`, `neighborhood`, `bio`, `verified`, `mealsShared`, `mealsClaimed`, `createdAt` | `users/{uid}` document read/listener |
| `food_listings` | Auto ID | `title`, `description`, `category`, `servings`, `weightLbs`, `bestBefore`, `pickupAddress`, `neighborhood`, `coordinates`, `geohash`, `dietaryTags`, `imageUrl`, `status`, `donorId`, `donorName`, `createdAt` | collection query/listener, document update/delete |
| `reservations` | Auto ID | `listingId`, `listingTitle`, `donorName`, `claimantId`, `claimantName`, `pickupCode`, `status`, `createdAt` | `where('claimantId', '==', uid)` |
| `notifications` | Auto ID | `userId`, `type`, `title`, `message`, `read`, `createdAt` | `where('userId', '==', uid)` |
| `reports` | Auto ID | `targetType`, `targetTitle`, `reporter`, `reason`, `status`, `createdAt` | admin collection query; report create |

### Reservation relationship

```mermaid
erDiagram
    USERS ||--o{ FOOD_LISTINGS : donates
    USERS ||--o{ RESERVATIONS : claims
    FOOD_LISTINGS ||--o{ RESERVATIONS : referenced_by
    USERS ||--o{ NOTIFICATIONS : receives
    USERS ||--o{ REPORTS : submits
```

These are logical references by UID/document ID, not Firestore-enforced relational foreign keys. A reservation stores a listing ID and denormalized listing/donor/claimant display fields.

## 8.2 Composite indexes

`firestore.indexes.json` declares:

| Collection | Fields |
|---|---|
| `food_listings` | `status ASC`, `createdAt DESC` |
| `food_listings` | `geohash ASC`, `bestBefore ASC` |
| `reservations` | `claimantId ASC`, `createdAt DESC` |
| `notifications` | `userId ASC`, `createdAt DESC` |
| `reports` | `status ASC`, `createdAt DESC` |

Some current service queries do not include the matching `orderBy` clauses. The index declarations may support planned query patterns, but index presence does not prove that the corresponding query is implemented.

## 8.3 Schema drift to reconcile

- Firestore rules require `coordinates` to be a map and `geohash` to be exactly seven characters.
- `foodListingSchema` makes coordinates optional, while the form supplies zero coordinates by default. Validate real coordinates before publishing if nearby discovery depends on them.
- Firestore rules permit reservation statuses `confirmed`, `picked_up`, `cancelled`; the older schema docs also list those states.
- Food listing status values are `available`, `reserved`, `completed`, `expired`.
- `bestBefore` is documented inconsistently as ISO string/timestamp; the current form submits a datetime-local string.
- `users` profile schema does not declare `status`, although admin service writes it.
- `meal_requests` and `impact_snapshots` are declared constants but not fully implemented collections in this source snapshot.

---

# 9. API and external integrations

## 9.1 Next.js HTTP endpoint

| Method | Path | Implementation | Response |
|---|---|---|---|
| `GET` | `/api/health` | `src/app/api/health/route.js` | `200` JSON with `status`, `service`, and ISO `timestamp` |

Example response:

```json
{
  "status": "ok",
  "service": "shareaplate",
  "timestamp": "2026-12-15T00:00:00.000Z"
}
```

The timestamp is generated at request time. This endpoint is a liveness response; it does not verify Firestore connectivity or Firebase Auth.

## 9.2 Firebase SDK operations

There are no project-defined REST endpoints for listing CRUD, reservations, profiles, notifications, or admin data. Those operations use the Firebase client SDK directly:

| Domain | SDK operations used |
|---|---|
| Auth | `signInWithEmailAndPassword`, `createUserWithEmailAndPassword`, `signInWithPopup`, `sendPasswordResetEmail`, `signOut`, `updateProfile`, `onAuthStateChanged` |
| Firestore | `collection`, `doc`, `getDoc`, `getDocs`, `addDoc`, `setDoc`, `updateDoc`, `deleteDoc`, `query`, `where`, `limit`, `onSnapshot`, `serverTimestamp`, `writeBatch` |
| Storage | `ref`, `uploadBytes`, `getDownloadURL` |

### Common data lifecycle

```mermaid
flowchart LR
    UI[Client Component] --> Hook[Feature hook]
    Hook --> Service[Feature service]
    Service --> SDK[Firebase Web SDK]
    SDK --> Rules[Firestore / Storage Security Rules]
    Rules --> DB[(Firebase resource)]
    DB --> Snapshot[Promise result or onSnapshot]
    Snapshot --> Hook
    Hook --> UI
```

Firebase Security Rules are evaluated by Firebase for direct client requests. There is no custom API gateway or backend controller layer in this flow.

## 9.3 External service: Nominatim

`src/features/discovery/services/locationService.js` calls:

`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat={lat}&lon={lng}`

- Method: `GET`
- Parameters: rounded `lat`, `lon`, and `format=jsonv2`
- Use: reverse geocoding browser GPS coordinates into a readable place label
- Error handling: non-2xx response throws; the catch logs the failure and keeps the fallback label
- No API key is configured in the inspected source

The code does not show a custom User-Agent header, caching layer, proxy, or rate-limiting strategy. Review the provider's usage policy and production requirements before depending on this endpoint at scale.

## 9.4 Authentication token handling

The auth service obtains Firebase ID tokens and writes them to a `firebase-auth-token` cookie using `js-cookie`. The application context itself uses Firebase Auth's `onAuthStateChanged` rather than reading that cookie. No server route was found that validates the cookie. Do not use this client-readable cookie as proof of identity in future server endpoints without verifying the ID token using a trusted Firebase Admin SDK environment.

---

# 10. State management and data flow

There is no Redux store or other dedicated global state library in the inspected code.

| State category | Mechanism | Examples |
|---|---|---|
| Auth/profile global state | React Context | `AuthContext.js` |
| Theme global state | `next-themes` context/provider | `ThemeContext.jsx` |
| Feature/server data | Custom React hooks + Firestore listeners | `useFoodListings`, `useReservations`, `useUserProfile`, `useNotifications` |
| Page interaction state | `useState`, `useMemo` | Search terms, filters, selected listing, zoom, form fields |
| Derived data | `useMemo` and service functions | Nearby listing distance, filtered food feed, impact metrics |
| Offline/demo fallback | `localStorage` | Listings, reservations, profile, notifications, admin sample data |

### Hook-to-service map

| Hook | Service dependency | Returned state/actions |
|---|---|---|
| `useAuth` | `authService` + `AuthContext` | user/profile/loading, login/register/socialLogin/resetPassword/logout |
| `useFoodListings` | `foodService` | listings/loading/error, refresh/setStatus/removeListing |
| `useCreateListing` | `foodService`, `foodSchema` | submitListing/submitting/error |
| `useReservations` | `reservationService` | reservations/loading, claimFood/changeStatus/refresh |
| `useNearbyFood` | `useFoodListings`, distance utility | radius-filtered listings |
| `useUserLocation` | `locationService` | location/locating/error/detectLocation |
| `useUserProfile` | `userService` | profile/loading/saving/updateUserProfile/refresh |
| `useNotifications` | `notificationService` | notification list/loading and read actions |
| `useImpactMetrics` | `impactService` logic + listings | derived metrics/loading |
| `useAdminData` | `adminService` + `useFoodListings` | users/listings/reports and moderation actions |

### Realtime subscriptions

`onSnapshot` is used for:
- User profile in `AuthContext` and `useUserProfile`.
- Food listings in `useFoodListings`.
- Reservations in `useReservations`.
- Notifications in `useNotifications`.
- Admin users and reports in `useAdminData`.

Each subscription returns an unsubscribe function, which is generally returned from the hook's `useEffect` cleanup.

### localStorage caveat

The local fallback layer is useful for prototypes and limited offline/demo behavior, but it is not a coherent offline-first synchronization system. Local seed records can be merged with Firestore records, and service methods sometimes swallow remote errors but still update local state. This can:
- show records that do not exist in Firestore,
- hide permission/network failures,
- make the UI report success even when remote persistence failed,
- mix seeded records across accounts if storage keys are not user-scoped,
- create duplicates or stale state after a later successful sync.

For production, explicitly model offline state and surface whether a mutation is confirmed by Firestore.

---

# 11. Components and shared UI

## 11.1 Public composition

`src/app/(public)/page.js` composes:
- `Navbar`
- `Hero`
- `HowItWorks`
- `Impact`
- `Testimonials`
- `Footer`

`about/page.js` is a standalone mission/charter page using `ImageWithFallback`, `Button`, and route constants.

## 11.2 Workspace composition

`src/app/(dashboard)/layout.js` composes `AuthGuard`, `Sidebar(mode="dashboard")`, and a responsive main content area. Each page composes feature-specific components and hooks.

Examples:
- `/food`: `FoodFilters`, `FoodCard`, `FoodDetails`, `Loading`, `EmptyState`, `ErrorState`.
- `/donate`: `FoodForm`, which composes `FoodImageUpload`, `LocationPicker`, and `useCreateListing`.
- `/nearby`: `FoodMap`, `NearbyFoodList`, `useUserLocation`, and `useNearbyFood`.
- `/profile`: `UserProfile`, which composes `VerificationBadge` and `useUserProfile`.
- `/notifications`: `NotificationList`.
- `/impact`: `ImpactCards` and `ImpactCharts`.

## 11.3 Component communication patterns

- Parent pages pass callbacks to child components, e.g. `FoodCard.onSelect`, `FoodCard.onClaimed`, `FoodMap.onSelectListing`.
- Hooks expose imperative actions and state to pages/components.
- Shared auth state is read through `useAuth()`.
- Forms keep controlled input state in the form component and delegate validation/submission to a hook.
- Firestore listeners update hook state, which causes subscribed components to rerender.

## 11.4 UI primitives

The `src/components/ui` files are local wrappers around Radix UI primitives and styling utilities. They are reusable presentation components, not domain services. Domain behavior should remain in `src/features/*`.

---

# 12. Configuration and environment

## 12.1 Environment variables

`src/lib/firebase/config.js` reads these public Next.js environment variables:

| Variable | Firebase setting |
|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | API key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Auth domain |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Project ID |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Storage bucket |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Messaging sender ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | App ID |
| `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` | Analytics measurement ID |

The current source includes fallback Firebase project configuration values when environment variables are absent. These are client-side Firebase configuration identifiers, not server secrets; nevertheless, prefer explicit environment configuration per deployment and rely on Firebase Security Rules/App Check for protection. Never place service-account private keys or Admin SDK credentials in `NEXT_PUBLIC_*` variables.

Example `.env.local` template:

```dotenv
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=
```

No `.env.example` was present in the inspected tree.

## 12.2 Configuration files

| File | Purpose |
|---|---|
| `next.config.mjs` | Next.js options; minimal configuration |
| `jsconfig.json` | JavaScript alias configuration |
| `postcss.config.mjs` | Tailwind v4 PostCSS plugin |
| `tailwind.config.js` | Theme/content customization |
| `eslint.config.mjs` | Flat ESLint config extending Next core web vitals |
| `.eslintrc.json` | Legacy ESLint config also present |
| `components.json` | shadcn-style generator settings |
| `firebase.json` | Firebase CLI rules/index paths |
| `firestore.indexes.json` | Firestore composite indexes |
| `firestore.rules` | Firestore authorization |
| `storage.rules` | Storage authorization |
| `firebase-blueprint.json` | Declarative data model blueprint |
| `.idx/dev.nix` | Firebase Studio development environment |
| `.idx/mcp.json` | Workspace MCP integration configuration |
| `.idx/integrations.json` | Firebase Studio integrations metadata |
| `.vscode/settings.json` | Editor settings |

## 12.3 Install and run

Requirements: a supported Node.js version for Next.js 14 and npm. The repository does not pin a Node version in a root `.nvmrc`/`engines` declaration in the inspected tree.

```bash
git clone https://github.com/ChandraSekhar0711/ShareAPlate.git
cd ShareAPlate
npm install
```

Create `.env.local` using the variables above, then:

```bash
npm run dev
```

Open `http://localhost:3000`.

Production build and run:

```bash
npm run build
npm run start
```

Lint script as currently declared:

```bash
npm run lint
```

The script maps to `next lint`. Verify this script against the installed Next.js version and current lint configuration; the repository contains both a legacy `.eslintrc.json` and a flat `eslint.config.mjs`, so choose one supported configuration path and remove ambiguity.

---

# 13. Dependencies

The following are the important direct dependencies from `package.json`. The lockfile resolves exact transitive versions.

| Package | Purpose / observed integration |
|---|---|
| `next` | App Router, layouts, pages, route handlers, production build |
| `react`, `react-dom` | Component runtime and hooks |
| `firebase` | Firebase Auth, Firestore, Storage browser SDK |
| `tailwindcss`, `@tailwindcss/postcss` | Utility CSS and PostCSS integration |
| `@radix-ui/*` | Accessible primitives wrapped in `src/components/ui` |
| `class-variance-authority` | Variant-based component styling |
| `clsx`, `tailwind-merge` | Conditional class composition and Tailwind class conflict merging |
| `lucide-react` | Icons throughout the UI |
| `zod` | Auth and food listing schema validation |
| `@hookform/resolvers`, `react-hook-form` | Form integration dependencies; the inspected `FoodForm` and auth forms primarily use controlled React state and direct Zod parsing |
| `recharts` | Impact charts |
| `date-fns` | Date utilities dependency |
| `next-themes` | Theme switching/provider |
| `sonner` | Toast notifications |
| `js-cookie` | Client-readable Firebase ID token cookie |
| `react-day-picker` | Calendar primitive dependency |
| `embla-carousel-react` | Carousel primitive dependency |
| `cmdk` | Command menu primitive |
| `input-otp` | OTP input primitive |
| `react-resizable-panels` | Resizable panel primitive |
| `vaul` | Drawer primitive |
| `geist` | Font package dependency |
| `tailwindcss-animate` | Animation utility dependency |
| `@tailwindcss/postcss` | Tailwind v4 PostCSS plugin |
| `eslint`, `eslint-config-next`, `@eslint/eslintrc` | Lint tooling and compatibility layer |
| `postcss`, `autoprefixer` | CSS processing |

---

# 14. Security, validation, and error handling

## 14.1 Validation layers

- Auth forms use `loginSchema`, `registerSchema`, and `forgotPasswordSchema` from `authSchema.js`.
- Food listing creation uses `foodListingSchema` before calling the service.
- Firestore Security Rules validate important fields again for user, listing, reservation, notification, and report writes.
- Storage rules restrict uploads to authenticated users writing under their own `food-listings/{userId}/` prefix, with a size limit under 5 MB and image MIME type.

Client validation improves usability; Security Rules are required because client-side code can be modified or bypassed.

## 14.2 High-priority security observations

1. **Admin page authorization:** `src/app/admin/layout.js` wraps content in `AuthGuard` only. It does not verify the current user's role. Add role-aware route gating for UX, but also ensure all privileged Firestore operations are protected by `isAdmin()` rules.
2. **User directory exposure:** Firestore rules allow any signed-in user to read the entire `users` collection. If profiles contain email or other personal data, this is broader than necessary. Restrict reads to self/admin or expose a carefully selected public profile projection.
3. **Reservation read exposure:** any authenticated user can read every reservation document. Restrict reads to claimant, donor associated with the listing, and admin as appropriate.
4. **Listing status manipulation:** the non-owner listing update rule allows status-only changes for any non-owner, but does not prove the user has a valid reservation. Tighten this through transaction/backend logic and rule conditions where possible.
5. **Client-readable token cookie:** `js-cookie` stores the Firebase ID token in a JavaScript-readable cookie. Do not use it as an authorization session on the server. If server-side auth is introduced, verify Firebase ID tokens or exchange for an HttpOnly session cookie.
6. **Pickup code strength:** three random digits are predictable and have a small search space. Generate a stronger server-side code and rate-limit verification attempts.
7. **No server-side transaction boundary:** a client can partially complete a claim flow. Move sensitive multi-document state transitions to a trusted backend/Cloud Function or transaction.
8. **Storage rules:** public read is allowed for uploaded listing images. Confirm that this is intentional and that metadata/content-type validation is sufficient.
9. **Firebase App Check:** no App Check initialization/enforcement was found in the inspected source. Consider enabling it for supported Firebase products.
10. **Sensitive listing data:** the listing object includes pickup instructions and contact information in the UI payload. Public Firestore reads mean those fields may be visible before a reservation. Split public listing data from private pickup/contact data if privacy is a product requirement.

## 14.3 Validation mismatch

The client `foodListingSchema` permits optional coordinates and image URL, while Firestore rules require a coordinates map and seven-character geohash and validate several string lengths. The service fills defaults, but zero coordinates can pass through. Align client schema, service normalization, and rules to a single explicit contract.

## 14.4 Error handling behavior

Many services catch Firestore errors and silently fall back to localStorage. This is convenient during prototyping but weak for production diagnostics. The UI may show a successful action even when remote persistence failed. Prefer explicit result states such as `saved remotely`, `saved locally/offline`, or `failed`, and log errors with actionable context without exposing secrets.

---

# 15. Build, deployment, and operations

## 15.1 Build/runtime

- Development: `next dev` via `npm run dev`.
- Production compilation: `next build`.
- Production server: `next start`.
- Lint: `next lint` via the package script.
- Health probe: `GET /api/health`.

## 15.2 Firebase deployment configuration

`firebase.json` points to:
- `firestore.rules`
- `firestore.indexes.json`
- `storage.rules`

Typical Firebase CLI deployment commands (requires Firebase CLI authentication and a selected project):

```bash
firebase use <firebase-project-id>
firebase deploy --only firestore:rules,firestore:indexes,storage
```

Deploy the Next.js application to a compatible hosting platform separately. No committed GitHub Actions workflow, Vercel project config, Dockerfile, or deployment pipeline was found in the inspected tree. The repository contains `.idx` Firebase Studio configuration, which is a development environment configuration, not by itself a production deployment pipeline.

## 15.3 Runtime requirements

- Browser access to Firebase Auth, Firestore, and Storage.
- Geolocation permission for GPS-centered discovery.
- Network access to Nominatim for reverse geocoding.
- Correct Firebase project config and deployed security rules/indexes.
- A hosting environment compatible with Next.js 14.

---

# 16. Known gaps and recommended improvements

The items below are recommendations based on the source review; they are not claims that the functionality already exists.

| Priority | Finding | Why it matters | Recommended action |
|---|---|---|---|
| Critical | Admin layout only checks authentication | Non-admin users can open admin UI routes | Add role-aware UI guard and enforce admin-only access in rules/server |
| Critical | Claim flow uses separate writes | Concurrent claims and partial failures can desynchronize reservation/listing state | Use Firestore transaction or trusted Cloud Function |
| Critical | All signed-in users can read all users and reservations | Over-broad personal/reservation data access | Restrict collection reads to owner/claimant/donor/admin as appropriate |
| High | `UserProfile.jsx` imports missing `getUserMetrics` export | Likely build/module error | Remove unused import or implement/export the function; run build |
| High | `MyListingsPage` displays the shared listing feed without donor filter | Users may see/manage listings belonging to other donors | Filter by authenticated UID and enforce ownership in rules |
| High | `updateFoodListingStatus`/delete catch remote errors and still update local data | UI may claim success without remote persistence | Return explicit remote/local/error outcome and show it to user |
| High | Geohash is stored but not used in nearby query | Nearby search reads only up to 100 listings | Implement geohash bounds/range queries and exact distance post-filter |
| High | Missing coordinates are assigned a distance of 0.6 miles | Listings with invalid coordinates can appear nearby | Exclude null-distance listings; validate coordinates on create |
| High | Requests page is in-memory sample UI | Offers are not persisted or sent to requesters | Implement `meal_requests`, offer records, notification delivery, and rules |
| High | Impact values include hard-coded totals/history | Dashboard metrics are not true live platform aggregates | Build auditable aggregation pipeline from completed events |
| High | Profile role field is editable but owner rules prohibit role changes | UI can show a role change that does not persist | Remove role editing or route role changes through admin/trusted backend |
| High | Reservation pickup code uses `Math.random()` and only 3 digits | Weak against guessing | Generate stronger server-side codes and verify securely |
| Medium | Local fallback fixtures are not scoped to authenticated user | Demo records can leak between account views on a shared browser | Remove production fixtures or scope caches by UID |
| Medium | Listing feed uses fixed `limit(100)` without pagination | New/older listings may be omitted | Add ordering, cursor pagination, and status filters |
| Medium | Nominatim is called directly from browser without caching/throttling | Provider usage and availability constraints | Cache geocoding results and review policy; consider a server proxy if required |
| Medium | Profile metric effect does not guard null user ID or null query result | Runtime errors possible during initial load/error | Guard UID, handle empty/error states, use functional state updates |
| Medium | `markAllNotificationsRead` marks all local cached notifications read | Local cache can contain stale or other-user entries | Filter local state by current user and update only matching docs |
| Medium | Firestore schema docs and rules have mismatches | Harder to reason about data integrity | Treat rules and typed schema as contract; add automated tests |
| Medium | Both flat and legacy ESLint configs exist | Tooling behavior can be ambiguous | Consolidate lint configuration and validate `npm run lint` |
| Medium | No `.env.example` or Node version declaration | Onboarding/deployment drift | Add `.env.example`, `.nvmrc` or `engines`, and setup docs |
| Medium | No automated tests found in inspected tree | Regressions can pass unnoticed | Add unit tests for validators, distance/geohash, and integration tests for Firestore flows |

## 16.1 Suggested target architecture

```mermaid
flowchart TD
    Client[Next.js Client UI]
    Hooks[Feature hooks]
    Read[Read services / Firestore listeners]
    Trusted[Trusted backend: Cloud Functions or Next server with Admin SDK]
    Auth[Firebase Auth]
    Rules[Firestore Rules + App Check]
    DB[(Firestore)]
    Storage[(Firebase Storage)]
    Aggregates[(User/platform aggregate documents)]

    Client --> Hooks --> Read --> Rules --> DB
    Client --> Auth
    Client --> Storage
    Client --> Trusted
    Trusted --> Auth
    Trusted --> DB
    Trusted --> Aggregates
    DB --> Read
```

Keep realtime read subscriptions where they provide value. Move operations requiring multi-document consistency, role changes, pickup verification, report moderation, and aggregate updates to trusted server-side code. Do not expose Admin SDK credentials to the browser.

---

# 17. Developer quick reference

## 17.1 Add a new page/route

1. Create `src/app/<route-segment>/page.js`.
2. Add a `layout.js` only if the route needs a shared shell.
3. If authenticated, wrap the route subtree in `AuthGuard` or place it under `(dashboard)`.
4. Add a constant to `src/lib/constants/routes.js`.
5. Add a navigation item to the relevant array if it should appear in the sidebar/navbar.
6. Keep domain logic in `src/features/<domain>` rather than embedding all data access in the page.

Example:

```jsx
// src/app/(dashboard)/example/page.js
'use client';

export default function ExamplePage() {
  return <main><h1>Example</h1></main>;
}
```

## 17.2 Create a feature component

1. Create `src/features/<feature>/components/FeaturePanel.jsx`.
2. Keep the component focused on rendering and user interaction.
3. Accept data and callbacks through props.
4. Put reusable stateful behavior in a feature hook.
5. Put Firebase reads/writes in a service module.
6. Add validation schemas/constants alongside the feature where needed.

## 17.3 Add a Firestore query

```js
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db, COLLECTIONS } from '@/lib/firebase';

export async function getReservationsForClaimant(claimantId) {
  if (!claimantId) return [];

  const q = query(
    collection(db, COLLECTIONS.RESERVATIONS),
    where('claimantId', '==', claimantId)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((snapshotDoc) => ({
    id: snapshotDoc.id,
    ...snapshotDoc.data(),
  }));
}
```

Use `collection()` + `getDocs()` for a collection query. Use `doc(db, collectionName, documentId)` + `getDoc()` for one known document. If the query combines filters and ordering, verify the required composite index.

## 17.4 Add a realtime listener

```js
import { collection, onSnapshot, query, where } from 'firebase/firestore';

export function subscribeToClaimantReservations(db, claimantId, onData, onError) {
  if (!claimantId) {
    onData([]);
    return () => {};
  }

  const q = query(
    collection(db, 'reservations'),
    where('claimantId', '==', claimantId)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
    },
    onError
  );
}
```

Always return and invoke the unsubscribe callback from the owning React effect cleanup.

## 17.5 Add a new API route

Create `src/app/api/<name>/route.js` and export named HTTP method handlers such as `GET` or `POST`. Validate input, authenticate/authorize server-side, and return `NextResponse`. If the handler accesses Firebase data with elevated privileges, initialize Firebase Admin only in server-only code and never expose its credentials to the client.

## 17.6 Add/modify Firestore data

1. Update the service payload and normalization logic.
2. Update the client Zod schema if user input is involved.
3. Update `firestore.rules` validators and access conditions.
4. Update `firestore.indexes.json` if query shape requires it.
5. Update `docs/firestore-schema.md` and `firebase-blueprint.json`.
6. Test both authorized and unauthorized reads/writes using the Firebase Emulator Suite or a dedicated test project.
7. Deploy rules and indexes deliberately.

## 17.7 Modify an existing feature

Trace the vertical slice:
- Route page in `src/app/`
- Feature component in `src/features/<feature>/components/`
- Hook in `src/features/<feature>/hooks/`
- Service in `src/features/<feature>/services/`
- Schema/constants/utilities
- Firestore rules/indexes if persistence or query shape changes
- Shared route/navigation constants if navigation changes

## 17.8 Debugging checklist

- Check browser console for module/import errors and rejected promises.
- Check Network tab for Firebase and Nominatim requests.
- Check Firebase Console Authentication users and Firestore documents.
- Verify the signed-in Firebase UID matches `claimantId`, `donorId`, or `userId` in the relevant document.
- Verify exact field spelling/case (`claimantId` is case-sensitive).
- Check Firestore Security Rules and required composite indexes.
- Inspect localStorage keys beginning `shareaplate_` to identify fallback/demo records.
- Check `onSnapshot` error callbacks and ensure listeners are unsubscribed.
- Verify `.env.local` values point to the intended Firebase project.
- Run production build to catch unresolved imports and server/client boundary issues.

---

# 18. Troubleshooting

| Symptom | Likely cause | What to check |
|---|---|---|
| `Invalid document reference` | `doc()` called without a document ID or with the wrong number of path segments | Use `collection(db, name)` for collection queries; use `doc(db, name, id)` for one document |
| `getDoc()` used with a query | `getDoc` expects a document reference, not a query | Use `getDocs(queryRef)` |
| Firestore `permission-denied` | Security rule does not allow the operation or user UID/role does not match | Inspect `request.auth.uid`, document ownership fields, and rule conditions |
| Firestore query requires index | Composite query shape lacks a deployed index | Follow the error's index link or deploy `firestore.indexes.json` |
| Data appears despite Firestore failure | Service returned seeded/localStorage fallback | Inspect `shareaplate_*` localStorage keys and log remote errors |
| Nearby list includes odd distances | Missing coordinates mapped to a fallback distance | Exclude records with invalid coordinates |
| Nearby list misses listings | Feed is capped at 100 and no geohash range query/pagination exists | Implement bounded geoqueries and pagination |
| Admin page opens for ordinary account | Layout checks authentication, not role | Add role-aware UI guard and enforce admin rules |
| Profile role changes revert or do not persist | Firestore rules prevent owner role changes | Make role immutable to owner and provide trusted admin workflow |
| Profile metrics crash during startup | UID is null or service returned null and UI reads `.length` | Guard UID and normalize service errors to empty arrays |
| Claim appears successful but listing remains available | Reservation/listing writes are separate and errors are swallowed | Inspect both documents; replace with atomic claim operation |
| Image upload denied | Storage path UID differs from auth UID, MIME type is not image, or file is too large | Verify `food-listings/{auth.uid}/...`, content type, and <5 MB limit |
| Reverse geocoding label is unknown | Nominatim request failed or address fields were absent | Check browser network and geolocation permission |

---

# 19. Glossary

| Term | Meaning in this project |
|---|---|
| Donor | Member who creates a surplus food listing |
| Recipient / claimant | Member who reserves a food listing |
| Volunteer | Registration role intended for community support |
| Listing | A `food_listings` document representing available surplus food |
| Reservation | A `reservations` document linking a claimant to a listing |
| Claimant ID | `claimantId`, expected to equal the Firebase Auth UID of the member reserving food |
| Donor ID | `donorId`, expected to equal the Firebase Auth UID of the listing owner |
| Pickup code | Short code displayed after reservation; current implementation uses `SAP-` plus three random digits |
| Geohash | Base32 cell identifier computed from latitude/longitude; current code stores precision 7 |
| Haversine distance | Great-circle distance calculation used to rank/filter nearby listings |
| Firestore listener | `onSnapshot` subscription that streams document/query changes |
| Fallback data | Seeded records/localStorage values used when Firestore is empty or unavailable |
| Impact metrics | Current dashboard metrics; several are sample/baseline values rather than database-derived aggregates |
| AuthGuard | Client-side component that waits for Firebase Auth and redirects signed-out users |
| Route group | Next.js folder in parentheses that organizes routes without appearing in the URL |

---

# 20. Final architecture summary and onboarding checklist

## Architecture summary

ShareAPlate is a Next.js 14 App Router frontend organized by business feature. React Context provides global auth/profile and theme state. Feature hooks coordinate local component state with Firebase realtime listeners and service functions. Firebase Authentication handles identity, Firestore stores users/listings/reservations/notifications/reports, and Firebase Storage stores food images. Nearby discovery currently loads a capped listing set and calculates distances in the browser; it stores geohashes but does not yet use them for a geoquery. The only custom Next.js API route is a health endpoint. Several screens still contain seeded demo data or local-only behavior.

## New developer onboarding checklist

- [ ] Read this document and `README.md`.
- [ ] Review `src/app/layout.js`, `src/context/AuthContext.js`, and `src/lib/firebase/*`.
- [ ] Understand the route groups and `src/lib/constants/routes.js`.
- [ ] Configure `.env.local` for the intended Firebase project.
- [ ] Install dependencies with `npm install`.
- [ ] Run `npm run dev` and inspect `/`, `/login`, and `/dashboard`.
- [ ] Review `firestore.rules`, `storage.rules`, and `firestore.indexes.json` before changing data access.
- [ ] Trace one feature end-to-end (recommended: donation or reservation).
- [ ] Check localStorage fallback behavior while testing signed-in and signed-out states.
- [ ] Fix the missing `getUserMetrics` import/export in `UserProfile.jsx` and run a production build.
- [ ] Confirm admin authorization and Firestore collection read permissions before exposing real user data.
- [ ] Add tests for listing validation, geohash/distance, reservation atomicity, and access rules before production rollout.

---

## Source review limitations

This documentation was produced from the repository's `main` branch tree and selected source/configuration files. It describes behavior visible in the inspected source. It does not verify deployed Firebase project settings, live Firestore contents, production environment variables, hosting configuration in an external dashboard, OAuth provider console setup, or actual runtime behavior in a browser. Binary image contents and the full generated `package-lock.json` were not semantically reviewed. Where runtime behavior depends on Firebase project configuration or external provider policy, that dependency is called out rather than assumed.


---

## Self-Pickup Claiming & Reservation Workflow (Updated)

### Status Progression
- **Food Listings (`food_listings.status`)**: `available` → `reserved` → `ready_for_pickup` → `picked_up` → `delivered` (legacy `onDelivery` and `completed` records remain supported for backward compatibility).
- **Reservations (`reservations.status`)**: `reserved` → `accepted` → `picked_up` → `completed`.
- **Immutable Terminal States**: `completed`, `rejected`, `cancelled`, `expired`. Once a reservation enters a terminal state, neither client logic nor Firestore Security Rules permit further modifications, and reclaiming the listing always creates a brand-new reservation document with a unique `requestId`.

### Atomic Transactions & Trusted Expiry
- All coupled `food_listings` + `reservations` updates (`claimFoodListing`, `acceptReservationByDonor`, `rejectReservationByDonor`, `verifyPickupHandoverByDonor`, `confirmReceivedByClaimant`, `cancelReservedClaim`, `expireReservationIfOverdue`) execute inside Firestore `runTransaction` calls to prevent concurrent double-claims and stale overwrites.
- Exact donor `pickupAddress`, `pickupInstructions`, `donorContact`, and `coordinates` are withheld on the reservation until the donor accepts (`status = accepted`).
- Reservation expiry is configurable via `NEXT_PUBLIC_RESERVATION_EXPIRY_MINUTES` (default `120` minutes, capped at listing `bestBefore`). Overdue reservations can be expired atomically via the authenticated server endpoint `POST /api/reservations/expire` (Firebase Admin SDK) or by participants.

### Manual Firebase Deployment Steps (`shareaplate-bb59a`)
1. Open **Firebase Console → Firestore Database → Rules** and publish the updated rules from `docs/firebase/firestore.rules`.
2. Open **Firebase Console → Firestore Database → Indexes** and ensure the composite indexes in `docs/firebase/firestore.indexes.json` are active (notably `reservations`: `donorId ASC, createdAt DESC` and `status ASC, expiresAt ASC`).
3. Ensure `NEXT_PUBLIC_FIREBASE_VAPID_KEY`, `FIREBASE_ADMIN_PROJECT_ID`, `FIREBASE_ADMIN_CLIENT_EMAIL`, and `FIREBASE_ADMIN_PRIVATE_KEY` (and optionally `NEXT_PUBLIC_RESERVATION_EXPIRY_MINUTES`) are set in environment secrets so background FCM pushes and `/api/reservations/expire` operate with Admin privileges.
