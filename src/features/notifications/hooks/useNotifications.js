'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notificationService';

export function useNotifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const items = await fetchNotifications(user?.uid);
    setNotifications(items);
    setLoading(false);
  }, [user?.uid]);

  useEffect(() => {
    load();
  }, [load]);

  const markRead = async (id) => {
    const updated = await markNotificationRead(id);
    setNotifications(updated);
  };

  const markAllRead = async () => {
    const updated = await markAllNotificationsRead(user?.uid);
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
