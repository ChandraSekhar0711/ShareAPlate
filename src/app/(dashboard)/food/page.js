'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Crosshair,
  List,
  Map as MapIcon,
  MapPin,
  PlusCircle,
  RefreshCw,
  Search,
  UtensilsCrossed,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ROUTES } from '@/lib/constants/routes';
import { useUserLocation } from '@/features/discovery/hooks/useUserLocation';
import { useNearbyFood } from '@/features/discovery/hooks/useNearbyFood';
import { FoodMap } from '@/features/discovery/components/FoodMap';
import { formatDistanceKm } from '@/features/discovery/utils/distanceCalculator';
import { FoodFilters } from '@/features/food-listings/components/FoodFilters';
import { FoodCard } from '@/features/food-listings/components/FoodCard';
import { FoodDetails } from '@/features/food-listings/components/FoodDetails';
import { Loading } from '@/components/common/Loading';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';

const MAX_RADIUS_KM = 7;

export default function UnifiedBrowseFoodPage() {
  const {
    location,
    detectLocation,
    selectManualLocation,
    locating,
    error: locationError,
    permissionState,
  } = useUserLocation({ autoDetect: true });

  const {
    listings,
    loading: listingsLoading,
    error: listingsError,
    refresh,
    needsLocation,
  } = useNearbyFood(location, MAX_RADIUS_KM);

  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [selectedListing, setSelectedListing] = useState(null);
  const [detailsListing, setDetailsListing] = useState(null);
  const [manualQuery, setManualQuery] = useState('');
  const [mobilePanel, setMobilePanel] = useState('split');
  const cardRefs = useRef(new Map());

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return listings.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.title?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.neighborhood?.toLowerCase().includes(q) ||
        item.donorName?.toLowerCase().includes(q)
      );
    });
  }, [listings, searchQuery, category]);

  useEffect(() => {
    if (!selectedListing?.id) return;
    const stillVisible = filtered.find((item) => item.id === selectedListing.id);
    if (!stillVisible) {
      setSelectedListing(null);
    }
  }, [filtered, selectedListing?.id]);

  const handleSelectFromMap = (item) => {
    setSelectedListing(item);
    const node = cardRefs.current.get(item.id);
    if (node) {
      node.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleSelectFromCard = (item) => {
    setSelectedListing(item);
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (!manualQuery.trim()) return;
    const found = await selectManualLocation(manualQuery);
    if (found) {
      setManualQuery('');
    }
  };

  const activeDetails = detailsListing
    ? listings.find((item) => item.id === detailsListing.id) || detailsListing
    : null;

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <p className="text-xs font-medium text-muted-foreground">
            Workspace / Browse Food
          </p>
          <h1 className="font-display text-3xl font-semibold text-foreground mt-1">
            Browse Nearby Food
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Discover available surplus meals within {MAX_RADIUS_KM} km of your location.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={detectLocation}
            disabled={locating}
          >
            <Crosshair className="w-4 h-4 mr-1.5" />
            {locating ? 'Locating...' : 'Use Current Location'}
          </Button>
          <Button asChild size="sm" className="whitespace-nowrap">
            <Link href={ROUTES.DONATE}>
              <PlusCircle className="w-4 h-4 mr-1.5" />
              Post Surplus Food
            </Link>
          </Button>
        </div>
      </header>

      {/* Location status + fallback neighborhood search */}
      <section className="rounded-xl border border-border bg-card p-4 shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5 text-sm min-w-0">
            <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5 sm:mt-0" />
            <div className="min-w-0">
              {locating ? (
                <p className="text-muted-foreground">
                  Detecting your current location...
                </p>
              ) : location ? (
                <p className="text-foreground font-medium truncate">
                  Showing available listings within{' '}
                  <span className="tabular-nums">{MAX_RADIUS_KM} km</span> of{' '}
                  <span className="text-primary">{location.name}</span>
                </p>
              ) : (
                <p className="text-muted-foreground">
                  Allow browser location access or enter your neighborhood to find food within{' '}
                  {MAX_RADIUS_KM} km.
                </p>
              )}
            </div>
          </div>

          <form
            onSubmit={handleManualSubmit}
            className="flex items-center gap-2 w-full lg:w-auto lg:min-w-[320px]"
          >
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                value={manualQuery}
                onChange={(e) => setManualQuery(e.target.value)}
                placeholder="Change neighborhood or city..."
                className="pl-8 h-9 text-xs bg-input-background"
                aria-label="Search neighborhood or city"
              />
            </div>
            <Button
              type="submit"
              variant="secondary"
              size="sm"
              disabled={locating || !manualQuery.trim()}
              className="h-9 shrink-0"
            >
              Set Area
            </Button>
          </form>
        </div>

        {(locationError || permissionState === 'denied' || permissionState === 'unsupported') && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border border-amber-300/60 bg-amber-50/70 dark:bg-amber-950/30 dark:border-amber-800/50 px-3 py-2.5 text-xs text-amber-900 dark:text-amber-200">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {locationError ||
                  'Location access is unavailable. Enter your neighborhood or city above to browse within 7 km.'}
              </span>
            </div>
            {permissionState !== 'unsupported' && (
              <button
                type="button"
                onClick={detectLocation}
                disabled={locating}
                className="inline-flex items-center gap-1 font-semibold underline shrink-0 self-start sm:self-center"
              >
                <RefreshCw className="w-3 h-3" />
                Retry GPS
              </button>
            )}
          </div>
        )}
      </section>

      <FoodFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        category={category}
        onCategoryChange={setCategory}
        hideStatusFilter
      />

      {/* Mobile view mode switcher */}
      <div className="flex lg:hidden items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground tabular-nums">
          {filtered.length} available {filtered.length === 1 ? 'listing' : 'listings'} within {MAX_RADIUS_KM} km
        </p>
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-muted">
          {[
            { id: 'split', label: 'Both' },
            { id: 'map', label: 'Map', icon: MapIcon },
            { id: 'list', label: 'List', icon: List },
          ].map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setMobilePanel(mode.id)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                mobilePanel === mode.id
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Map (Standard + Satellite) — always visible */}
        <div
          className={`lg:col-span-6 lg:sticky lg:top-6 min-w-0 ${
            mobilePanel === 'list' ? 'hidden lg:block' : 'block'
          }`}
        >
          <FoodMap
            center={location}
            listings={filtered}
            radiusKm={MAX_RADIUS_KM}
            selectedListing={selectedListing}
            onSelectListing={handleSelectFromMap}
            onOpenDetails={setDetailsListing}
            onSelectCenter={selectManualLocation}
            className="lg:h-[560px]"
          />
        </div>

        {/* Synchronized Available Food Cards */}
        <div
          className={`lg:col-span-6 min-w-0 space-y-4 ${
            mobilePanel === 'map' ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="hidden lg:flex items-center justify-between text-xs text-muted-foreground">
            <span className="tabular-nums">
              {filtered.length} available {filtered.length === 1 ? 'listing' : 'listings'} within{' '}
              {MAX_RADIUS_KM} km
            </span>
            <button
              type="button"
              onClick={refresh}
              disabled={needsLocation || listingsLoading}
              className="inline-flex items-center gap-1 hover:text-foreground transition-colors disabled:opacity-50"
            >
              <RefreshCw className="w-3 h-3" />
              Refresh
            </button>
          </div>

          {locating && needsLocation ? (
            <Loading label="Detecting your location and nearby meals" rows={3} />
          ) : needsLocation ? (
            <EmptyState
              icon={MapPin}
              title="Set your location to load nearby food"
              description="Allow location access, search your neighborhood above, or click anywhere on the map to browse food within 7 km."
              actionLabel="Use Current Location"
              onAction={detectLocation}
            />
          ) : listingsLoading ? (
            <Loading label="Searching nearby food within 7 km" rows={3} />
          ) : listingsError ? (
            <ErrorState description={listingsError} onRetry={refresh} />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={UtensilsCrossed}
              title="No available food within 7 km"
              description={
                searchQuery || category !== 'all'
                  ? 'Try clearing your search or category filter to see all nearby listings.'
                  : 'No available surplus meals were found within 7 km right now. Try clicking another spot on the map or searching another neighborhood.'
              }
              actionLabel={
                searchQuery || category !== 'all' ? 'Clear Filters' : 'Refresh Nearby'
              }
              onAction={() => {
                if (searchQuery || category !== 'all') {
                  setSearchQuery('');
                  setCategory('all');
                } else {
                  refresh();
                }
              }}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  ref={(el) => {
                    if (el) {
                      cardRefs.current.set(item.id, el);
                    } else {
                      cardRefs.current.delete(item.id);
                    }
                  }}
                >
                  <FoodCard
                    listing={item}
                    distanceLabel={formatDistanceKm(item.distanceKm)}
                    selected={selectedListing?.id === item.id}
                    onSelect={handleSelectFromCard}
                    onOpenDetails={setDetailsListing}
                    onClaimed={refresh}
                    donorId={item.donorId}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <FoodDetails
        listing={activeDetails}
        onClose={() => setDetailsListing(null)}
        onClaimed={refresh}
      />
    </div>
  );
}
