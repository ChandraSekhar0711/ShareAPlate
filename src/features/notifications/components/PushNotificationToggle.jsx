'use client';

import { useEffect, useState } from 'react';
import { BellRing, BellOff, Send } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/hooks/useAuth';
import {
  disablePushNotifications,
  enablePushNotifications,
  getPushRuntimeConfig,
  isPushMessagingSupported,
  seedPushRuntimeConfig,
  sendPushNotification,
} from '@/lib/firebase/messaging';

export function PushNotificationToggle({
  initialVapidKey = '',
  initialServerConfigured = false,
} = {}) {
  const { user } = useAuth();
  const hasInitialVapid = Boolean(initialVapidKey && initialVapidKey.trim().length > 10);

  if (hasInitialVapid) {
    seedPushRuntimeConfig({
      vapidKey: initialVapidKey,
      serverConfigured: initialServerConfigured,
    });
  }

  const [supported, setSupported] = useState(true);
  const [configLoading, setConfigLoading] = useState(!hasInitialVapid);
  const [vapidConfigured, setVapidConfigured] = useState(hasInitialVapid);
  const [permission, setPermission] = useState('default');
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    let active = true;
    if (hasInitialVapid) {
      seedPushRuntimeConfig({
        vapidKey: initialVapidKey,
        serverConfigured: initialServerConfigured,
      });
    }

    const configPromise = hasInitialVapid
      ? Promise.resolve({
          vapidKey: initialVapidKey.trim(),
          vapidConfigured: true,
          serverConfigured: Boolean(initialServerConfigured),
        })
      : getPushRuntimeConfig();

    Promise.all([isPushMessagingSupported(), configPromise]).then(
      ([ok, runtimeConfig]) => {
        if (!active) return;
        setSupported(ok);
        const hasVapid = Boolean(runtimeConfig?.vapidConfigured);
        setVapidConfigured(hasVapid);
        if (ok && typeof Notification !== 'undefined') {
          setPermission(Notification.permission);
          setEnabled(Notification.permission === 'granted' && hasVapid);
        }
        setConfigLoading(false);
      }
    );
    return () => {
      active = false;
    };
  }, [hasInitialVapid, initialVapidKey, initialServerConfigured]);

  const handleEnable = async () => {
    setBusy(true);
    try {
      const result = await enablePushNotifications();
      setPermission('granted');
      setEnabled(true);
      if (result.serverConfigured) {
        toast.success('Background push notifications enabled for this device.');
      } else {
        toast.success(
          'Browser permission granted. Add Firebase Admin secrets on the server to complete background delivery.'
        );
      }
    } catch (err) {
      if (typeof Notification !== 'undefined') {
        setPermission(Notification.permission);
      }
      toast.error(err?.message || 'Unable to enable push notifications.');
    } finally {
      setBusy(false);
    }
  };

  const handleDisable = async () => {
    setBusy(true);
    try {
      await disablePushNotifications();
      setEnabled(false);
      toast.success('Push notifications disabled for this device.');
    } catch (err) {
      toast.error(err?.message || 'Unable to disable push notifications.');
    } finally {
      setBusy(false);
    }
  };

  const handleTestPush = async () => {
    if (!user?.uid) return;
    setTesting(true);
    try {
      const result = await sendPushNotification({
        targetUserId: user.uid,
        title: 'ShareAPlate Push Test',
        message: 'Background push notifications are working on this device.',
        link: '/notifications',
      });
      if (result?.sent) {
        toast.success('Test push notification sent!');
      } else if (result?.configured === false) {
        toast.info(
          'Add your Firebase Admin server credentials in environment secrets to send background push notifications.'
        );
      } else {
        toast.info(
          result?.reason || 'No registered push device found. Try enabling push notifications again.'
        );
      }
    } finally {
      setTesting(false);
    }
  };

  if (!supported) {
    return null;
  }

  return (
    <div className="max-w-3xl rounded-xl border border-border bg-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3.5 min-w-0">
        <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
          {enabled ? <BellRing className="w-5 h-5" /> : <BellOff className="w-5 h-5" />}
        </div>
        <div className="space-y-1 min-w-0">
          <h2 className="text-sm font-semibold text-foreground">
            Background Push Notifications (FCM)
          </h2>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {configLoading
              ? 'Checking push notification settings...'
              : !vapidConfigured
                ? 'Add NEXT_PUBLIC_FIREBASE_VAPID_KEY and Firebase Admin credentials in your environment secrets to activate background push alerts.'
                : permission === 'denied'
                  ? 'Notifications are blocked by your browser. Re-enable them in your site permissions to receive claim and delivery alerts.'
                  : enabled
                    ? 'Active on this device. You will receive claim, pickup confirmation, and delivery alerts even when ShareAPlate is closed.'
                    : 'Get instant alerts on this device when someone claims your listing, confirms pickup, or completes delivery.'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {enabled ? (
          <>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleTestPush}
              disabled={testing || busy}
            >
              <Send className="w-3.5 h-3.5 mr-1.5" />
              {testing ? 'Sending...' : 'Send Test'}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={handleDisable}
              disabled={busy || testing}
            >
              Disable
            </Button>
          </>
        ) : (
          <Button
            type="button"
            size="sm"
            onClick={handleEnable}
            disabled={busy || configLoading || !vapidConfigured || permission === 'denied'}
          >
            <BellRing className="w-3.5 h-3.5 mr-1.5" />
            {busy ? 'Enabling...' : 'Enable Push Alerts'}
          </Button>
        )}
      </div>
    </div>
  );
}
