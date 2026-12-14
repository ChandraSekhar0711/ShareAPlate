'use client';

import { CheckCircle2, Clock, XCircle } from 'lucide-react';

const STATUS_MAP = {
  confirmed: {
    label: 'Pickup Confirmed',
    icon: Clock,
    colorClass: 'text-amber-600 dark:text-amber-400',
  },
  picked_up: {
    label: 'Picked Up',
    icon: CheckCircle2,
    colorClass: 'text-emerald-600 dark:text-emerald-400',
  },
  cancelled: {
    label: 'Cancelled',
    icon: XCircle,
    colorClass: 'text-destructive',
  },
};

export function ReservationStatus({ status = 'confirmed', pickupCode }) {
  const config = STATUS_MAP[status] || STATUS_MAP.confirmed;
  const Icon = config.icon;

  return (
    <div className="inline-flex items-center gap-2 text-xs font-medium">
      <span className={`inline-flex items-center gap-1.5 ${config.colorClass}`}>
        <Icon className="w-3.5 h-3.5 shrink-0" />
        <span>{config.label}</span>
      </span>
      {pickupCode && status === 'confirmed' && (
        <>
          <span className="text-muted-foreground" aria-hidden="true">·</span>
          <span className="font-mono text-foreground tabular-nums">Code {pickupCode}</span>
        </>
      )}
    </div>
  );
}
