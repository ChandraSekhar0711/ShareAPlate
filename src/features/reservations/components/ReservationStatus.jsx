'use client';

import { CheckCircle2, Clock, Truck, XCircle } from 'lucide-react';

export function ReservationStatus({
  status = 'reserved',
  pickupCode,
  perspective = 'claimant',
}) {
  const getConfig = () => {
    switch (status) {
      case 'reserved':
      case 'confirmed':
        return {
          label:
            perspective === 'donor'
              ? 'Reserved — Pickup Confirmation Needed'
              : 'Reserved — Awaiting Donor Confirmation',
          icon: Clock,
          colorClass: 'text-amber-600 dark:text-amber-400',
          showCode: true,
        };
      case 'onDelivery':
        return {
          label: 'onDelivery',
          icon: Truck,
          colorClass: 'text-sky-600 dark:text-sky-400',
          showCode: true,
        };
      case 'delivered':
        return {
          label: 'Delivered',
          icon: CheckCircle2,
          colorClass: 'text-emerald-600 dark:text-emerald-400',
          showCode: false,
        };
      case 'completed':
      case 'picked_up':
        return {
          label: perspective === 'donor' ? 'Delivered' : 'Completed',
          icon: CheckCircle2,
          colorClass: 'text-emerald-600 dark:text-emerald-400',
          showCode: false,
        };
      case 'cancelled':
        return {
          label: 'Cancelled',
          icon: XCircle,
          colorClass: 'text-destructive',
          showCode: false,
        };
      default:
        return {
          label: status || 'Reserved',
          icon: Clock,
          colorClass: 'text-muted-foreground',
          showCode: false,
        };
    }
  };

  const config = getConfig();
  const Icon = config.icon;

  return (
    <div className="inline-flex flex-wrap items-center gap-2 text-xs font-medium">
      <span className={`inline-flex items-center gap-1.5 ${config.colorClass}`}>
        <Icon className="w-3.5 h-3.5 shrink-0" />
        <span>{config.label}</span>
      </span>
      {pickupCode && config.showCode && (
        <>
          <span className="text-muted-foreground" aria-hidden="true">
            ·
          </span>
          <span className="font-mono text-foreground tabular-nums">
            Code {pickupCode}
          </span>
        </>
      )}
    </div>
  );
}
