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
import {
  clampSearchRadiusKm,
  DEFAULT_SEARCH_RADIUS_KM,
  MAX_SEARCH_RADIUS_KM,
  RADIUS_OPTIONS_KM,
} from '@/features/discovery/constants/discoveryConfig';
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

export default function UnifiedBrowseFoodPage() {
  const {
    location,
    detectLocation,
    selectManualLocation,
    locating,
    error: locationError,
    permissionState,
    isGpsActive,
  } = useUserLocation({ autoDetect: true, autoRefresh: true });

  const [radiusKm, setRadiusKm] = useState(DEFAULT_SEARCH_RADIUS_KM);
  const effectiveRadiusKm = clampSearchRadiusKm(radiusKm);

  const {
    listings,
    loading: listingsLoading,
    refreshing: listingsRefreshing,
    error: listingsError,
    refresh,
    needsLocation,
  } = useNearbyFood(location, effectiveRadiusKm);

  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [selectedListing, setSelectedListing] = useState(null);
  const [detailsListing, setDetailsListing] = useState(null);
  const [manualQuery, setManualQuery] = useState('');
  const [mobilePanel, setMobilePanel] = useState('split');
  const cardRefs = useRef(new Map());

  const showFallbackSearch =
    !isGpsActive ||
    permissionState === 'denied' ||
    permissionState === 'unsupported' ||
    permissionState === 'unavailable';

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
            Discover available surplus meals within {effectiveRadiusKm} km of your GPS location (up to {MAX_SEARCH_RADIUS_KM} km).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={() => detectLocation()}
            disabled={locating}
          >
            <Crosshair className="w-4 h-4 mr-1.5" />
            {locating ? 'Locating...' : 'Refresh GPS'}
          </Button>
          <Button asChild size="sm" className="whitespace-nowrap">
            <Link href={ROUTES.DONATE}>
              <PlusCircle className="w-4 h-4 mr-1.5" />
              Post Surplus Food
            </Link>
          </Button>
        </div>
      </header>

      {/* GPS location status + radius selector + fallback search only if GPS unavailable */}
      <section className="rounded-xl border border-border bg-card p-4 shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5 text-sm min-w-0">
            <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5 sm:mt-0" />
            <div className="min-w-0">
              {locating && !location ? (
                <p className="text-muted-foreground">
                  Detecting your current GPS location...
                </p>
              ) : location ? (
                <p className="text-foreground font-medium truncate">
                  Showing available listings within{' '}
                  <span className="tabular-nums">{effectiveRadiusKm} km</span> of{' '}
                  <span className="text-primary">{location.name}</span>
                  {isGpsActive && (
                    <span className="ml-2 text-xs font-normal text-muted-foreground">
                      · Live GPS (auto-updates every 30s)
                    </span>
                  )}
                </p>
              ) : (
                <p className="text-muted-foreground">
                  Allow browser GPS access to find available food within{' '}
                  {effectiveRadiusKm} km.
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="text-xs text-muted-foreground">Radius:</span>
            <div
              className="inline-flex items-center rounded-lg border border-border bg-muted/60 p-0.5"
              role="group"
              aria-label="Search radius in kilometers"
            >
              {RADIUS_OPTIONS_KM.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setRadiusKm(clampSearchRadiusKm(opt))}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md tabular-nums transition-colors ${
                    effectiveRadiusKm === opt
                      ? 'bg-background text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {opt} km
                </button>
              ))}
            </div>
          </div>
        </div>

        {showFallbackSearch && (
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 border-t border-border/70">
            <p className="text-xs text-muted-foreground">
              GPS fallback: search a neighborhood if location access is blocked or unavailable.
            </p>
            <form
              onSubmit={handleManualSubmit}
              className="flex items-center gap-2 w-full lg:w-auto lg:min-w-[320px]"
            >
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  value={manualQuery}
                  onChange={(e) => setManualQuery(e.target.value)}
                  placeholder="Enter neighborhood or city..."
                  className="pl-8 h-9 text-xs bg-input-background"
                  aria-label="Search fallback neighborhood or city"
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
        )}

        {(locationError || permissionState === 'denied' || permissionState === 'unsupported') && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border border-amber-300/60 bg-amber-50/70 dark:bg-amber-950/30 dark:border-amber-800/50 px-3 py-2.5 text-xs text-amber-900 dark:text-amber-200">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {locationError ||
                  `GPS location is unavailable. Enable location access or enter your neighborhood above to browse within ${effectiveRadiusKm} km.`}
              </span>
            </div>
            {permissionState !== 'unsupported' && (
              <button
                type="button"
                onClick={() => detectLocation()}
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
          {filtered.length} available {filtered.length === 1 ? 'listing' : 'listings'} within {effectiveRadiusKm} km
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
        {/* Interactive Map (Standard + Satellite) — GPS marker + radius synced */}
        <div
          className={`lg:col-span-6 lg:sticky lg:top-6 min-w-0 ${
            mobilePanel === 'list' ? 'hidden lg:block' : 'block'
          }`}
        >
          <FoodMap
            center={location}
            listings={filtered}
            radiusKm={effectiveRadiusKm}
            selectedListing={selectedListing}
            onSelectListing={handleSelectFromMap}
            onOpenDetails={setDetailsListing}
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
              {effectiveRadiusKm} km
            </span>
            <button
              type="button"
              onClick={refresh}
              disabled={needsLocation || listingsLoading || listingsRefreshing}
              className="inline-flex items-center gap-1 hover:text-foreground transition-colors disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3 h-3 ${listingsRefreshing ? 'animate-spin' : ''}`}
              />
              {listingsRefreshing ? 'Updating...' : 'Refresh'}
            </button>
          </div>

          {locating && needsLocation ? (
            <Loading label="Detecting your GPS location and nearby meals" rows={3} />
          ) : needsLocation ? (
            <EmptyState
              icon={MapPin}
              title="Enable GPS location to load nearby food"
              description={`Allow browser location access or enter your neighborhood above to browse available meals within ${effectiveRadiusKm} km.`}
              actionLabel="Use Current Location"
              onAction={() => detectLocation()}
            />
          ) : listingsLoading ? (
            <Loading label={`Searching nearby food within ${effectiveRadiusKm} km`} rows={3} />
          ) : listingsError ? (
            <ErrorState description={listingsError} onRetry={refresh} />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={UtensilsCrossed}
              title={`No available food within ${effectiveRadiusKm} km`}
              description={
                searchQuery || category !== 'all'
                  ? 'Try clearing your search or category filter to see all nearby listings.'
                  : effectiveRadiusKm < MAX_SEARCH_RADIUS_KM
                    ? `No available surplus meals were found within ${effectiveRadiusKm} km right now. You can expand your radius up to ${MAX_SEARCH_RADIUS_KM} km above.`
                    : `No available surplus meals were found within ${effectiveRadiusKm} km right now. Check back soon as local donors post meals.`
              }
              actionLabel={
                searchQuery || category !== 'all'
                  ? 'Clear Filters'
                  : effectiveRadiusKm < MAX_SEARCH_RADIUS_KM
                    ? `Expand to ${MAX_SEARCH_RADIUS_KM} km`
                    : 'Refresh Nearby'
              }
              onAction={() => {
                if (searchQuery || category !== 'all') {
                  setSearchQuery('');
                  setCategory('all');
                } else if (effectiveRadiusKm < MAX_SEARCH_RADIUS_KM) {
                  setRadiusKm(MAX_SEARCH_RADIUS_KM);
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
