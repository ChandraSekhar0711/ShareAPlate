'use client';

import { Bell, CheckCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/common/EmptyState';
import { Loading } from '@/components/common/Loading';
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
        description="New pickup confirmations, nearby food alerts, and impact summaries will appear here."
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

      <div className="divide-y divide-border rounded-xl border border-border bg-card overflow-hidden">
        {notifications.map((item) => (
          <div
            key={item.id}
            className={`p-5 flex items-start justify-between gap-4 transition-colors ${
              item.read ? 'bg-card' : 'bg-primary/5'
            }`}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="capitalize">{item.type}</span>
                <span aria-hidden="true">·</span>
                <span>{formatRelativeTime(item.createdAt)}</span>
                {!item.read && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-primary font-medium">Unread</span>
                  </>
                )}
              </div>
              <h3 className="text-sm font-semibold text-foreground">{item.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{item.message}</p>
            </div>

            {!item.read && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => markRead(item.id)}
                className="shrink-0 text-xs"
              >
                Mark read
              </Button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
