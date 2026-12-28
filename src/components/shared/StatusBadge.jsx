'use client';

import { cn } from '@/lib/utils';
import { LISTING_STATUS, RESERVATION_STATUS } from '@/features/food-listings/constants/foodCategories';

const STATUS_STYLES = {
  [LISTING_STATUS.AVAILABLE]: {
    label: 'Available',
    dot: 'bg-[#16A34A]',
    classes:
      'bg-emerald-50/95 text-emerald-800 border-emerald-200/80 dark:bg-emerald-950/75 dark:text-emerald-200 dark:border-emerald-800/60',
  },
  [LISTING_STATUS.RESERVED]: {
    label: 'Reserved',
    dot: 'bg-[#F59E0B]',
    classes:
      'bg-amber-50/95 text-amber-800 border-amber-200/80 dark:bg-amber-950/75 dark:text-amber-200 dark:border-amber-800/60',
  },
  [RESERVATION_STATUS.CONFIRMED]: {
    label: 'Pending',
    dot: 'bg-[#F59E0B]',
    classes:
      'bg-amber-50/95 text-amber-800 border-amber-200/80 dark:bg-amber-950/75 dark:text-amber-200 dark:border-amber-800/60',
  },
  [LISTING_STATUS.READY_FOR_PICKUP]: {
    label: 'Ready for Pickup',
    dot: 'bg-[#3B82F6]',
    classes:
      'bg-blue-50/95 text-blue-800 border-blue-200/80 dark:bg-blue-950/75 dark:text-blue-200 dark:border-blue-800/60',
  },
  [RESERVATION_STATUS.ACCEPTED]: {
    label: 'Accepted',
    dot: 'bg-[#3B82F6]',
    classes:
      'bg-blue-50/95 text-blue-800 border-blue-200/80 dark:bg-blue-950/75 dark:text-blue-200 dark:border-blue-800/60',
  },
  [LISTING_STATUS.ON_DELIVERY]: {
    label: 'Ready for Pickup',
    dot: 'bg-[#3B82F6]',
    classes:
      'bg-blue-50/95 text-blue-800 border-blue-200/80 dark:bg-blue-950/75 dark:text-blue-200 dark:border-blue-800/60',
  },
  [LISTING_STATUS.PICKED_UP]: {
    label: 'Picked Up',
    dot: 'bg-[#8B5CF6]',
    classes:
      'bg-violet-50/95 text-violet-800 border-violet-200/80 dark:bg-violet-950/75 dark:text-violet-200 dark:border-violet-800/60',
  },
  [LISTING_STATUS.DELIVERED]: {
    label: 'Delivered',
    dot: 'bg-[#16A34A]',
    classes:
      'bg-emerald-50/95 text-emerald-800 border-emerald-200/80 dark:bg-emerald-950/75 dark:text-emerald-200 dark:border-emerald-800/60',
  },
  [LISTING_STATUS.COMPLETED]: {
    label: 'Completed',
    dot: 'bg-[#16A34A]',
    classes:
      'bg-emerald-50/95 text-emerald-800 border-emerald-200/80 dark:bg-emerald-950/75 dark:text-emerald-200 dark:border-emerald-800/60',
  },
  [LISTING_STATUS.EXPIRED]: {
    label: 'Expired',
    dot: 'bg-slate-400',
    classes:
      'bg-slate-100/95 text-slate-600 border-slate-200 dark:bg-zinc-900/90 dark:text-zinc-400 dark:border-zinc-700',
  },
  [RESERVATION_STATUS.CANCELLED]: {
    label: 'Cancelled',
    dot: 'bg-rose-500',
    classes:
      'bg-rose-50/95 text-rose-700 border-rose-200/80 dark:bg-rose-950/70 dark:text-rose-200 dark:border-rose-800/60',
  },
  [RESERVATION_STATUS.REJECTED]: {
    label: 'Rejected',
    dot: 'bg-rose-500',
    classes:
      'bg-rose-50/95 text-rose-700 border-rose-200/80 dark:bg-rose-950/70 dark:text-rose-200 dark:border-rose-800/60',
  },
};

export function StatusBadge({ status, label, className = '' }) {
  const style = STATUS_STYLES[status] || {
    label: status || 'Available',
    dot: 'bg-slate-400',
    classes: 'bg-muted text-muted-foreground border-border',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-medium backdrop-blur-xs',
        style.classes,
        className
      )}
    >
      <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', style.dot)} aria-hidden="true" />
      <span>{label || style.label}</span>
    </span>
  );
}
