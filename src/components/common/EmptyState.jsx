'use client';

import Link from 'next/link';
import { Inbox } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  description = 'Once activity or listings are added, they will appear right here.',
  actionLabel,
  actionHref,
  onAction,
  compact = false,
}) {
  if (compact) {
    return (
      <div className="rounded-[20px] border border-dashed border-border bg-secondary/50 px-5 py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-full bg-card border border-border flex items-center justify-center text-muted-foreground shrink-0 shadow-2xs">
            <Icon className="w-4.5 h-4.5" />
          </div>
          <div className="space-y-1 min-w-0">
            <h3 className="text-sm font-semibold text-foreground">{title}</h3>
            <p className="text-xs text-muted-foreground leading-relaxed max-w-xl">
              {description}
            </p>
          </div>
        </div>
        {actionLabel && actionHref && (
          <Button asChild size="sm" variant="outline" className="shrink-0 self-start sm:self-center">
            <Link href={actionHref}>{actionLabel}</Link>
          </Button>
        )}
        {actionLabel && !actionHref && onAction && (
          <Button
            size="sm"
            variant="outline"
            onClick={onAction}
            className="shrink-0 self-start sm:self-center"
          >
            {actionLabel}
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-[24px] border border-border bg-card px-6 py-14 text-center max-w-lg mx-auto shadow-soft">
      <div className="mx-auto w-12 h-12 rounded-full bg-secondary border border-border flex items-center justify-center text-muted-foreground mb-4">
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="font-display text-lg font-semibold text-foreground">{title}</h3>
      <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
        {description}
      </p>
      {actionLabel && actionHref && (
        <div className="mt-6">
          <Button asChild size="default">
            <Link href={actionHref}>{actionLabel}</Link>
          </Button>
        </div>
      )}
      {actionLabel && !actionHref && onAction && (
        <div className="mt-6">
          <Button size="default" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
