import { GradientText } from '@/components/shared/GradientText';
import { NotificationList } from '@/features/notifications/components/NotificationList';
import { PushNotificationToggle } from '@/features/notifications/components/PushNotificationToggle';
import { getPublicPushConfig } from '@/lib/firebase/pushConfig';

export const dynamic = 'force-dynamic';

export default function NotificationsPage() {
  const pushConfig = getPublicPushConfig();

  return (
    <div className="space-y-6">
      <header className="pb-6 border-b border-border/80 space-y-1.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Workspace / Notifications
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
          Activity &amp; <GradientText variant="brand">alerts</GradientText>
        </h1>
        <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
          Real-time pickup requests, quick notes, confirmations, and browser alert preferences.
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
