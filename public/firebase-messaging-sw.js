/* eslint-disable no-undef */
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

const DEFAULT_SW_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyBvBs6EbE-pL6JWLR5ci9-xHLdAZdANhag',
  authDomain: 'shareaplate-bb59a.firebaseapp.com',
  projectId: 'shareaplate-bb59a',
  storageBucket: 'shareaplate-bb59a.appspot.com',
  messagingSenderId: '305118445949',
  appId: '1:305118445949:web:fe2866e2894f541b660c14',
};

const params = new URL(self.location.href).searchParams;
const swFirebaseConfig = {
  apiKey: params.get('apiKey') || DEFAULT_SW_FIREBASE_CONFIG.apiKey,
  authDomain: params.get('authDomain') || DEFAULT_SW_FIREBASE_CONFIG.authDomain,
  projectId: params.get('projectId') || DEFAULT_SW_FIREBASE_CONFIG.projectId,
  storageBucket: params.get('storageBucket') || DEFAULT_SW_FIREBASE_CONFIG.storageBucket,
  messagingSenderId:
    params.get('messagingSenderId') || DEFAULT_SW_FIREBASE_CONFIG.messagingSenderId,
  appId: params.get('appId') || DEFAULT_SW_FIREBASE_CONFIG.appId,
};

const recentTags = new Map();

function isDuplicateTag(tag) {
  const now = Date.now();
  for (const [key, ts] of recentTags.entries()) {
    if (now - ts > 60000) {
      recentTags.delete(key);
    }
  }
  if (recentTags.has(tag)) {
    return true;
  }
  recentTags.set(tag, now);
  return false;
}

function sanitizeLink(rawLink) {
  if (typeof rawLink === 'string' && /^\/(?!\/)[a-zA-Z0-9/_-]*$/.test(rawLink)) {
    return rawLink;
  }
  return '/notifications';
}

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

if (!firebase.apps.length) {
  firebase.initializeApp(swFirebaseConfig);
}

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  // If an FCM notification block is already present, Firebase Messaging SDK
  // displays it automatically before invoking this handler.
  if (payload?.notification) {
    return Promise.resolve();
  }

  const title = payload?.data?.title || 'ShareAPlate Update';
  const body =
    payload?.data?.body || 'You have a new community food sharing update.';
  const safeLink = sanitizeLink(
    payload?.data?.link || payload?.fcmOptions?.link || '/notifications'
  );
  const tag =
    payload?.data?.tag ||
    `shareaplate-${payload?.data?.eventKey || payload?.data?.reservationId || payload?.data?.listingId || 'alert'}`;

  if (isDuplicateTag(tag)) {
    return Promise.resolve();
  }

  return self.registration.showNotification(title, {
    body,
    icon: '/icons/notification-icon.png',
    badge: '/icons/notification-badge.png',
    tag,
    renotify: false,
    data: {
      link: safeLink,
      eventType: payload?.data?.eventType || null,
      eventKey: payload?.data?.eventKey || null,
      listingId: payload?.data?.listingId || null,
      reservationId: payload?.data?.reservationId || null,
    },
  });
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const safeLink = sanitizeLink(event.notification?.data?.link);
  const targetUrl = new URL(safeLink, self.location.origin).href;

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.startsWith(self.location.origin) && 'focus' in client) {
          const currentPath = new URL(client.url).pathname;
          if (currentPath !== safeLink && 'navigate' in client) {
            return client.navigate(targetUrl).then((navigated) => (navigated || client).focus());
          }
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
