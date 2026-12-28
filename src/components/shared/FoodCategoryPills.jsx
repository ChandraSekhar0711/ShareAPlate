'use client';

import { cn } from '@/lib/utils';
import { ROUTES } from '@/lib/constants/routes';
import { AuthGatedLink } from '@/features/auth/components/AuthGatedLink';

export const HOMEPAGE_CATEGORY_SHORTCUTS = [
  { value: 'all', label: 'All Categories', dotColor: '#64748B', query: '' },
  {
    value: 'prepared-meals',
    label: 'Prepared Meals',
    dotColor: '#3B82F6',
    query: '?category=prepared-meals',
  },
  {
    value: 'fresh-produce',
    label: 'Fresh Produce',
    dotColor: '#16A34A',
    query: '?category=fresh-produce',
  },
  {
    value: 'bakery',
    label: 'Bakery & Bread',
    dotColor: '#F59E0B',
    query: '?category=bakery',
  },
  {
    value: 'pantry',
    label: 'Pantry Staples',
    dotColor: '#8B5CF6',
    query: '?category=pantry',
  },
  {
    value: 'vegetarian',
    label: 'Vegetarian / Vegan',
    dotColor: '#EC4899',
    query: '?category=vegetarian&dietary=Vegetarian',
  },
];

export function FoodCategoryPills({
  items = HOMEPAGE_CATEGORY_SHORTCUTS,
  activeValue = '',
  className = '',
}) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-center gap-2.5',
        className
      )}
      role="navigation"
      aria-label="Explore food by category"
    >
      {items.map((item) => {
        const isActive = activeValue === item.value;
        const targetHref = `${ROUTES.FOOD}${item.query}`;
        return (
          <AuthGatedLink
            key={item.value}
            href={targetHref}
            reason={`Sign in to filter available food by ${item.label}.`}
            className={cn(
              'inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium border transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
              isActive
                ? 'border-foreground bg-foreground text-background shadow-xs'
                : 'border-border bg-card text-foreground/90 shadow-2xs hover:border-foreground/25 hover:bg-secondary hover:-translate-y-0.5'
            )}
          >
            <span
              aria-hidden="true"
              className="w-2 h-2 rounded-full shrink-0"
              style={{
                backgroundColor: isActive ? 'currentColor' : item.dotColor,
              }}
            />
            <span>{item.label}</span>
          </AuthGatedLink>
        );
      })}
    </div>
  );
}
