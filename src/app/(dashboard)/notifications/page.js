import { NotificationList } from '@/features/notifications/components/NotificationList';
import { PushNotificationToggle } from '@/features/notifications/components/PushNotificationToggle';
import { getPublicPushConfig } from '@/lib/firebase/pushConfig';

export const dynamic = 'force-dynamic';

export default function NotificationsPage() {
  const pushConfig = getPublicPushConfig();

  return (
    <div className="space-y-6">
      <header className="pb-6 border-b border-border">
        <p className="text-xs font-medium text-muted-foreground">Workspace / Notifications</p>
        <h1 className="font-display text-3xl font-semibold text-foreground mt-1">
          Activity & Alerts
        </h1>
      </header>
      <PushNotificationToggle
        initialVapidKey={pushConfig.vapidKey}
        initialServerConfigured={pushConfig.serverConfigured}
      />
      <NotificationList />
    </div>
  );
}
