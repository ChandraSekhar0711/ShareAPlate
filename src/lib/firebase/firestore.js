import { getFirestore } from 'firebase/firestore';
import { app } from './config';

export const db = getFirestore(app);

export const COLLECTIONS = {
  USERS: 'users',
  FOOD_LISTINGS: 'food_listings',
  PUBLIC_LISTINGS: 'public_listings',
  PUBLIC_STATS: 'public_stats',
  RESERVATIONS: 'reservations',
  NOTIFICATIONS: 'notifications',
  REPORTS: 'reports',
  IMPACT_SNAPSHOTS: 'impact_snapshots',
  RATINGS: 'ratings',
  PICKUP_NOTES: 'pickup_notes',
};
