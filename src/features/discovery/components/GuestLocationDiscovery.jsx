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

export function GuestLocationDiscovery({ onOpenDetails }) {
  const { openLoginPrompt, requireAuth } = useAuthGate();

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
      <div className="rounded-2xl border border-[#D4DCCB] bg-[#FFFDF9] p-5 sm:p-10 dark:border-[#29382E] dark:bg-[#17211B]">
        <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#A45638] dark:text-[#D98F72]">
              <MapPin className="w-4 h-4" aria-hidden="true" />
              <span>Privacy-first neighborhood lookup</span>
            </p>
            <h3 className="font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-[#183228] dark:text-[#F4F0E8]">
              Check publicly shared meals near your area.
            </h3>
            <p className="text-sm sm:text-[15px] text-[#4A554E] dark:text-[#C0CCC1] leading-relaxed max-w-xl">
              Location lookups run strictly in browser memory and are never saved. Exact pickup instructions remain hidden until a donor approves your pickup request.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center gap-3 lg:justify-end">
            <button
              type="button"
              onClick={handleFetchMyLocation}
              className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-md bg-[#183228] hover:bg-[#224538] text-[#FBF8F3] dark:bg-[#E7DFCE] dark:hover:bg-[#F2ECDF] dark:text-[#15261F] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Navigation className="w-4 h-4" />
              <span>Fetch My Location</span>
            </button>
            <button
              type="button"
              onClick={handleOpenManualForm}
              className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-md border border-[#183228]/25 bg-[#FBF8F3] hover:bg-[#EDE6D8] text-[#183228] dark:border-[#C2CCC4]/30 dark:bg-transparent dark:hover:bg-[#1E2B23] dark:text-[#ECE5D7] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Enter Area Manually</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'locating') {
    return (
      <div className="rounded-2xl border border-[#D4DCCB] bg-[#FFFDF9] p-7 sm:p-12 text-center space-y-3 dark:border-[#29382E] dark:bg-[#17211B]">
        <Loader2
          className="w-6 h-6 text-[#3F5E45] dark:text-[#9FC0A3] animate-spin mx-auto"
          aria-hidden="true"
        />
        <h3 className="font-editorial text-2xl font-semibold text-[#183228] dark:text-[#F4F0E8]">
          Checking nearby listings...
        </h3>
        <p className="text-sm text-[#4A554E] dark:text-[#B9C4BA]">
          Searching within {searchRadiusKm} km of your location.
        </p>
      </div>
    );
  }

  if (status === 'manual') {
    return (
      <div className="rounded-2xl border border-[#D4DCCB] bg-[#FFFDF9] p-5 sm:p-10 space-y-6 dark:border-[#29382E] dark:bg-[#17211B]">
        <div className="max-w-xl space-y-1.5">
          <h3 className="font-editorial text-2xl font-semibold text-[#183228] dark:text-[#F4F0E8]">
            Enter your location manually
          </h3>
          <p className="text-sm text-[#4A554E] dark:text-[#B9C4BA] leading-relaxed">
            {locationError ||
              'Enter your city, locality, or PIN code to discover available food nearby.'}
          </p>
        </div>

        <form onSubmit={handleManualSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5 text-left">
              <label
                htmlFor="guest-discovery-city"
                className="text-xs font-semibold text-[#183228] dark:text-[#F4F0E8]"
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
                className="rounded-md border-[#D8CEBC] bg-[#FBF8F3] focus-visible:ring-[#A45638] dark:border-[#2D3B34] dark:bg-[#101613]"
              />
            </div>

            <div className="space-y-1.5 text-left">
              <label
                htmlFor="guest-discovery-area"
                className="text-xs font-semibold text-[#183228] dark:text-[#F4F0E8]"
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
                className="rounded-md border-[#D8CEBC] bg-[#FBF8F3] focus-visible:ring-[#A45638] dark:border-[#2D3B34] dark:bg-[#101613]"
              />
            </div>

            <div className="space-y-1.5 text-left">
              <label
                htmlFor="guest-discovery-pin"
                className="text-xs font-semibold text-[#183228] dark:text-[#F4F0E8]"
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
                className="rounded-md border-[#D8CEBC] bg-[#FBF8F3] focus-visible:ring-[#A45638] dark:border-[#2D3B34] dark:bg-[#101613]"
              />
            </div>
          </div>

          {manualError && (
            <p className="text-xs text-destructive" role="alert">
              {manualError}
            </p>
          )}

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
            <button
              type="submit"
              disabled={manualSubmitting}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 h-11 px-7 rounded-md bg-[#183228] hover:bg-[#224538] disabled:opacity-60 text-[#FBF8F3] dark:bg-[#E7DFCE] dark:hover:bg-[#F2ECDF] dark:text-[#15261F] text-sm font-semibold transition-colors cursor-pointer"
            >
              {manualSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Searching...</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>Fetch Food</span>
                </>
              )}
            </button>

            {!permissionDenied && (
              <button
                type="button"
                onClick={handleFetchMyLocation}
                disabled={manualSubmitting}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 h-11 px-6 rounded-md border border-[#183228]/25 bg-[#FBF8F3] hover:bg-[#EDE6D8] text-[#183228] dark:border-[#C2CCC4]/30 dark:bg-transparent dark:hover:bg-[#1E2B23] dark:text-[#ECE5D7] text-sm font-medium transition-colors cursor-pointer"
              >
                <Navigation className="w-4 h-4" />
                <span>Use My Location</span>
              </button>
            )}
          </div>
        </form>
      </div>
    );
  }

  if (status === 'result' && listing) {
    return (
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 border-b border-[#D4DCCB] dark:border-[#29382E] pb-4 text-sm">
          <p className="inline-flex items-start gap-2 text-[#183228] dark:text-[#F4F0E8] min-w-0 break-words">
            <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#A45638] dark:text-[#D98F72]" aria-hidden="true" />
            <span className="min-w-0 break-words">
              Nearest public listing near{' '}
              <strong className="font-semibold">{searchLabel || 'your area'}</strong>
            </span>
          </p>
          <button
            type="button"
            onClick={handleChangeLocation}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A45638] dark:text-[#D98F72] hover:text-[#183228] dark:hover:text-[#F4F0E8] transition-colors cursor-pointer"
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

        <div className="text-center space-y-3 pt-1">
          <p className="text-sm text-[#4A554E] dark:text-[#B9C4BA]">
            Sign in to explore every available listing in your neighborhood.
          </p>
          <button
            type="button"
            onClick={handleSignInToExplore}
            className="inline-flex items-center justify-center gap-2 h-11 px-7 rounded-md bg-[#183228] hover:bg-[#224538] text-[#FBF8F3] dark:bg-[#E7DFCE] dark:hover:bg-[#F2ECDF] dark:text-[#15261F] text-sm font-semibold transition-colors cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In</span>
          </button>
        </div>
      </div>
    );
  }

  if (status === 'unavailable') {
    return (
      <div className="rounded-2xl border border-[#D4DCCB] bg-[#FFFDF9] p-5 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 dark:border-[#29382E] dark:bg-[#17211B]">
        <div className="space-y-2 max-w-xl min-w-0">
          <h3 className="font-editorial text-2xl font-semibold text-[#183228] dark:text-[#F4F0E8]">
            Guest discovery needs public rules enabled
          </h3>
          <p className="text-sm text-[#4A554E] dark:text-[#B9C4BA] leading-relaxed">
            Sign in to browse nearby food listings right now, or deploy the updated{' '}
            <span className="font-mono text-xs text-[#183228] dark:text-[#F4F0E8]">
              public_listings
            </span>{' '}
            rule.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 shrink-0 w-full md:w-auto">
          <button
            type="button"
            onClick={handleSignInToExplore}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 h-11 px-6 rounded-md bg-[#183228] hover:bg-[#224538] text-[#FBF8F3] dark:bg-[#E7DFCE] dark:text-[#15261F] text-sm font-semibold transition-colors cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In</span>
          </button>
          <button
            type="button"
            onClick={handleChangeLocation}
            className="inline-flex w-full sm:w-auto items-center justify-center h-11 px-6 rounded-md border border-[#183228]/25 text-[#183228] hover:bg-[#EDE6D8] dark:border-[#C2CCC4]/30 dark:text-[#ECE5D7] dark:hover:bg-[#1E2B23] text-sm font-medium transition-colors cursor-pointer"
          >
            Change Location
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#D4DCCB] bg-[#FFFDF9] p-5 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 dark:border-[#29382E] dark:bg-[#17211B]">
      <div className="flex items-start gap-4 max-w-xl min-w-0">
        <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#EBF0E5] text-[#3F5E45] dark:bg-[#1E2C22] dark:text-[#9FC0A3] shrink-0">
          <UtensilsCrossed className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="space-y-1.5 min-w-0">
          <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-[#183228] dark:text-[#F4F0E8]">
            No food listings available near your location right now.
          </h3>
          <p className="text-sm text-[#4A554E] dark:text-[#B9C4BA] leading-relaxed">
            Try another neighborhood or check back soon. You can also share surplus food with neighbors.
          </p>
        </div>
      </div>
      <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 shrink-0 w-full md:w-auto">
        <button
          type="button"
          onClick={handleOpenManualForm}
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 h-11 px-6 rounded-md bg-[#183228] hover:bg-[#224538] text-[#FBF8F3] dark:bg-[#E7DFCE] dark:text-[#15261F] text-sm font-semibold transition-colors cursor-pointer"
        >
          <MapPin className="w-4 h-4" />
          <span>Change Location</span>
        </button>
        <button
          type="button"
          onClick={handleDonateClick}
          className="inline-flex w-full sm:w-auto items-center justify-center h-11 px-6 rounded-md border border-[#183228]/25 text-[#183228] hover:bg-[#EDE6D8] dark:border-[#C2CCC4]/30 dark:text-[#ECE5D7] dark:hover:bg-[#1E2B23] text-sm font-medium transition-colors cursor-pointer"
        >
          Donate Food
        </button>
      </div>
    </div>
  );
}
