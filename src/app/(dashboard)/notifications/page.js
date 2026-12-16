'use client';

import { NotificationList } from '@/features/notifications/components/NotificationList';
import { PushNotificationToggle } from '@/features/notifications/components/PushNotificationToggle';

export default function NotificationsPage() {
  return (
    <div className="space-y-6">
      <header className="pb-6 border-b border-border">
        <p className="text-xs font-medium text-muted-foreground">Workspace / Notifications</p>
        <h1 className="font-display text-3xl font-semibold text-foreground mt-1">
          Activity & Alerts
        </h1>
      </header>
      <PushNotificationToggle />
      <NotificationList />
    </div>
  );
}
