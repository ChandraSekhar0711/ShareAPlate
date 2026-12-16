'use client';

import { useEffect } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import {
  isPushOptedOut,
  refreshExistingPushRegistration,
  registerMessagingServiceWorker,
  seedPushRuntimeConfig,
  subscribeForegroundMessages,
} from '@/lib/firebase/messaging';

const recentForegroundTags = new Map();

function isDuplicateForegroundTag(tag) {
  const now = Date.now();
  for (const [key, ts] of recentForegroundTags.entries()) {
    if (now - ts > 60000) {
      recentForegroundTags.delete(key);
    }
  }
  if (recentForegroundTags.has(tag)) {
    return true;
  }
  recentForegroundTags.set(tag, now);
  return false;
}

function sanitizeLink(rawLink) {
  if (typeof rawLink === 'string' && /^\/(?!\/)[a-zA-Z0-9/_-]*$/.test(rawLink)) {
    return rawLink;
  }
  return '/notifications';
}

export function PushNotificationBridge({
  initialVapidKey = '',
  initialServerConfigured = false,
} = {}) {
  const { user } = useAuth();
  const userId = user?.uid || null;

  if (initialVapidKey) {
    seedPushRuntimeConfig({
      vapidKey: initialVapidKey,
      serverConfigured: initialServerConfigured,
    });
  }

  useEffect(() => {
    if (initialVapidKey) {
      seedPushRuntimeConfig({
        vapidKey: initialVapidKey,
        serverConfigured: initialServerConfigured,
      });
    }
    if (!userId) return undefined;

    // Only refreshes an existing token when permission is already granted & user hasn't opted out
    refreshExistingPushRegistration();

    let permissionStatus = null;
    const handlePermissionOrFocus = () => {
      if (
        typeof Notification !== 'undefined' &&
        Notification.permission === 'granted' &&
        !isPushOptedOut()
      ) {
        refreshExistingPushRegistration();
      }
    };

    let unsubscribe = () => {};
    let active = true;

    if (
      typeof navigator !== 'undefined' &&
      navigator.permissions?.query
    ) {
      navigator.permissions
        .query({ name: 'notifications' })
        .then((status) => {
          if (!active) return;
          permissionStatus = status;
          status.onchange = handlePermissionOrFocus;
        })
        .catch(() => {});
    }

    window.addEventListener('focus', handlePermissionOrFocus);

    subscribeForegroundMessages((payload) => {
      if (
        typeof Notification === 'undefined' ||
        Notification.permission !== 'granted' ||
        isPushOptedOut()
      ) {
        return;
      }

      const title =
        payload?.notification?.title ||
        payload?.data?.title ||
        'ShareAPlate Update';
      const body =
        payload?.notification?.body ||
        payload?.data?.body ||
        'You have a new community food sharing update.';
      const safeLink = sanitizeLink(
        payload?.data?.link || payload?.fcmOptions?.link || '/notifications'
      );
      const tag =
        payload?.data?.tag ||
        `shareaplate-${payload?.data?.eventKey || payload?.data?.reservationId || payload?.data?.listingId || 'alert'}`;

      if (isDuplicateForegroundTag(tag)) {
        return;
      }

      registerMessagingServiceWorker()
        .then((registration) =>
          registration.showNotification(title, {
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
          })
        )
        .then(() => {
          window.dispatchEvent(
            new CustomEvent('shareaplate:native-notification-shown', {
              detail: { title, tag },
            })
          );
        })
        .catch((err) => {
          console.warn('Native notification display failed:', err?.message || err);
          window.dispatchEvent(
            new CustomEvent('shareaplate:native-notification-error', {
              detail: {
                message: err?.message || 'Chrome blocked or failed to display the notification.',
              },
            })
          );
        });
    }).then((unsub) => {
      if (active) {
        unsubscribe = unsub;
      } else {
        unsub();
      }
    });

    return () => {
      active = false;
      unsubscribe();
      window.removeEventListener('focus', handlePermissionOrFocus);
      if (permissionStatus) {
        permissionStatus.onchange = null;
      }
    };
  }, [userId, initialVapidKey, initialServerConfigured]);

  return null;
}
