import { GradientText } from '@/components/shared/GradientText';
import { NotificationList } from '@/features/notifications/components/NotificationList';
import { PushNotificationToggle } from '@/features/notifications/components/PushNotificationToggle';
import { getPublicPushConfig } from '@/lib/firebase/pushConfig';

export const dynamic = 'force-dynamic';

export default function NotificationsPage() {
  const pushConfig = getPublicPushConfig();

  return (
    <div className="space-y-6">
      <header className="pb-6 border-b border-border/80 space-y-1">
        <p className="text-xs font-medium text-muted-foreground">
          Workspace / Notifications
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
          Activity &amp; <GradientText variant="cool">alerts</GradientText>
        </h1>
        <p className="text-sm text-muted-foreground">
          Real-time pickup requests, confirmations, and browser alert preferences.
        </p>
      </header>
      <PushNotificationToggle
        initialVapidKey={pushConfig.vapidKey}
        initialServerConfigured={pushConfig.serverConfigured}
      />
      <NotificationList />
    </div>
  );
}
