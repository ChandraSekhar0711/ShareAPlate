'use client';

import {
  deleteToken,
  getMessaging,
  getToken,
  isSupported,
  onMessage,
} from 'firebase/messaging';
import { deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { app, firebaseConfig } from './config';
import { auth } from './auth';
import { COLLECTIONS, db } from './firestore';

const BUILD_TIME_VAPID_KEY = (process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY || '').trim();
const TOKEN_STORAGE_KEY = 'shareaplate_fcm_token_active';
const OPT_OUT_STORAGE_KEY = 'shareaplate_push_opted_out';

let seededRuntimeConfig = null;
let cachedRegistrationPromise = null;

export function isPushOptedOut() {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(OPT_OUT_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function setPushOptedOut(optedOut) {
  if (typeof window === 'undefined') return;
  try {
    if (optedOut) {
      window.localStorage.setItem(OPT_OUT_STORAGE_KEY, '1');
    } else {
      window.localStorage.removeItem(OPT_OUT_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function seedPushRuntimeConfig({ vapidKey = '', serverConfigured = false } = {}) {
  const cleaned = String(vapidKey || '').trim();
  if (cleaned.length > 10) {
    seededRuntimeConfig = {
      vapidKey: cleaned,
      vapidConfigured: true,
      serverConfigured: Boolean(serverConfigured),
    };
  }
}

export async function getPushRuntimeConfig() {
  if (seededRuntimeConfig?.vapidConfigured) {
    return seededRuntimeConfig;
  }

  try {
    const res = await fetch('/api/push/config', {
      cache: 'no-store',
      credentials: 'same-origin',
    });
    if (res.ok) {
      const data = await res.json();
      const vapidKey = String(data?.vapidKey || BUILD_TIME_VAPID_KEY || '').trim();
      const config = {
        vapidKey,
        vapidConfigured: vapidKey.length > 10,
        serverConfigured: Boolean(data?.serverConfigured),
      };
      if (config.vapidConfigured) {
        seededRuntimeConfig = config;
      }
      return config;
    }
  } catch {
    // Fall back to build-time value without permanently caching failure
  }

  return {
    vapidKey: BUILD_TIME_VAPID_KEY,
    vapidConfigured: BUILD_TIME_VAPID_KEY.length > 10,
    serverConfigured: false,
  };
}

export function hasVapidKeyConfigured() {
  return Boolean(
    seededRuntimeConfig?.vapidConfigured ||
      (BUILD_TIME_VAPID_KEY && BUILD_TIME_VAPID_KEY.length > 10)
  );
}

export async function isPushMessagingSupported() {
  if (typeof window === 'undefined') return false;
  if (!('Notification' in window) || !('serviceWorker' in navigator)) return false;
  try {
    return await isSupported();
  } catch {
    return false;
  }
}

export async function registerMessagingServiceWorker() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    throw new Error('Service workers are not supported in this browser.');
  }

  if (cachedRegistrationPromise) {
    try {
      return await cachedRegistrationPromise;
    } catch {
      cachedRegistrationPromise = null;
    }
  }

  const registerPromise = (async () => {
    const query = new URLSearchParams({
      apiKey: firebaseConfig.apiKey || '',
      authDomain: firebaseConfig.authDomain || '',
      projectId: firebaseConfig.projectId || '',
      storageBucket: firebaseConfig.storageBucket || '',
      messagingSenderId: firebaseConfig.messagingSenderId || '',
      appId: firebaseConfig.appId || '',
    });
    const swUrl = `/firebase-messaging-sw.js?${query.toString()}`;
    const registration = await navigator.serviceWorker.register(swUrl, {
      scope: '/',
      updateViaCache: 'none',
    });
    registration.update().catch(() => {});
    await navigator.serviceWorker.ready;
    return registration;
  })();

  cachedRegistrationPromise = registerPromise;
  try {
    return await registerPromise;
  } catch (error) {
    cachedRegistrationPromise = null;
    throw new Error(
      'Could not register the notification service worker. Please ensure cookies and service workers are allowed for this site.'
    );
  }
}

async function computeClientTokenDocId(uid, fcmToken) {
  const input = `${uid}:${fcmToken}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return input.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
}

async function syncTokenViaClientFirestore(currentUser, token, method) {
  const docId = await computeClientTokenDocId(currentUser.uid, token);
  const tokenRef = doc(db, COLLECTIONS.FCM_TOKENS, docId);
  if (method === 'DELETE') {
    await deleteDoc(tokenRef);
  } else {
    await setDoc(
      tokenRef,
      {
        userId: currentUser.uid,
        token,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  }
  return { ok: true, configured: true, fallback: true };
}

export async function syncPushTokenWithServer(token, method = 'POST') {
  const currentUser = auth.currentUser;
  if (!currentUser || !token) return { ok: false, configured: false };

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('You appear to be offline. Reconnect to register push notifications.');
  }

  const idToken = await currentUser.getIdToken();
  const response = await fetch('/api/push/token', {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ token }),
  });

  if (!response.ok) {
    if (response.status >= 500) {
      try {
        return await syncTokenViaClientFirestore(currentUser, token, method);
      } catch {
        // Fall through to API error if client Firestore write also fails
      }
    }
    const errBody = await response.json().catch(() => ({}));
    throw new Error(errBody.error || 'Unable to sync push notification device.');
  }

  return response.json();
}

export async function enablePushNotifications() {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('You are currently offline. Connect to the internet to enable push notifications.');
  }

  const supported = await isPushMessagingSupported();
  if (!supported) {
    throw new Error('Browser push notifications are not supported in this browser.');
  }

  const runtimeConfig = await getPushRuntimeConfig();
  if (!runtimeConfig.vapidConfigured) {
    throw new Error(
      'Web Push VAPID key (NEXT_PUBLIC_FIREBASE_VAPID_KEY) is not configured yet.'
    );
  }

  const permission =
    Notification.permission === 'granted'
      ? 'granted'
      : await Notification.requestPermission();

  if (permission !== 'granted') {
    const inIframe = typeof window !== 'undefined' && window.self !== window.top;
    throw new Error(
      inIframe
        ? 'Browsers block notification prompts inside embedded preview frames. Open the app in a new browser tab to enable push notifications.'
        : permission === 'denied'
          ? 'Notifications are blocked in Chrome site settings. Click the icon left of the address bar, set Notifications to Allow, and try again.'
          : 'Notification permission request was dismissed.'
    );
  }

  setPushOptedOut(false);

  const registration = await registerMessagingServiceWorker();
  const messaging = getMessaging(app);
  let fcmToken = '';
  try {
    fcmToken = await getToken(messaging, {
      vapidKey: runtimeConfig.vapidKey,
      serviceWorkerRegistration: registration,
    });
  } catch {
    throw new Error('Could not generate a browser push token. Please verify your VAPID key and browser settings.');
  }

  if (!fcmToken) {
    throw new Error('Could not obtain a push notification token from Firebase.');
  }

  const serverResult = await syncPushTokenWithServer(fcmToken, 'POST');
  if (typeof window !== 'undefined') {
    window.sessionStorage.setItem(TOKEN_STORAGE_KEY, fcmToken);
  }

  return {
    token: fcmToken,
    serverConfigured: Boolean(serverResult?.configured),
  };
}

export async function refreshExistingPushRegistration({ force = false } = {}) {
  if (typeof window === 'undefined') return null;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;
  if (Notification.permission !== 'granted') {
    return null;
  }
  if (!force && isPushOptedOut()) {
    return null;
  }

  const [supported, runtimeConfig] = await Promise.all([
    isPushMessagingSupported(),
    getPushRuntimeConfig(),
  ]);
  if (!supported || !runtimeConfig.vapidConfigured || !auth.currentUser) return null;

  try {
    const registration = await registerMessagingServiceWorker();
    const messaging = getMessaging(app);
    const fcmToken = await getToken(messaging, {
      vapidKey: runtimeConfig.vapidKey,
      serviceWorkerRegistration: registration,
    });

    if (fcmToken) {
      await syncPushTokenWithServer(fcmToken, 'POST');
      window.sessionStorage.setItem(TOKEN_STORAGE_KEY, fcmToken);
    }
    return fcmToken || null;
  } catch {
    return null;
  }
}

export async function disablePushNotifications() {
  setPushOptedOut(true);
  const supported = await isPushMessagingSupported();
  if (!supported) return;

  const messaging = getMessaging(app);
  const cachedToken =
    typeof window !== 'undefined'
      ? window.sessionStorage.getItem(TOKEN_STORAGE_KEY)
      : null;

  if (cachedToken) {
    try {
      await syncPushTokenWithServer(cachedToken, 'DELETE');
    } catch {
      // Proceed to delete local FCM token
    }
  }

  try {
    await deleteToken(messaging);
  } catch {
    // Ignore if already revoked
  }

  if (typeof window !== 'undefined') {
    window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export async function subscribeForegroundMessages(handler) {
  const supported = await isPushMessagingSupported();
  if (!supported) return () => {};

  const messaging = getMessaging(app);
  return onMessage(messaging, (payload) => {
    handler(payload);
  });
}

export async function sendPushNotification({
  targetUserId,
  title,
  message,
  link = '/notifications',
  listingId = null,
  reservationId = null,
  eventType = null,
  eventKey = null,
}) {
  const currentUser = auth.currentUser;
  if (!currentUser || !targetUserId || !title || !message) {
    return { sent: false, configured: false };
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { sent: false, configured: true, reason: 'Device is offline.' };
  }

  try {
    const idToken = await currentUser.getIdToken();
    const safeTitle = String(title).trim().slice(0, 160);
    const safeMessage = String(message).trim().slice(0, 1000);
    const response = await fetch('/api/push/send', {
      method: 'POST',
      keepalive: true,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({
        targetUserId,
        title: safeTitle,
        message: safeMessage,
        link,
        listingId,
        reservationId,
        eventType,
        eventKey,
      }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        sent: false,
        configured: true,
        reason: data?.error || 'Unable to deliver push notification.',
      };
    }
    return data;
  } catch {
    return { sent: false, configured: false };
  }
}
