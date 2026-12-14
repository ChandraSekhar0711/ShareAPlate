# ShareAPlate Application Blueprint

## Overview

ShareAPlate is a community-driven food sharing platform built with Next.js App Router, Tailwind CSS v4, shadcn/ui, and Firebase. It connects home cooks, local cafes, pickup volunteers, and neighbors to reduce food waste and share surplus meals safely and for free.

## Implemented Architecture & Features

- **Public Routes (`src/app/(public)`)**: Editorial landing page (`/`) and community charter (`/about`) with custom-generated photography.
- **Authentication (`src/app/(auth)`, `src/features/auth`)**: Login, role-based registration (`donor`, `recipient`, `volunteer`), password reset, and Google/Apple Firebase Auth integration.
- **Community Workspace (`src/app/(dashboard)`)**:
  - `/dashboard`: Overview with impact metrics, fresh listings, and active reservations.
  - `/donate`: Surplus food posting form with Zod validation, dietary tags, neighborhood `LocationPicker`, and image uploads.
  - `/food`: Searchable, filterable food catalog with detail inspection modal and one-click reservation claiming.
  - `/nearby`: Interactive spatial neighborhood map (`FoodMap`) with distance radius filtering, geohash indexing, and Haversine calculations.
  - `/requests`: Community meal requests board with urgency filtering and direct offer actions.
  - `/my-listings`: Manage posted meals, mark pickups complete, reopen, or delete listings.
  - `/impact`: Recharts analytics visualizing monthly rescued meals, food weight diverted, and CO2 reduction.
  - `/notifications`: Activity alerts with read/unread management.
  - `/profile`: Member profile editor, role preferences, and verification badge.
- **Admin Console (`src/app/admin`, `src/features/admin`)**: Dedicated moderation workspace for `/admin`, `/admin/users`, `/admin/listings`, and `/admin/reports`.
- **Infrastructure & Docs**: Modular Firebase layer (`src/lib/firebase/*`), route/role constants (`src/lib/constants/*`), health endpoint (`/api/health`), Firestore/Storage security rules, indexes, and architecture docs under `docs/`.
