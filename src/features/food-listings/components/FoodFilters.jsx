'use client';

import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { FOOD_CATEGORIES } from '../constants/foodCategories';

export function FoodFilters({
  searchQuery,
  onSearchChange,
  category,
  onCategoryChange,
  statusFilter,
  onStatusChange,
  hideStatusFilter = false,
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by meal, donor, ingredient, or neighborhood..."
            className="pl-9 pr-9 bg-input-background"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {!hideStatusFilter && onStatusChange && (
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-muted shrink-0 self-start">
            {[
              { value: 'all', label: 'All' },
              { value: 'available', label: 'Available' },
              { value: 'reserved', label: 'Reserved' },
              { value: 'ready_for_pickup', label: 'Ready' },
              { value: 'delivered', label: 'Delivered' },
            ].map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => onStatusChange(tab.value)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  statusFilter === tab.value
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {FOOD_CATEGORIES.map((item) => {
          const active = category === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => onCategoryChange(item.value)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                active
                  ? 'border-primary bg-primary/10 text-foreground'
                  : 'border-border bg-background text-muted-foreground hover:text-foreground'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
