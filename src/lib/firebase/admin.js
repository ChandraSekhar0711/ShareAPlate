import { cert, getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, initializeFirestore } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';
import {
  getPublicPushConfig,
  isFirebaseAdminConfigured,
  resolveServiceAccountCredential,
} from './pushConfig';

export { getPublicPushConfig, isFirebaseAdminConfigured };

const ADMIN_APP_NAME = 'shareaplate-admin';
const GLOBAL_DB_KEY = '__shareaplate_admin_firestore_db';

export function getAdminApp() {
  const existing = getApps().find((a) => a.name === ADMIN_APP_NAME);
  if (existing) {
    return existing;
  }

  const serviceAccount = resolveServiceAccountCredential();
  if (!serviceAccount) {
    return null;
  }

  try {
    return initializeApp(
      {
        credential: cert(serviceAccount),
        projectId: serviceAccount.projectId,
      },
      ADMIN_APP_NAME
    );
  } catch (error) {
    if (error?.code === 'app/duplicate-app') {
      return getApp(ADMIN_APP_NAME);
    }
    console.error(
      '[Firebase Admin] Failed to initialize app:',
      error?.code || error?.message || 'Unknown initialization error'
    );
    return null;
  }
}

export function getAdminAuth() {
  const app = getAdminApp();
  return app ? getAuth(app) : null;
}

export function getAdminDb() {
  const app = getAdminApp();
  if (!app) return null;

  if (globalThis[GLOBAL_DB_KEY]) {
    return globalThis[GLOBAL_DB_KEY];
  }

  try {
    // Use HTTPS REST transport to avoid gRPC HTTP/2 metadata auth drops (code 16 UNAUTHENTICATED)
    const db = initializeFirestore(app, { preferRest: true });
    globalThis[GLOBAL_DB_KEY] = db;
    return db;
  } catch {
    const db = getFirestore(app);
    globalThis[GLOBAL_DB_KEY] = db;
    return db;
  }
}

export function getAdminMessaging() {
  const app = getAdminApp();
  return app ? getMessaging(app) : null;
}
