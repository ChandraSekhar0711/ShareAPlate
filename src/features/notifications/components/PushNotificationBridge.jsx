'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/hooks/useAuth';
import {
  refreshExistingPushRegistration,
  subscribeForegroundMessages,
} from '@/lib/firebase/messaging';

export function PushNotificationBridge() {
  const { user } = useAuth();
  const router = useRouter();
  const userId = user?.uid || null;

  useEffect(() => {
    if (!userId) return undefined;

    refreshExistingPushRegistration();

    let unsubscribe = () => {};
    let active = true;

    subscribeForegroundMessages((payload) => {
      const title = payload?.notification?.title || 'ShareAPlate Update';
      const body = payload?.notification?.body || '';
      const rawLink = payload?.data?.link || '/notifications';
      const safeLink = /^\/[a-zA-Z0-9/_-]*$/.test(rawLink)
        ? rawLink
        : '/notifications';

      toast.info(title, {
        description: body,
        action: {
          label: 'View',
          onClick: () => router.push(safeLink),
        },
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
    };
  }, [userId, router]);

  return null;
}
