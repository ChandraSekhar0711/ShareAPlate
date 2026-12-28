'use client';

import { ArrowUpDown } from 'lucide-react';
import { SearchBar } from '@/components/shared/SearchBar';
import { CategoryFilter } from '@/components/shared/CategoryFilter';
import { FOOD_CATEGORIES } from '../constants/foodCategories';

export function FoodFilters({
  searchQuery,
  onSearchChange,
  category,
  onCategoryChange,
  statusFilter,
  onStatusChange,
  sortBy,
  onSortChange,
  hideStatusFilter = false,
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <SearchBar
          value={searchQuery}
          onChange={onSearchChange}
          placeholder="Search meals, food categories, or locations..."
          glow={false}
          className="flex-1"
        />

        {onSortChange && (
          <label className="relative inline-flex items-center shrink-0 self-start sm:self-center">
            <ArrowUpDown className="w-3.5 h-3.5 text-muted-foreground pointer-events-none absolute left-3.5" />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              aria-label="Sort listings"
              className="h-11 pl-9 pr-8 rounded-full border border-border bg-card text-xs sm:text-sm font-medium text-foreground shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer appearance-none"
            >
              <option value="nearest">Nearest first</option>
              <option value="expiring">Expiring soon</option>
              <option value="newest">Newest listed</option>
            </select>
          </label>
        )}

        {!hideStatusFilter && onStatusChange && (
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-full border border-border bg-secondary/70 shrink-0 self-start sm:self-center">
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
                className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                  statusFilter === tab.value
                    ? 'bg-card text-foreground shadow-2xs border border-border/70'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <CategoryFilter
        categories={FOOD_CATEGORIES}
        activeValue={category}
        onChange={onCategoryChange}
      />
    </div>
  );
}
