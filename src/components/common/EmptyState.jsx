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
}) {
  return (
    <div className="rounded-lg border border-border bg-card px-6 py-12 text-center max-w-lg mx-auto">
      <div className="mx-auto w-11 h-11 rounded-lg bg-muted flex items-center justify-center text-muted-foreground mb-4">
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{description}</p>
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
