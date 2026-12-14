'use client';

import { ShieldCheck, Clock } from 'lucide-react';

export function VerificationBadge({ verified = false }) {
  if (verified) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
        <span>Community Verified</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
      <Clock className="w-3.5 h-3.5 shrink-0" />
      <span>Verification Pending</span>
    </span>
  );
}
