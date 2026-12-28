'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BellOff,
  BellRing,
  CheckCircle2,
  RefreshCw,
  Send,
  WifiOff,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/hooks/useAuth';
import {
  disablePushNotifications,
  enablePushNotifications,
  getPushRuntimeConfig,
  isPushMessagingSupported,
  isPushOptedOut,
  refreshExistingPushRegistration,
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
  const [serverConfigured, setServerConfigured] = useState(Boolean(initialServerConfigured));
  const [permission, setPermission] = useState('default');
  const [enabled, setEnabled] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [inIframe, setInIframe] = useState(false);
  const [standaloneUrl, setStandaloneUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [testing, setTesting] = useState(false);
  const testCleanupRef = useRef(null);

  useEffect(() => {
    return () => {
      if (testCleanupRef.current) {
        testCleanupRef.current();
        testCleanupRef.current = null;
      }
    };
  }, []);

  const syncPermissionState = useCallback(
    (isSupportedBrowser, hasVapid, shouldRefresh = true) => {
      if (typeof window !== 'undefined' && typeof navigator !== 'undefined') {
        setIsOnline(navigator.onLine !== false);
      }
      if (!isSupportedBrowser || typeof Notification === 'undefined') {
        setPermission('default');
        setEnabled(false);
        return;
      }

      const perm = Notification.permission;
      const isActive = perm === 'granted' && hasVapid && !isPushOptedOut();
      setPermission(perm);
      setEnabled(isActive);

      if (shouldRefresh && isActive && user?.uid) {
        refreshExistingPushRegistration();
      }
    },
    [user?.uid]
  );

  useEffect(() => {
    let active = true;
    let permissionStatus = null;

    if (typeof window !== 'undefined') {
      setInIframe(window.self !== window.top);
      setStandaloneUrl(window.location.href);
    }
    if (typeof navigator !== 'undefined') {
      setIsOnline(navigator.onLine !== false);
    }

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
        setServerConfigured(Boolean(runtimeConfig?.serverConfigured));
        syncPermissionState(ok, hasVapid, true);
        setConfigLoading(false);

        if (ok && typeof navigator !== 'undefined' && navigator.permissions?.query) {
          navigator.permissions
            .query({ name: 'notifications' })
            .then((status) => {
              if (!active) return;
              permissionStatus = status;
              status.onchange = () => syncPermissionState(ok, hasVapid, true);
            })
            .catch(() => {});
        }
      }
    );

    const handleOnline = () => {
      if (!active) return;
      setIsOnline(true);
      syncPermissionState(supported, vapidConfigured, true);
    };
    const handleOffline = () => {
      if (!active) return;
      setIsOnline(false);
    };
    const handleFocus = () => {
      if (!active) return;
      syncPermissionState(supported, vapidConfigured, false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('focus', handleFocus);

    return () => {
      active = false;
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('focus', handleFocus);
      if (permissionStatus) {
        permissionStatus.onchange = null;
      }
    };
  }, [
    hasInitialVapid,
    initialVapidKey,
    initialServerConfigured,
    supported,
    vapidConfigured,
    syncPermissionState,
  ]);

  const handleEnable = async () => {
    setBusy(true);
    try {
      const result = await enablePushNotifications();
      setPermission('granted');
      setEnabled(true);
      setServerConfigured(Boolean(result.serverConfigured));
      if (result.serverConfigured) {
        toast.success('Chrome push notifications enabled for this device.');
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

  const handleRecheck = () => {
    syncPermissionState(supported, vapidConfigured, true);
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      toast.success('Notification permission detected as Allowed.');
    } else {
      toast.info('Notifications are still blocked in Chrome site settings.');
    }
  };

  const handleTestPush = async () => {
    if (!user?.uid) return;
    if (testCleanupRef.current) {
      testCleanupRef.current();
      testCleanupRef.current = null;
    }

    setTesting(true);

    let settled = false;
    let timeoutId = null;
    let resolveWait = null;

    let cleanupListeners = () => {};

    const finishWait = (outcome) => {
      if (settled) return;
      settled = true;
      cleanupListeners();
      if (resolveWait) {
        resolveWait(outcome);
      }
    };

    const onShown = () => finishWait({ status: 'shown' });
    const onError = (event) =>
      finishWait({
        status: 'error',
        message: event?.detail?.message || 'Chrome failed to display the notification.',
      });

    cleanupListeners = () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      if (typeof window !== 'undefined') {
        window.removeEventListener('shareaplate:native-notification-shown', onShown);
        window.removeEventListener('shareaplate:native-notification-error', onError);
      }
      if (testCleanupRef.current === cleanupListeners) {
        testCleanupRef.current = null;
      }
    };

    testCleanupRef.current = cleanupListeners;

    const nativeWaitPromise = new Promise((resolve) => {
      resolveWait = resolve;
      if (typeof window === 'undefined') {
        resolve({ status: 'timeout' });
        return;
      }
      window.addEventListener('shareaplate:native-notification-shown', onShown);
      window.addEventListener('shareaplate:native-notification-error', onError);
      timeoutId = setTimeout(() => finishWait({ status: 'timeout' }), 4500);
    });

    try {
      const result = await sendPushNotification({
        targetUserId: user.uid,
        title: 'ShareAPlate Push Test',
        message: 'Native Chrome push notifications are working on this device.',
        link: '/notifications',
        eventType: 'push_test',
        eventKey: `push_test_${Date.now()}`,
      });

      if (result?.sent) {
        const delivery = await nativeWaitPromise;
        if (delivery.status === 'shown') {
          toast.success(
            'Chrome triggered the native notification! If you did not see a banner, allow Google Chrome in your OS notification settings and turn off Focus / Do Not Disturb.'
          );
        } else if (delivery.status === 'error') {
          toast.error(delivery.message);
        } else {
          refreshExistingPushRegistration({ force: true });
          toast.info(
            'Push was sent via FCM, but this tab did not receive it back within 4 seconds. Try reloading this tab once and clicking Send Test again.'
          );
        }
      } else {
        cleanupListeners();
        if (result?.configured === false) {
          toast.info(
            'Add your Firebase Admin server credentials in environment secrets to send background push notifications.'
          );
        } else {
          toast.info(
            result?.reason || 'No registered push device found. Try enabling push notifications again.'
          );
        }
      }
    } finally {
      cleanupListeners();
      setTesting(false);
    }
  };

  let statusLabel = 'Not Enabled';
  let statusTone = 'bg-muted text-muted-foreground';
  if (configLoading) {
    statusLabel = 'Checking';
  } else if (!supported) {
    statusLabel = 'Unsupported';
  } else if (!isOnline) {
    statusLabel = 'Offline';
    statusTone = 'bg-amber-500/15 text-amber-700 dark:text-amber-300';
  } else if (!vapidConfigured) {
    statusLabel = 'Setup Required';
    statusTone = 'bg-amber-500/15 text-amber-700 dark:text-amber-300';
  } else if (permission === 'denied') {
    statusLabel = 'Blocked in Chrome';
    statusTone = 'bg-destructive/15 text-destructive';
  } else if (enabled) {
    statusLabel = 'Active';
    statusTone = 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
  }

  return (
    <div className="max-w-3xl rounded-[22px] border border-border bg-card p-5 sm:p-6 shadow-soft space-y-3.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-full border border-violet-100 bg-violet-50 text-[#8B5CF6] dark:bg-violet-950/60 dark:border-violet-900/60 flex items-center justify-center shrink-0">
            {!isOnline ? (
              <WifiOff className="w-4.5 h-4.5" />
            ) : enabled ? (
              <BellRing className="w-4.5 h-4.5" />
            ) : (
              <BellOff className="w-4.5 h-4.5" />
            )}
          </div>
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-sm font-semibold text-foreground">
                Chrome Browser Push Notifications (FCM)
              </h2>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${statusTone}`}
              >
                {enabled && <CheckCircle2 className="w-3 h-3" />}
                {statusLabel}
              </span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {configLoading
                ? 'Checking browser and push notification configuration...'
                : !supported
                  ? 'This browser does not support Service Worker Web Push notifications. Use desktop or Android Chrome, Edge, or Firefox.'
                  : !vapidConfigured
                    ? 'Add NEXT_PUBLIC_FIREBASE_VAPID_KEY and Firebase Admin credentials in your environment secrets to activate background push alerts.'
                    : !isOnline
                      ? 'You are currently offline. Reconnect to register this device or send a test push notification.'
                      : permission === 'denied'
                        ? 'Chrome is currently blocking notifications for ShareAPlate.'
                        : enabled
                          ? serverConfigured
                            ? 'Active on this device. Claim, acceptance, handover, and delivery alerts appear as Chrome/OS notifications across tabs and background windows.'
                            : 'Browser notification permission is granted. Add Firebase Admin server secrets to finish background delivery.'
                          : 'Enable Chrome push alerts to receive claim requests, pickup confirmations, and delivery updates even in another tab or when Chrome is minimized.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!supported ? null : enabled ? (
            <>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleTestPush}
                disabled={testing || busy || !isOnline}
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
          ) : permission === 'denied' ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleRecheck}
              disabled={busy}
            >
              <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
              Recheck Status
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              onClick={handleEnable}
              disabled={busy || configLoading || !vapidConfigured || !isOnline}
            >
              <BellRing className="w-3.5 h-3.5 mr-1.5" />
              {busy ? 'Enabling...' : 'Enable Push Notifications'}
            </Button>
          )}
        </div>
      </div>

      {supported && inIframe && !enabled && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-muted-foreground">
          <p className="leading-relaxed">
            <span className="font-medium text-foreground">Preview frame detected:</span>{' '}
            Chrome blocks notification permission prompts inside embedded frames. Open ShareAPlate in its own Chrome tab to enable native notifications.
          </p>
          {standaloneUrl && (
            <a
              href={standaloneUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary hover:underline whitespace-nowrap shrink-0"
            >
              Open in New Tab →
            </a>
          )}
        </div>
      )}

      {supported && enabled && (
        <div className="rounded-lg border border-border bg-muted/40 px-3.5 py-2.5 text-xs text-muted-foreground leading-relaxed">
          <span className="font-medium text-foreground">Not seeing Chrome popups?</span>{' '}
          Make sure <span className="font-medium text-foreground">Google Chrome</span> is allowed in your OS notification settings (macOS{' '}
          <span className="font-medium text-foreground">System Settings → Notifications → Google Chrome</span>{' '}
          or Windows <span className="font-medium text-foreground">Settings → System → Notifications → Google Chrome</span>), turn off{' '}
          <span className="font-medium text-foreground">Focus / Do Not Disturb</span>, and verify this site is listed under{' '}
          <span className="font-medium text-foreground">Allowed</span> in{' '}
          <span className="font-mono text-[11px] text-foreground">chrome://settings/content/notifications</span>.
        </div>
      )}

      {supported && permission === 'denied' && (
        <div className="rounded-lg border border-destructive/20 bg-destructive/5 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-muted-foreground">
          <AlertTriangle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <span className="font-medium text-foreground">How to allow in Chrome:</span>{' '}
            Click the tune/lock icon to the left of Chrome&apos;s address bar, open{' '}
            <span className="font-medium text-foreground">Site settings</span>, set{' '}
            <span className="font-medium text-foreground">Notifications</span> to{' '}
            <span className="font-medium text-foreground">Allow</span>, then click{' '}
            <span className="font-medium text-foreground">Recheck Status</span>.
          </p>
        </div>
      )}
    </div>
  );
}
