# ShareAPlate

Community-driven food sharing and waste-reduction platform built with **Next.js (App Router)**, **Tailwind CSS**, **shadcn/ui**, and **Firebase**.

## Folder Structure

- `src/app/(public)` — Landing (`/`) and About (`/about`) pages
- `src/app/(auth)` — Login, Register, and Forgot Password flows
- `src/app/(dashboard)` — Member workspace (`/dashboard`, `/donate`, `/food`, `/nearby`, `/requests`, `/my-listings`, `/profile`, `/notifications`, `/impact`)
- `src/app/admin` — Moderation console (`/admin`, `/admin/users`, `/admin/listings`, `/admin/reports`)
- `src/app/api/health` — Health check endpoint
- `src/features/*` — Domain modules (`auth`, `food-listings`, `discovery`, `reservations`, `users`, `notifications`, `impact`, `admin`)
- `src/components/layout` & `src/components/common` — Shared shell navigation and UI states
- `src/lib/firebase` — Modular Firebase App, Auth, Firestore, and Storage utilities
- `docs/` — Architecture, Firestore schema, user flows, and API design documentation

## Development

```bash
npm install
npm run dev
npm run build
npm run lint
```
