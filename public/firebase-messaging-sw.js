/* eslint-disable no-undef */
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

const params = new URL(self.location.href).searchParams;
const swFirebaseConfig = {
  apiKey: params.get('apiKey') || '',
  authDomain: params.get('authDomain') || '',
  projectId: params.get('projectId') || '',
  storageBucket: params.get('storageBucket') || '',
  messagingSenderId: params.get('messagingSenderId') || '',
  appId: params.get('appId') || '',
};

if (swFirebaseConfig.apiKey && swFirebaseConfig.projectId && swFirebaseConfig.messagingSenderId) {
  firebase.initializeApp(swFirebaseConfig);
  const messaging = firebase.messaging();

  messaging.onBackgroundMessage((payload) => {
    const title = payload?.notification?.title || 'ShareAPlate Update';
    const body = payload?.notification?.body || 'You have a new community food sharing update.';
    const rawLink = payload?.data?.link || payload?.fcmOptions?.link || '/notifications';
    const safeLink = /^\/[a-zA-Z0-9/_-]*$/.test(rawLink) ? rawLink : '/notifications';

    self.registration.showNotification(title, {
      body,
      icon: '/icons/plate-mark.svg',
      badge: '/icons/plate-mark.svg',
      data: { link: safeLink },
    });
  });
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const rawLink = event.notification?.data?.link || '/notifications';
  const safeLink = /^\/[a-zA-Z0-9/_-]*$/.test(rawLink) ? rawLink : '/notifications';
  const targetUrl = new URL(safeLink, self.location.origin).href;

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.startsWith(self.location.origin) && 'focus' in client) {
          client.navigate(targetUrl);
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
