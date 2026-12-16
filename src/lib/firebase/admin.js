import { cert, getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';
import {
  getPublicPushConfig,
  isFirebaseAdminConfigured,
  resolveServiceAccountCredential,
} from './pushConfig';

export { getPublicPushConfig, isFirebaseAdminConfigured };

export function getAdminApp() {
  if (getApps().length > 0) {
    return getApp();
  }

  const serviceAccount = resolveServiceAccountCredential();
  if (!serviceAccount) {
    return null;
  }

  return initializeApp({
    credential: cert(serviceAccount),
    projectId: serviceAccount.projectId,
  });
}

export function getAdminAuth() {
  const app = getAdminApp();
  return app ? getAuth(app) : null;
}

export function getAdminDb() {
  const app = getAdminApp();
  return app ? getFirestore(app) : null;
}

export function getAdminMessaging() {
  const app = getAdminApp();
  return app ? getMessaging(app) : null;
}
