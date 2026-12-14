import { format, formatDistanceToNow, isPast, parseISO } from 'date-fns';

export function toDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value?.toDate === 'function') return value.toDate();
  if (typeof value === 'string') {
    const parsed = parseISO(value);
    return Number.isNaN(parsed.getTime()) ? new Date(value) : parsed;
  }
  return new Date(value);
}

export function formatRelativeTime(value) {
  const date = toDate(value);
  if (!date || Number.isNaN(date.getTime())) return 'Just now';
  return formatDistanceToNow(date, { addSuffix: true });
}

export function formatPickupWindow(value) {
  const date = toDate(value);
  if (!date || Number.isNaN(date.getTime())) return 'Flexible pickup';
  return format(date, 'MMM d, h:mm a');
}

export function isExpired(value) {
  const date = toDate(value);
  if (!date || Number.isNaN(date.getTime())) return false;
  return isPast(date);
}
