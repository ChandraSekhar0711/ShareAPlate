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
              : 'Pending Donor Approval',
          icon: Clock,
          badgeClass:
            'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-950/45 dark:text-amber-200/90 dark:border-amber-700/40',
          barClass: 'bg-primary',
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
            'bg-sky-50 text-sky-800 border-sky-200/80 dark:bg-sky-950/45 dark:text-sky-200/90 dark:border-sky-700/40',
          barClass: 'bg-sky-600 dark:bg-sky-400',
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
            'bg-indigo-50 text-indigo-800 border-indigo-200/80 dark:bg-indigo-950/45 dark:text-indigo-200/90 dark:border-indigo-700/40',
          barClass: 'bg-indigo-600 dark:bg-indigo-400',
          showCode: false,
        };
      case LISTING_STATUS.DELIVERED:
        return {
          label: 'Delivered',
          icon: CheckCircle2,
          badgeClass:
            'bg-emerald-50 text-emerald-800 border-emerald-200/80 dark:bg-emerald-950/45 dark:text-emerald-200/90 dark:border-emerald-700/40',
          barClass: 'bg-emerald-600 dark:bg-emerald-400',
          showCode: false,
        };
      case RESERVATION_STATUS.COMPLETED:
        return {
          label: perspective === 'donor' ? 'Delivered' : 'Completed',
          icon: CheckCircle2,
          badgeClass:
            'bg-emerald-50 text-emerald-800 border-emerald-200/80 dark:bg-emerald-950/45 dark:text-emerald-200/90 dark:border-emerald-700/40',
          barClass: 'bg-emerald-600 dark:bg-emerald-400',
          showCode: false,
        };
      case RESERVATION_STATUS.REJECTED:
        return {
          label: 'Rejected',
          icon: Ban,
          badgeClass:
            'bg-rose-50 text-rose-800 border-rose-200/80 dark:bg-rose-950/40 dark:text-rose-200/90 dark:border-rose-800/40',
          barClass: 'bg-muted',
          showCode: false,
        };
      case RESERVATION_STATUS.CANCELLED:
        return {
          label: 'Cancelled',
          icon: XCircle,
          badgeClass:
            'bg-rose-50 text-rose-800 border-rose-200/80 dark:bg-rose-950/40 dark:text-rose-200/90 dark:border-rose-800/40',
          barClass: 'bg-muted',
          showCode: false,
        };
      case RESERVATION_STATUS.EXPIRED:
        return {
          label: 'Expired',
          icon: Hourglass,
          badgeClass:
            'bg-muted text-muted-foreground border-border',
          barClass: 'bg-muted',
          showCode: false,
        };
      default:
        return {
          label: status || 'Reserved',
          icon: Clock,
          badgeClass: 'bg-muted text-muted-foreground border-border',
          barClass: 'bg-primary',
          showCode: false,
        };
    }
  };

  const config = getConfig();
  const Icon = config.icon;
  const activeStep = getStepIndex(status);
  const doneLabel = perspective === 'donor' ? 'Delivered' : 'Completed';

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border ${config.badgeClass}`}
        >
          <Icon className="w-3.5 h-3.5 shrink-0" />
          <span>{config.label}</span>
        </span>

        {pickupConfirmed &&
          (status === RESERVATION_STATUS.PICKED_UP ||
            status === RESERVATION_STATUS.COMPLETED ||
            status === LISTING_STATUS.DELIVERED) && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              Pickup Verified
            </span>
          )}

        {pickupCode && config.showCode && (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-border bg-muted/70 font-mono text-[11px] text-foreground tabular-nums">
            <span className="text-muted-foreground font-sans">Code</span>
            <span className="font-semibold tracking-wide">{pickupCode}</span>
          </span>
        )}
      </div>

      {showProgress && activeStep >= 0 && (
        <div
          className="grid grid-cols-4 gap-2 max-w-md pt-0.5"
          aria-label="Pickup workflow progress"
        >
          {PROGRESS_STEPS.map((step, index) => {
            const reached = index <= activeStep;
            const current = index === activeStep;
            const label = step.key === 'done' ? doneLabel : step.label;
            return (
              <div key={step.key} className="space-y-1">
                <div
                  className={`h-1.5 rounded-full transition-colors ${
                    reached ? config.barClass : 'bg-muted'
                  }`}
                />
                <p
                  className={`text-[11px] leading-none truncate ${
                    current
                      ? 'text-foreground font-semibold'
                      : reached
                        ? 'text-foreground/80 font-medium'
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
