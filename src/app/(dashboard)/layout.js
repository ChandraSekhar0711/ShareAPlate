import { Sidebar } from '@/components/layout/Sidebar';
import { AuthGuard } from '@/features/auth/components/AuthGuard';
import { PushNotificationBridge } from '@/features/notifications/components/PushNotificationBridge';
import { getPublicPushConfig } from '@/lib/firebase/pushConfig';

export const dynamic = 'force-dynamic';

export default function DashboardLayout({ children }) {
  const pushConfig = getPublicPushConfig();

  return (
    <AuthGuard>
      <PushNotificationBridge
        initialVapidKey={pushConfig.vapidKey}
        initialServerConfigured={pushConfig.serverConfigured}
      />
      <div className="min-h-screen w-full overflow-x-clip bg-background text-foreground flex flex-col lg:flex-row">
        <Sidebar mode="dashboard" />
        <main className="flex-1 min-w-0 w-full">
          <div className="mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            {children}
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
