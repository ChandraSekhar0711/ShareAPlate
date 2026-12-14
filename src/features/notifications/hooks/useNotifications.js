'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notificationService';

export function useNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const items = await fetchNotifications();
    setNotifications(items);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const markRead = async (id) => {
    const updated = await markNotificationRead(id);
    setNotifications(updated);
  };

  const markAllRead = async () => {
    const updated = await markAllNotificationsRead();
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
