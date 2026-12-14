import { getFirestore } from 'firebase/firestore';
import { app } from './config';

export const db = getFirestore(app);

export const COLLECTIONS = {
  USERS: 'users',
  FOOD_LISTINGS: 'food_listings',
  RESERVATIONS: 'reservations',
  REQUESTS: 'meal_requests',
  NOTIFICATIONS: 'notifications',
  REPORTS: 'reports',
  IMPACT_SNAPSHOTS: 'impact_snapshots',
};
