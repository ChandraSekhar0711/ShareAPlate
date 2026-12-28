'use client';

import { cn } from '@/lib/utils';

const CATEGORY_DOT_COLORS = {
  all: '#64748B',
  'prepared-meals': '#3B82F6',
  'fresh-produce': '#16A34A',
  bakery: '#F59E0B',
  pantry: '#8B5CF6',
  vegetarian: '#EC4899',
  snacks: '#06B6D4',
  dairy: '#EC4899',
  beverages: '#06B6D4',
};

export function CategoryFilter({
  categories = [],
  activeValue = 'all',
  onChange,
  centered = false,
  className = '',
}) {
  return (
    <div
      className={cn(
        'flex items-center gap-2 overflow-x-auto pb-1',
        centered && 'flex-wrap justify-center overflow-visible',
        className
      )}
      role="group"
      aria-label="Filter by food category"
    >
      {categories.map((item) => {
        const active = activeValue === item.value;
        const dotColor = CATEGORY_DOT_COLORS[item.value] || '#8B5CF6';

        return (
          <button
            key={item.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange && onChange(item.value)}
            className={cn(
              'inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium border transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer',
              active
                ? 'border-foreground bg-foreground text-background shadow-xs'
                : 'border-border bg-card text-foreground/85 hover:border-foreground/25 hover:bg-secondary shadow-2xs'
            )}
          >
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{
                backgroundColor: active ? 'currentColor' : dotColor,
              }}
              aria-hidden="true"
            />
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
