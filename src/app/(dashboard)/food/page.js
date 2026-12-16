'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { PlusCircle, UtensilsCrossed } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/lib/constants/routes';
import { useFoodListings } from '@/features/food-listings/hooks/useFoodListings';
import { FoodFilters } from '@/features/food-listings/components/FoodFilters';
import { FoodCard } from '@/features/food-listings/components/FoodCard';
import { FoodDetails } from '@/features/food-listings/components/FoodDetails';
import { Loading } from '@/components/common/Loading';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';

export default function FoodFeedPage() {
  const { listings, loading, error, refresh } = useFoodListings();
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedListing, setSelectedListing] = useState(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return listings.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.title?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.neighborhood?.toLowerCase().includes(q)
      );
    });
  }, [listings, searchQuery, category, statusFilter]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <p className="text-xs font-medium text-muted-foreground">Workspace / Browse Food</p>
          <h1 className="font-display text-3xl font-semibold text-foreground mt-1">
            Available Food Listings
          </h1>
        </div>
        <Button asChild size="sm" className="whitespace-nowrap self-start sm:self-auto">
          <Link href={ROUTES.DONATE}>
            <PlusCircle className="w-4 h-4 mr-1.5" />
            Post Surplus Food
          </Link>
        </Button>
      </header>

      <FoodFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        category={category}
        onCategoryChange={setCategory}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
      />

      {loading ? (
        <Loading label="Loading food listings" rows={3} />
      ) : error ? (
        <ErrorState description={error} onRetry={refresh} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="No matching food listings"
          description="Try adjusting your category filter or search query, or share a fresh meal with neighbors."
          actionLabel="Clear Filters"
          onAction={() => {
            setSearchQuery('');
            setCategory('all');
            setStatusFilter('all');
          }}
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => (
            <FoodCard
              key={item.id}
              listing={item}
              onSelect={setSelectedListing}
              onClaimed={refresh}
              donorId={item.donorId}
            />
          ))}
        </div>
      )}

      <FoodDetails
        listing={
          selectedListing
            ? listings.find((item) => item.id === selectedListing.id) || selectedListing
            : null
        }
        onClose={() => setSelectedListing(null)}
        onClaimed={refresh}
      />
    </div>
  );
}
