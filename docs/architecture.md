# ShareAPlate Architecture

## Overview

ShareAPlate is structured around **Next.js App Router route groups** and **feature-sliced business modules** under `src/features/`.

## Layer Boundaries

1. **Routing Layer (`src/app/`)**
   - `(public)`: Marketing landing page (`/`) and mission charter (`/about`).
   - `(auth)`: Email/social login (`/login`), role-aware registration (`/register`), and password reset (`/forgot-password`).
   - `(dashboard)`: Shared sidebar workspace covering `/dashboard`, `/donate`, `/food`, `/nearby`, `/requests`, `/my-listings`, `/profile`, `/notifications`, and `/impact`.
   - `admin`: Dedicated moderation shell for `/admin`, `/admin/users`, `/admin/listings`, and `/admin/reports`.
   - `api`: Lightweight App Router handlers (`/api/health`).

2. **Feature Modules (`src/features/`)**
   Each domain (`auth`, `food-listings`, `discovery`, `reservations`, `users`, `notifications`, `impact`, `admin`) encapsulates its own UI components, React hooks, Firebase/data services, Zod schemas, and constants.

3. **Shared UI & Infrastructure (`src/components/`, `src/lib/`, `src/context/`)**
   - `src/components/layout/`: Public `Navbar`, `Footer`, and workspace `Sidebar`.
   - `src/components/common/`: Standardized `Loading`, `EmptyState`, and `ErrorState` views.
   - `src/components/ui/`: Reusable Radix/shadcn primitives.
   - `src/lib/firebase/`: Modular Firebase App, Auth, Firestore, and Storage setup.
