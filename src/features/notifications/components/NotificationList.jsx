'use client';

import Link from 'next/link';
import { ArrowRight, Bell, CheckCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/common/EmptyState';
import { Loading } from '@/components/common/Loading';
import { ROUTES } from '@/lib/constants/routes';
import { formatRelativeTime } from '@/lib/utils/dateUtils';
import { useNotifications } from '../hooks/useNotifications';

export function NotificationList() {
  const { notifications, unreadCount, loading, markRead, markAllRead } = useNotifications();

  if (loading) {
    return <Loading label="Loading notifications" rows={2} />;
  }

  if (!notifications.length) {
    return (
      <EmptyState
        icon={Bell}
        title="You are all caught up"
        description="New claim requests, pickup confirmations, and delivery updates will appear here in real time."
      />
    );
  }

  return (
    <div className="space-y-4 max-w-3xl">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground tabular-nums">
          {unreadCount} unread notification{unreadCount === 1 ? '' : 's'}
        </p>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={markAllRead}>
            <CheckCheck className="w-4 h-4 mr-1.5" />
            Mark all as read
          </Button>
        )}
      </div>

      <div className="divide-y divide-border/80 rounded-[22px] border border-border bg-card overflow-hidden shadow-soft">
        {notifications.map((item) => {
          const isDonorAction =
            item.link === ROUTES.MY_LISTINGS ||
            item.eventType === 'claim_requested' ||
            item.eventType === 'receipt_confirmed' ||
            (item.type === 'reservation' &&
              (item.title?.toLowerCase().includes('new pickup request') ||
                item.title?.toLowerCase().includes('new food request') ||
                item.title?.toLowerCase().includes('claim request')));
          const targetHref =
            typeof item.link === 'string' && /^\/(?!\/)[a-zA-Z0-9/_-]*$/.test(item.link)
              ? item.link
              : isDonorAction
                ? ROUTES.MY_LISTINGS
                : ROUTES.MY_CLAIMS;

          return (
            <div
              key={item.id}
              className={`p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4 transition-colors ${
                item.read ? 'bg-card' : 'bg-violet-50/40 dark:bg-violet-950/20'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="capitalize">{item.type}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatRelativeTime(item.createdAt)}</span>
                  {!item.read && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#8B5CF6] font-semibold">Unread</span>
                    </>
                  )}
                </div>
                <h3 className="font-display text-sm font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {item.message}
                </p>

                {item.type === 'reservation' && (
                  <div className="pt-1">
                    <Link
                      href={targetHref}
                      onClick={() => {
                        if (!item.read) markRead(item.id);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-foreground hover:text-[#16A34A] transition-colors"
                    >
                      <span>
                        {isDonorAction
                          ? 'Review Pickup Request in My Listings'
                          : 'Track Pickup in My Claims'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </div>

              {!item.read && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => markRead(item.id)}
                  className="shrink-0 text-xs self-start"
                >
                  Mark read
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
