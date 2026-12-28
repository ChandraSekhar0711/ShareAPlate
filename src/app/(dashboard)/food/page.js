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
import { GradientText } from '@/components/shared/GradientText';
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
import { getCategoryLabel } from '@/features/food-listings/constants/foodCategories';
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
  const [dietaryFilter, setDietaryFilter] = useState('');
  const [sortBy, setSortBy] = useState('nearest');
  const [selectedListing, setSelectedListing] = useState(null);
  const [detailsListing, setDetailsListing] = useState(null);
  const [manualQuery, setManualQuery] = useState('');
  const [mobilePanel, setMobilePanel] = useState('split');
  const cardRefs = useRef(new Map());

  // Sync optional ?q=, ?category=, and ?dietary= query params from homepage shortcuts
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const qParam = params.get('q');
    const catParam = params.get('category');
    const dietaryParam = params.get('dietary');
    if (qParam) setSearchQuery(qParam);
    if (catParam) setCategory(catParam);
    if (dietaryParam) setDietaryFilter(dietaryParam.toLowerCase());
  }, []);

  const showFallbackSearch =
    !isGpsActive ||
    permissionState === 'denied' ||
    permissionState === 'unsupported' ||
    permissionState === 'unavailable';

  const handleCategoryChange = (nextCategory) => {
    setCategory(nextCategory);
    if (nextCategory !== 'vegetarian') {
      setDietaryFilter('');
    }
  };

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = listings.filter((item) => {
      if (category === 'vegetarian') {
        const tags = Array.isArray(item.dietaryTags)
          ? item.dietaryTags.map((t) => String(t).toLowerCase())
          : [];
        const isVegMatch =
          item.category === 'vegetarian' ||
          tags.includes('vegetarian') ||
          tags.includes('vegan') ||
          (dietaryFilter && tags.includes(dietaryFilter));
        if (!isVegMatch) return false;
      } else if (category !== 'all' && item.category !== category) {
        return false;
      } else if (dietaryFilter) {
        const tags = Array.isArray(item.dietaryTags)
          ? item.dietaryTags.map((t) => String(t).toLowerCase())
          : [];
        if (!tags.includes(dietaryFilter)) return false;
      }

      if (!q) return true;
      const categoryLabel = getCategoryLabel(item.category).toLowerCase();
      return (
        item.title?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.neighborhood?.toLowerCase().includes(q) ||
        item.donorName?.toLowerCase().includes(q) ||
        categoryLabel.includes(q)
      );
    });

    const sorted = [...list];
    if (sortBy === 'expiring') {
      sorted.sort((a, b) => {
        const aTime = a.bestBefore ? new Date(a.bestBefore).getTime() : Infinity;
        const bTime = b.bestBefore ? new Date(b.bestBefore).getTime() : Infinity;
        return aTime - bTime;
      });
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => {
        const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return bTime - aTime;
      });
    } else {
      sorted.sort(
        (a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity)
      );
    }
    return sorted;
  }, [listings, searchQuery, category, dietaryFilter, sortBy]);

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
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border/80">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Workspace / Browse Food
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
            Nearby <GradientText variant="brand">food discovery</GradientText>
          </h1>
          <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
            Available surplus meals within {effectiveRadiusKm} km of your location (up to{' '}
            {MAX_SEARCH_RADIUS_KM} km).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={() => detectLocation()}
            disabled={locating}
            className="bg-card"
          >
            <Crosshair className="w-3.5 h-3.5 mr-1.5" />
            {locating ? 'Locating...' : 'Refresh GPS'}
          </Button>
          <Button asChild size="sm" variant="emerald" className="whitespace-nowrap">
            <Link href={ROUTES.DONATE}>
              <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
              Donate Food
            </Link>
          </Button>
        </div>
      </header>

      {/* GPS location bar + pill radius selector */}
      <section className="rounded-[24px] border border-border bg-card p-5 sm:p-6 shadow-soft space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5 text-sm min-w-0">
            <span className="w-8 h-8 rounded-full bg-blue-50 border border-blue-100 dark:bg-blue-950/60 dark:border-blue-900/60 text-[#3B82F6] flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              {locating && !location ? (
                <p className="text-muted-foreground">
                  Detecting your current GPS location...
                </p>
              ) : location ? (
                <p className="text-foreground font-medium truncate">
                  Within{' '}
                  <span className="tabular-nums font-semibold">
                    {effectiveRadiusKm} km
                  </span>{' '}
                  of{' '}
                  <span className="font-semibold text-[#16A34A]">
                    {location.name}
                  </span>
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
            <span className="text-xs font-medium text-muted-foreground">
              Radius:
            </span>
            <div
              className="inline-flex items-center rounded-full border border-border bg-secondary/70 p-0.5"
              role="group"
              aria-label="Search radius in kilometers"
            >
              {RADIUS_OPTIONS_KM.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setRadiusKm(clampSearchRadiusKm(opt))}
                  className={`px-3 py-1 text-xs font-medium rounded-full tabular-nums transition-colors cursor-pointer ${
                    effectiveRadiusKm === opt
                      ? 'bg-card text-foreground shadow-2xs border border-border/80'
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
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-3 border-t border-border/70">
            <p className="text-xs text-muted-foreground">
              GPS fallback: search a neighborhood if location access is blocked or unavailable.
            </p>
            <form
              onSubmit={handleManualSubmit}
              className="flex items-center gap-2 w-full lg:w-auto lg:min-w-[320px]"
            >
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                <Input
                  value={manualQuery}
                  onChange={(e) => setManualQuery(e.target.value)}
                  placeholder="Enter neighborhood or city..."
                  className="pl-9 h-9 text-xs"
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

        {(locationError ||
          permissionState === 'denied' ||
          permissionState === 'unsupported') && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-2xl border border-amber-300/60 bg-amber-50/70 dark:bg-amber-950/30 dark:border-amber-800/50 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200">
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
                className="inline-flex items-center gap-1 font-semibold underline shrink-0 self-start sm:self-center cursor-pointer"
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
        onCategoryChange={handleCategoryChange}
        sortBy={sortBy}
        onSortChange={setSortBy}
        hideStatusFilter
      />

      {/* Mobile view mode switcher */}
      <div className="flex lg:hidden items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground tabular-nums">
          {filtered.length} available {filtered.length === 1 ? 'listing' : 'listings'}{' '}
          within {effectiveRadiusKm} km
        </p>
        <div className="inline-flex items-center gap-1 p-1 rounded-full bg-secondary border border-border">
          {[
            { id: 'split', label: 'Both' },
            { id: 'map', label: 'Map', icon: MapIcon },
            { id: 'list', label: 'List', icon: List },
          ].map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setMobilePanel(mode.id)}
              className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                mobilePanel === mode.id
                  ? 'bg-card text-foreground shadow-2xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div
          className={`lg:col-span-6 lg:sticky lg:top-6 min-w-0 ${
            mobilePanel === 'list' ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="rounded-[24px] overflow-hidden border border-border shadow-soft bg-card">
            <FoodMap
              center={location}
              listings={filtered}
              radiusKm={effectiveRadiusKm}
              selectedListing={selectedListing}
              onSelectListing={handleSelectFromMap}
              onOpenDetails={setDetailsListing}
              className="lg:h-[580px]"
            />
          </div>
        </div>

        <div
          className={`lg:col-span-6 min-w-0 space-y-4 ${
            mobilePanel === 'map' ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="hidden lg:flex items-center justify-between text-xs text-muted-foreground px-1">
            <span className="tabular-nums">
              {filtered.length} available{' '}
              {filtered.length === 1 ? 'listing' : 'listings'} within{' '}
              {effectiveRadiusKm} km
            </span>
            <button
              type="button"
              onClick={refresh}
              disabled={needsLocation || listingsLoading || listingsRefreshing}
              className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${listingsRefreshing ? 'animate-spin' : ''}`}
              />
              {listingsRefreshing ? 'Updating...' : 'Refresh'}
            </button>
          </div>

          {locating && needsLocation ? (
            <Loading
              label="Detecting your GPS location and nearby meals"
              rows={3}
            />
          ) : needsLocation ? (
            <EmptyState
              icon={MapPin}
              title="Enable GPS location to load nearby food"
              description={`Allow browser location access or enter your neighborhood above to browse available meals within ${effectiveRadiusKm} km.`}
              actionLabel="Use Current Location"
              onAction={() => detectLocation()}
            />
          ) : listingsLoading ? (
            <Loading
              label={`Searching nearby food within ${effectiveRadiusKm} km`}
              rows={3}
            />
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
                if (searchQuery || category !== 'all' || dietaryFilter) {
                  setSearchQuery('');
                  setCategory('all');
                  setDietaryFilter('');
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
