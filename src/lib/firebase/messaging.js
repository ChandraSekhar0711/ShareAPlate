'use client';

import {
  deleteToken,
  getMessaging,
  getToken,
  isSupported,
  onMessage,
} from 'firebase/messaging';
import { app, firebaseConfig } from './config';
import { auth } from './auth';

const BUILD_TIME_VAPID_KEY = (process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY || '').trim();
const TOKEN_STORAGE_KEY = 'shareaplate_fcm_token_active';

let seededRuntimeConfig = null;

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

async function registerMessagingServiceWorker() {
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
  });
  await navigator.serviceWorker.ready;
  return registration;
}

export async function syncPushTokenWithServer(token, method = 'POST') {
  const currentUser = auth.currentUser;
  if (!currentUser || !token) return { ok: false, configured: false };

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
    const errBody = await response.json().catch(() => ({}));
    throw new Error(errBody.error || 'Unable to sync push notification device.');
  }

  return response.json();
}

export async function enablePushNotifications() {
  const supported = await isPushMessagingSupported();
  if (!supported) {
    throw new Error('Push notifications are not supported in this browser.');
  }

  const runtimeConfig = await getPushRuntimeConfig();
  if (!runtimeConfig.vapidConfigured) {
    throw new Error(
      'Web Push VAPID key (NEXT_PUBLIC_FIREBASE_VAPID_KEY) is not configured yet.'
    );
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    const inIframe = typeof window !== 'undefined' && window.self !== window.top;
    throw new Error(
      inIframe
        ? 'Browsers block notification prompts inside embedded preview frames. Open the app in a new browser tab to enable push alerts.'
        : permission === 'denied'
          ? 'Notifications are blocked in your browser settings. Please allow notifications for this site.'
          : 'Notification permission was dismissed.'
    );
  }

  const registration = await registerMessagingServiceWorker();
  const messaging = getMessaging(app);
  const fcmToken = await getToken(messaging, {
    vapidKey: runtimeConfig.vapidKey,
    serviceWorkerRegistration: registration,
  });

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

export async function refreshExistingPushRegistration() {
  if (typeof window === 'undefined') return null;
  if (Notification.permission !== 'granted') {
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
}) {
  const currentUser = auth.currentUser;
  if (!currentUser || !targetUserId || !title || !message) {
    return { sent: false, configured: false };
  }

  try {
    const idToken = await currentUser.getIdToken();
    const response = await fetch('/api/push/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({
        targetUserId,
        title,
        message,
        link,
        listingId,
        reservationId,
      }),
    });

    if (!response.ok) {
      return { sent: false, configured: true };
    }
    return response.json();
  } catch {
    return { sent: false, configured: false };
  }
}
