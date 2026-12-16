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
      <div className="rounded-xl border border-dashed border-border bg-card/60 px-6 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-muted border border-border/70 flex items-center justify-center text-muted-foreground shrink-0">
            <Icon className="w-5 h-5" />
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
    <div className="rounded-xl border border-border bg-card px-6 py-12 text-center max-w-lg mx-auto shadow-xs">
      <div className="mx-auto w-11 h-11 rounded-lg bg-muted border border-border/70 flex items-center justify-center text-muted-foreground mb-4">
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
        {description}
      </p>
      {actionLabel && actionHref && (
        <div className="mt-5">
          <Button asChild size="sm">
            <Link href={actionHref}>{actionLabel}</Link>
          </Button>
        </div>
      )}
      {actionLabel && !actionHref && onAction && (
        <div className="mt-5">
          <Button size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
