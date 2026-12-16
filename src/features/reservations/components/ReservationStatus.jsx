'use client';

import {
  Ban,
  CheckCircle2,
  Clock,
  Hourglass,
  PackageCheck,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  LISTING_STATUS,
  RESERVATION_STATUS,
} from '@/features/food-listings/constants/foodCategories';

const PROGRESS_STEPS = [
  { key: 'requested', label: 'Requested' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'picked_up', label: 'Picked Up' },
  { key: 'done', label: 'Done' },
];

function getStepIndex(status) {
  switch (status) {
    case RESERVATION_STATUS.RESERVED:
    case RESERVATION_STATUS.CONFIRMED:
      return 0;
    case RESERVATION_STATUS.ACCEPTED:
    case LISTING_STATUS.READY_FOR_PICKUP:
    case RESERVATION_STATUS.ON_DELIVERY:
      return 1;
    case RESERVATION_STATUS.PICKED_UP:
      return 2;
    case RESERVATION_STATUS.COMPLETED:
    case LISTING_STATUS.DELIVERED:
      return 3;
    default:
      return -1;
  }
}

export function ReservationStatus({
  status = 'reserved',
  pickupCode,
  pickupConfirmed = false,
  perspective = 'claimant',
  showProgress = false,
}) {
  const getConfig = () => {
    switch (status) {
      case RESERVATION_STATUS.RESERVED:
      case RESERVATION_STATUS.CONFIRMED:
        return {
          label:
            perspective === 'donor'
              ? 'Pending Approval'
              : 'Requested — Awaiting Donor Approval',
          icon: Clock,
          badgeClass:
            'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25',
          showCode: true,
        };
      case RESERVATION_STATUS.ACCEPTED:
      case LISTING_STATUS.READY_FOR_PICKUP:
      case RESERVATION_STATUS.ON_DELIVERY:
        return {
          label:
            perspective === 'donor'
              ? 'Ready for Pickup'
              : 'Accepted — Ready for Pickup',
          icon: PackageCheck,
          badgeClass:
            'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25',
          showCode: true,
        };
      case RESERVATION_STATUS.PICKED_UP:
        return {
          label:
            perspective === 'donor'
              ? 'Picked Up — Awaiting Confirmation'
              : 'Picked Up — Confirm Received',
          icon: ShieldCheck,
          badgeClass:
            'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/25',
          showCode: false,
        };
      case LISTING_STATUS.DELIVERED:
        return {
          label: 'Delivered',
          icon: CheckCircle2,
          badgeClass:
            'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
          showCode: false,
        };
      case RESERVATION_STATUS.COMPLETED:
        return {
          label: perspective === 'donor' ? 'Delivered' : 'Completed',
          icon: CheckCircle2,
          badgeClass:
            'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
          showCode: false,
        };
      case RESERVATION_STATUS.REJECTED:
        return {
          label: 'Rejected',
          icon: Ban,
          badgeClass:
            'bg-destructive/10 text-destructive border-destructive/25',
          showCode: false,
        };
      case RESERVATION_STATUS.CANCELLED:
        return {
          label: 'Cancelled',
          icon: XCircle,
          badgeClass:
            'bg-destructive/10 text-destructive border-destructive/25',
          showCode: false,
        };
      case RESERVATION_STATUS.EXPIRED:
        return {
          label: 'Expired',
          icon: Hourglass,
          badgeClass:
            'bg-muted text-muted-foreground border-border',
          showCode: false,
        };
      default:
        return {
          label: status || 'Reserved',
          icon: Clock,
          badgeClass: 'bg-muted text-muted-foreground border-border',
          showCode: false,
        };
    }
  };

  const config = getConfig();
  const Icon = config.icon;
  const activeStep = getStepIndex(status);
  const doneLabel = perspective === 'donor' ? 'Delivered' : 'Completed';

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
        <span
          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border ${config.badgeClass}`}
        >
          <Icon className="w-3.5 h-3.5 shrink-0" />
          <span>{config.label}</span>
        </span>

        {pickupConfirmed &&
          (status === RESERVATION_STATUS.PICKED_UP ||
            status === RESERVATION_STATUS.COMPLETED ||
            status === LISTING_STATUS.DELIVERED) && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              Pickup Verified
            </span>
          )}

        {pickupCode && config.showCode && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-border bg-muted/60 font-mono text-foreground tabular-nums">
            Code {pickupCode}
          </span>
        )}
      </div>

      {showProgress && activeStep >= 0 && (
        <div
          className="grid grid-cols-4 gap-1.5 max-w-md pt-0.5"
          aria-label="Pickup workflow progress"
        >
          {PROGRESS_STEPS.map((step, index) => {
            const reached = index <= activeStep;
            const label = step.key === 'done' ? doneLabel : step.label;
            return (
              <div key={step.key} className="space-y-1">
                <div
                  className={`h-1.5 rounded-full transition-colors ${
                    reached ? 'bg-primary' : 'bg-muted'
                  }`}
                />
                <p
                  className={`text-[10px] leading-none truncate ${
                    reached
                      ? 'text-foreground font-medium'
                      : 'text-muted-foreground'
                  }`}
                >
                  {label}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
