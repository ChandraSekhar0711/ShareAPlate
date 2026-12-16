import { cert, getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';

function stripWrappingQuotes(value) {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function resolveServiceAccountCredential() {
  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (rawJson && rawJson.trim()) {
    try {
      const cleaned = stripWrappingQuotes(rawJson);
      const parsed = JSON.parse(cleaned);
      if (parsed.project_id && parsed.client_email && parsed.private_key) {
        return {
          projectId: parsed.project_id,
          clientEmail: parsed.client_email,
          privateKey: String(parsed.private_key).replace(/\\n/g, '\n'),
        };
      }
    } catch {
      // Fall through to individual FIREBASE_ADMIN_* environment variables
    }
  }

  const projectId =
    process.env.FIREBASE_ADMIN_PROJECT_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY;

  if (projectId && clientEmail && privateKey) {
    return {
      projectId: stripWrappingQuotes(projectId),
      clientEmail: stripWrappingQuotes(clientEmail),
      privateKey: stripWrappingQuotes(privateKey).replace(/\\n/g, '\n'),
    };
  }

  return null;
}

export function isFirebaseAdminConfigured() {
  return Boolean(resolveServiceAccountCredential());
}

export function getPublicPushConfig() {
  const rawVapidKey =
    process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY ||
    process.env.FIREBASE_VAPID_KEY ||
    '';
  const vapidKey = rawVapidKey ? stripWrappingQuotes(rawVapidKey) : '';

  return {
    vapidKey,
    vapidConfigured: vapidKey.length > 10,
    serverConfigured: isFirebaseAdminConfigured(),
  };
}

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
