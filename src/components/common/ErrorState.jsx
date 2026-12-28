'use client';

import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ErrorState({
  title = 'Something went wrong',
  description = 'We ran into a problem loading this section. Please try again.',
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="rounded-[24px] border border-destructive/25 bg-destructive/5 px-6 py-12 text-center max-w-lg mx-auto"
    >
      <div className="mx-auto w-11 h-11 rounded-full bg-destructive/10 flex items-center justify-center text-destructive mb-3.5">
        <AlertCircle className="w-5 h-5" />
      </div>
      <h3 className="font-display text-base font-semibold text-foreground">{title}</h3>
      <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{description}</p>
      {onRetry && (
        <div className="mt-5">
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RefreshCw className="w-4 h-4 mr-1.5" />
            Try Again
          </Button>
        </div>
      )}
    </div>
  );
}
