'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import {
  markAllNotificationsRead,
  markNotificationRead,
  subscribeNotifications,
} from '../services/notificationService';

export function useNotifications() {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.uid || null;
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return undefined;

    setLoading(true);
    const unsubscribe = subscribeNotifications(
      userId,
      (items) => {
        setNotifications(items);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [userId, authLoading]);

  const markRead = async (id) => {
    const updated = await markNotificationRead(id);
    setNotifications(updated);
  };

  const markAllRead = async () => {
    const updated = await markAllNotificationsRead(userId);
    setNotifications(updated);
  };

  const unreadCount = notifications.filter((item) => !item.read).length;

  return {
    notifications,
    unreadCount,
    loading,
    markRead,
    markAllRead,
  };
}
