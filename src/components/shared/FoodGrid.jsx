import { cn } from '@/lib/utils';

export function FoodGrid({
  children,
  columns = '3',
  className = '',
}) {
  const colClasses =
    columns === '2'
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2'
      : columns === '4'
        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  return <div className={cn('grid gap-5', colClasses, className)}>{children}</div>;
}
