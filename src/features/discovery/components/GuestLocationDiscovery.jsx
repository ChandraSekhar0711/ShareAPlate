'use client';

import { useState } from 'react';
import {
  Loader2,
  LogIn,
  MapPin,
  Navigation,
  RefreshCw,
  Search,
  UtensilsCrossed,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FoodCard } from '@/features/food-listings/components/FoodCard';
import { fetchGuestNearbyListing } from '@/features/food-listings/services/foodService';
import {
  requestBrowserLocation,
  searchLocationByQuery,
} from '@/features/discovery/services/locationService';
import { MAX_SEARCH_RADIUS_KM } from '@/features/discovery/constants/discoveryConfig';
import { ROUTES } from '@/lib/constants/routes';
import { useAuthGate } from '@/features/auth/hooks/useAuthGate';

/**
 * Location-based food discovery flow strictly for unauthenticated visitors.
 * - Never requests browser location permission automatically on page load.
 * - Holds coordinates only in transient React memory (never persisted to storage).
 * - Displays at most ONE publicly safe listing with approximate distance.
 */
export function GuestLocationDiscovery({ onOpenDetails }) {
  const { openLoginPrompt, requireAuth } = useAuthGate();

  // status: 'idle' | 'locating' | 'manual' | 'result' | 'empty' | 'unavailable'
  const [status, setStatus] = useState('idle');
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [manualError, setManualError] = useState('');
  const [searchLabel, setSearchLabel] = useState('');
  const [searchRadiusKm, setSearchRadiusKm] = useState(MAX_SEARCH_RADIUS_KM);
  const [listing, setListing] = useState(null);
  const [distanceLabel, setDistanceLabel] = useState(null);

  const [city, setCity] = useState('');
  const [area, setArea] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [manualSubmitting, setManualSubmitting] = useState(false);

  const applyDiscoveryResponse = (result, label) => {
    setSearchLabel(label);
    setSearchRadiusKm(result?.searchRadiusKm || MAX_SEARCH_RADIUS_KM);

    if (!result?.available) {
      setListing(null);
      setDistanceLabel(null);
      setStatus('unavailable');
      return;
    }

    if (result.listing) {
      setListing(result.listing);
      setDistanceLabel(result.distanceLabel || 'Nearby');
      setStatus('result');
    } else {
      setListing(null);
      setDistanceLabel(null);
      setStatus('empty');
    }
  };

  const handleFetchMyLocation = async () => {
    if (permissionDenied) {
      setStatus('manual');
      return;
    }

    setStatus('locating');
    setLocationError('');
    setManualError('');

    try {
      const detected = await requestBrowserLocation();
      const label =
        detected?.name && detected.name !== 'Current Location'
          ? detected.name
          : 'your location';

      const result = await fetchGuestNearbyListing({
        coords: { lat: detected.lat, lng: detected.lng },
        radiusKm: MAX_SEARCH_RADIUS_KM,
      });

      applyDiscoveryResponse(result, label);
    } catch (err) {
      const code = err?.code;
      if (code === 'PERMISSION_DENIED') {
        setPermissionDenied(true);
        setLocationError(
          'Location access was denied. Enter your city, area, or PIN code below to discover available food.'
        );
      } else if (code === 'UNSUPPORTED') {
        setPermissionDenied(true);
        setLocationError(
          'Browser location is not supported here. Enter your city, area, or PIN code below.'
        );
      } else {
        setLocationError(
          err?.message ||
            'Could not detect your location. Enter your city, area, or PIN code below.'
        );
      }
      setStatus('manual');
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    const safeCity = city.trim();
    const safeArea = area.trim();
    const safePinCode = pinCode.trim();

    if (!safeCity && !safeArea && !safePinCode) {
      setManualError('Enter at least a city, area, or PIN code to fetch food.');
      return;
    }

    setManualError('');
    setManualSubmitting(true);

    try {
      const queryText = [safeArea, safeCity, safePinCode].filter(Boolean).join(', ');
      let resolvedCoords = null;
      let label = queryText;

      try {
        const matches = await searchLocationByQuery(queryText);
        if (matches.length > 0) {
          resolvedCoords = { lat: matches[0].lat, lng: matches[0].lng };
          label = matches[0].name || queryText;
        }
      } catch {
        // Continue with neighborhood text matching when geocoding is unavailable
      }

      const result = await fetchGuestNearbyListing({
        coords: resolvedCoords,
        city: safeCity,
        area: safeArea,
        pinCode: safePinCode,
        radiusKm: MAX_SEARCH_RADIUS_KM,
      });

      applyDiscoveryResponse(result, label);
    } finally {
      setManualSubmitting(false);
    }
  };

  const handleChangeLocation = () => {
    setListing(null);
    setDistanceLabel(null);
    setManualError('');
    // Never re-trigger browser permission automatically after denial
    setStatus(permissionDenied ? 'manual' : 'idle');
  };

  const handleOpenManualForm = () => {
    setManualError('');
    setLocationError('');
    setStatus('manual');
  };

  const handleSignInToExplore = () => {
    openLoginPrompt({
      redirectTo: ROUTES.FOOD,
      reason: 'Sign in to discover all available food listings near you.',
    });
  };

  const handleDonateClick = () => {
    requireAuth(
      () => {
        window.location.href = ROUTES.DONATE;
      },
      {
        redirectTo: ROUTES.DONATE,
        reason: 'Sign in to donate surplus food.',
      }
    );
  };

  if (status === 'idle') {
    return (
      <div className="relative max-w-2xl mx-auto">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 rounded-[28px] bg-[linear-gradient(115deg,rgba(59,130,246,0.22),rgba(139,92,246,0.2),rgba(236,72,153,0.18),rgba(249,115,22,0.2))] blur-xl opacity-80"
        />
        <div className="relative rounded-[24px] border border-border bg-card p-8 sm:p-11 shadow-soft-lg text-center space-y-6">
          <div className="w-12 h-12 rounded-2xl border border-blue-100 dark:border-blue-900/60 bg-gradient-to-br from-blue-50 via-violet-50 to-pink-50 dark:from-blue-950/60 dark:via-violet-950/50 dark:to-pink-950/40 flex items-center justify-center mx-auto shadow-2xs">
            <MapPin className="w-5 h-5 text-[#3B82F6]" aria-hidden="true" />
          </div>

          <div className="space-y-2.5 max-w-md mx-auto">
            <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
              Find food around your location.
            </h3>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Share your location to discover available food in your neighbourhood.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <Button
              type="button"
              size="lg"
              onClick={handleFetchMyLocation}
              className="w-full sm:w-auto px-7 shadow-soft"
            >
              <Navigation className="w-4 h-4 mr-2" />
              Fetch My Location
            </Button>
            <Button
              type="button"
              size="lg"
              variant="outline"
              onClick={handleOpenManualForm}
              className="w-full sm:w-auto bg-card"
            >
              Enter Area Manually
            </Button>
          </div>

          <p className="text-xs text-muted-foreground/90">
            We only ask when you click above. Your coordinates are never stored.
          </p>
        </div>
      </div>
    );
  }

  if (status === 'locating') {
    return (
      <div className="relative max-w-2xl mx-auto">
        <div className="rounded-[24px] border border-border bg-card p-10 sm:p-12 shadow-soft text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl border border-border bg-secondary/70 flex items-center justify-center mx-auto">
            <Loader2
              className="w-5 h-5 text-[#8B5CF6] animate-spin"
              aria-hidden="true"
            />
          </div>
          <div className="space-y-1.5">
            <h3 className="font-display text-xl font-semibold text-foreground">
              Finding available food near you...
            </h3>
            <p className="text-sm text-muted-foreground">
              Checking publicly shared listings within {searchRadiusKm} km of your location.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'manual') {
    return (
      <div className="relative max-w-2xl mx-auto">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 rounded-[28px] bg-gradient-to-r from-[#3B82F6]/15 via-[#8B5CF6]/15 to-[#F97316]/15 blur-xl opacity-70"
        />
        <div className="relative rounded-[24px] border border-border bg-card p-7 sm:p-10 shadow-soft-lg space-y-6">
          <div className="text-center space-y-2 max-w-lg mx-auto">
            <div className="w-11 h-11 rounded-2xl border border-violet-100 dark:border-violet-900/60 bg-violet-50 dark:bg-violet-950/50 flex items-center justify-center mx-auto mb-3">
              <MapPin className="w-5 h-5 text-[#8B5CF6]" aria-hidden="true" />
            </div>
            <h3 className="font-display text-2xl font-semibold tracking-tight text-foreground">
              Enter your location manually
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {locationError ||
                'Enter your city, locality, or PIN code to discover available food nearby.'}
            </p>
          </div>

          <form onSubmit={handleManualSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="space-y-1.5 text-left">
                <label
                  htmlFor="guest-discovery-city"
                  className="text-xs font-medium text-foreground"
                >
                  City
                </label>
                <Input
                  id="guest-discovery-city"
                  type="text"
                  placeholder="Enter city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  maxLength={80}
                  autoComplete="address-level2"
                />
              </div>

              <div className="space-y-1.5 text-left">
                <label
                  htmlFor="guest-discovery-area"
                  className="text-xs font-medium text-foreground"
                >
                  Area or locality
                </label>
                <Input
                  id="guest-discovery-area"
                  type="text"
                  placeholder="Enter area or locality"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  maxLength={100}
                  autoComplete="off"
                />
              </div>

              <div className="space-y-1.5 text-left">
                <label
                  htmlFor="guest-discovery-pin"
                  className="text-xs font-medium text-foreground"
                >
                  PIN code
                </label>
                <Input
                  id="guest-discovery-pin"
                  type="text"
                  placeholder="Enter PIN code"
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  maxLength={20}
                  inputMode="text"
                  autoComplete="postal-code"
                />
              </div>
            </div>

            {manualError && (
              <p className="text-xs text-destructive text-center" role="alert">
                {manualError}
              </p>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Button
                type="submit"
                size="lg"
                disabled={manualSubmitting}
                className="w-full sm:w-auto px-7 shadow-soft"
              >
                {manualSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Searching...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4 mr-2" />
                    Fetch Food
                  </>
                )}
              </Button>

              {!permissionDenied && (
                <Button
                  type="button"
                  size="lg"
                  variant="outline"
                  onClick={handleFetchMyLocation}
                  disabled={manualSubmitting}
                  className="w-full sm:w-auto bg-card"
                >
                  <Navigation className="w-4 h-4 mr-2" />
                  Use My Location
                </Button>
              )}
            </div>
          </form>

          {permissionDenied && (
            <p className="text-center text-xs text-muted-foreground">
              You can update location permissions anytime in your browser settings.
            </p>
          )}
        </div>
      </div>
    );
  }

  if (status === 'result' && listing) {
    return (
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-border bg-card text-xs font-medium text-foreground shadow-2xs">
            <MapPin className="w-3.5 h-3.5 text-[#3B82F6] shrink-0" aria-hidden="true" />
            Showing nearest meal near{' '}
            <span className="font-semibold">{searchLabel || 'your area'}</span>
          </span>
          <button
            type="button"
            onClick={handleChangeLocation}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            Change Location
          </button>
        </div>

        <div className="max-w-md mx-auto">
          <FoodCard
            listing={listing}
            distanceLabel={distanceLabel}
            isGuestPreview
            onOpenDetails={onOpenDetails}
            onSelect={onOpenDetails}
          />
        </div>

        <div className="text-center space-y-3.5 pt-1">
          <p className="text-sm text-muted-foreground">
            Want to explore more food? Sign in to discover all available listings.
          </p>
          <Button
            type="button"
            size="default"
            onClick={handleSignInToExplore}
            className="shadow-soft"
          >
            <LogIn className="w-4 h-4 mr-1.5" />
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  if (status === 'unavailable') {
    return (
      <div className="max-w-xl mx-auto rounded-[24px] border border-border bg-card p-8 sm:p-10 shadow-soft text-center space-y-5">
        <div className="w-12 h-12 rounded-2xl border border-border bg-secondary flex items-center justify-center mx-auto">
          <MapPin className="w-5 h-5 text-muted-foreground" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <h3 className="font-display text-xl font-semibold text-foreground">
            Guest discovery needs public rules enabled
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Sign in to browse nearby food listings right now, or deploy the updated{' '}
            <span className="font-mono text-xs text-foreground/80">public_listings</span>{' '}
            rule from{' '}
            <span className="font-mono text-xs text-foreground/80">
              docs/firebase/firestore.rules
            </span>
            .
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <Button
            type="button"
            onClick={handleSignInToExplore}
            className="shadow-soft"
          >
            <LogIn className="w-4 h-4 mr-1.5" />
            Sign In
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleChangeLocation}
            className="bg-card"
          >
            Change Location
          </Button>
        </div>
      </div>
    );
  }

  // Empty state: no nearby food available
  return (
    <div className="max-w-xl mx-auto rounded-[24px] border border-border bg-card p-8 sm:p-10 shadow-soft text-center space-y-5">
      <div className="w-12 h-12 rounded-2xl border border-border bg-secondary flex items-center justify-center mx-auto">
        <UtensilsCrossed className="w-5 h-5 text-muted-foreground" aria-hidden="true" />
      </div>
      <div className="space-y-2">
        <h3 className="font-display text-xl font-semibold text-foreground">
          No food listings available near your location right now.
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Check another location or visit again later. You can also contribute by sharing
          surplus food.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        <Button
          type="button"
          onClick={handleOpenManualForm}
          className="shadow-soft"
        >
          <MapPin className="w-4 h-4 mr-1.5" />
          Change Location
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={handleDonateClick}
          className="bg-card"
        >
          Donate Food
        </Button>
      </div>
    </div>
  );
}
