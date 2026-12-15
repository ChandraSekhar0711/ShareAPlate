'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Navigation,
  Crosshair,
  Car,
  Footprints,
  Bike,
  ExternalLink,
  X,
  MapPin,
  Clock,
  Route as RouteIcon,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';

const TRAVEL_MODES = [
  { id: 'DRIVING', label: 'Drive', icon: Car },
  { id: 'WALKING', label: 'Walk', icon: Footprints },
  { id: 'BICYCLING', label: 'Bike', icon: Bike },
];

function serializeEndpoint(value) {
  if (!value) return '';
  if (typeof value === 'string') return value.trim();
  if (
    typeof value.lat === 'number' &&
    typeof value.lng === 'number' &&
    !Number.isNaN(value.lat) &&
    !Number.isNaN(value.lng)
  ) {
    return `${value.lat},${value.lng}`;
  }
  return '';
}

function formatDistanceMiles(meters) {
  if (!meters || meters <= 0) return '—';
  const miles = meters / 1609.344;
  return miles < 0.1 ? `${Math.round(meters * 3.28084)} ft` : `${miles.toFixed(1)} mi`;
}

function formatDuration(millis) {
  if (!millis || millis <= 0) return '—';
  const totalMinutes = Math.max(1, Math.round(millis / 60000));
  if (totalMinutes < 60) return `${totalMinutes} min`;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins > 0 ? `${hours} hr ${mins} min` : `${hours} hr`;
}

function RouteLayer({ origin, destination, travelMode, onSummary, onStatusChange }) {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');

  const polylinesRef = useRef([]);
  const markersRef = useRef([]);
  const lastFetchedKeyRef = useRef(null);
  const inFlightRef = useRef(null);
  const originRef = useRef(origin);
  const destinationRef = useRef(destination);
  const onSummaryRef = useRef(onSummary);
  const onStatusChangeRef = useRef(onStatusChange);

  useEffect(() => {
    originRef.current = origin;
    destinationRef.current = destination;
    onSummaryRef.current = onSummary;
    onStatusChangeRef.current = onStatusChange;
  });

  const originKey = serializeEndpoint(origin);
  const destinationKey = serializeEndpoint(destination);

  useEffect(() => {
    const clearOverlays = () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      markersRef.current.forEach((m) => {
        if (m) m.map = null;
      });
      markersRef.current = [];
    };

    if (!originKey || !destinationKey) {
      clearOverlays();
      lastFetchedKeyRef.current = null;
      inFlightRef.current = null;
      onSummaryRef.current?.(null);
      onStatusChangeRef.current?.({ loading: false, error: '' });
      return;
    }

    if (!routesLib || !map) {
      return;
    }

    const requestKey = `${originKey}->${destinationKey}:${travelMode}`;
    if (lastFetchedKeyRef.current === requestKey) {
      polylinesRef.current.forEach((p) => {
        if (p.getMap() !== map) p.setMap(map);
      });
      return;
    }

    let cancelled = false;
    const reusesInFlight = inFlightRef.current?.key === requestKey;
    let activePromise;

    if (reusesInFlight && inFlightRef.current) {
      activePromise = inFlightRef.current.promise;
    } else {
      clearOverlays();
      lastFetchedKeyRef.current = null;

      const request = {
        origin: originRef.current,
        destination: destinationRef.current,
        travelMode,
        fields: ['path', 'distanceMeters', 'durationMillis', 'viewport', 'legs'],
      };

      activePromise = routesLib.Route.computeRoutes(request);
      inFlightRef.current = { key: requestKey, promise: activePromise };
    }

    onStatusChangeRef.current?.({ loading: true, error: '' });

    activePromise
      .then(async ({ routes }) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;

        if (!routes || routes.length === 0) {
          onSummaryRef.current?.(null);
          onStatusChangeRef.current?.({
            loading: false,
            error: 'No route could be found between these locations.',
          });
          return;
        }

        const primaryRoute = routes[0];
        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline) => {
          polyline.setOptions({
            strokeColor: '#d97706',
            strokeOpacity: 0.92,
            strokeWeight: 6,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (typeof primaryRoute.createWaypointAdvancedMarkers === 'function') {
          try {
            const waypointMarkers = await primaryRoute.createWaypointAdvancedMarkers({ map });
            if (cancelled) {
              waypointMarkers.forEach((m) => {
                if (m) m.map = null;
              });
              return;
            }
            markersRef.current = waypointMarkers;
          } catch {
            // Destination AdvancedMarker fallback remains visible if needed
          }
        }

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport, 48);
        }

        const legSteps =
          primaryRoute.legs?.[0]?.steps
            ?.map((step) => ({
              instruction:
                step?.navigationInstruction?.instructions ||
                step?.instructions ||
                '',
              distanceMeters: step?.distanceMeters || 0,
            }))
            .filter((s) => s.instruction) || [];

        onSummaryRef.current?.({
          distanceMeters: primaryRoute.distanceMeters ?? 0,
          durationMillis: primaryRoute.durationMillis ?? 0,
          steps: legSteps,
        });
        onStatusChangeRef.current?.({ loading: false, error: '' });
      })
      .catch((err) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;

        const message = err instanceof Error ? err.message : String(err || '');
        if (/RESOURCE_EXHAUSTED|OVER_QUERY_LIMIT|QuotaExceeded|429/i.test(message)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }

        onSummaryRef.current?.(null);
        onStatusChangeRef.current?.({
          loading: false,
          error:
            'Unable to compute route right now. You can still open turn-by-turn directions in Google Maps below.',
        });
      });

    return () => {
      cancelled = true;
    };
  }, [routesLib, map, originKey, destinationKey, travelMode]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      markersRef.current.forEach((m) => {
        if (m) m.map = null;
      });
      markersRef.current = [];
    };
  }, []);

  return null;
}

export function DirectionsModal({ open, onClose, destinationInfo }) {
  const [mounted, setMounted] = useState(false);
  const [travelMode, setTravelMode] = useState('DRIVING');
  const [originInput, setOriginInput] = useState('');
  const [activeOrigin, setActiveOrigin] = useState(null);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState('');
  const [routeSummary, setRouteSummary] = useState(null);
  const [routeStatus, setRouteStatus] = useState({ loading: false, error: '' });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) {
      setGeoError('');
      setRouteStatus({ loading: false, error: '' });
    }
  }, [open]);

  const hasValidCoords = Boolean(
    destinationInfo?.coordinates &&
      typeof destinationInfo.coordinates.lat === 'number' &&
      typeof destinationInfo.coordinates.lng === 'number' &&
      (destinationInfo.coordinates.lat !== 0 || destinationInfo.coordinates.lng !== 0)
  );

  const destinationEndpoint = useMemo(() => {
    if (hasValidCoords) {
      return {
        lat: destinationInfo.coordinates.lat,
        lng: destinationInfo.coordinates.lng,
      };
    }
    const text = [destinationInfo?.pickupAddress, destinationInfo?.neighborhood]
      .filter(Boolean)
      .join(', ')
      .trim();
    return text || null;
  }, [hasValidCoords, destinationInfo]);

  const destinationLabel = useMemo(() => {
    const parts = [destinationInfo?.pickupAddress, destinationInfo?.neighborhood].filter(Boolean);
    if (parts.length > 0) return parts.join(' · ');
    if (hasValidCoords) {
      return `${destinationInfo.coordinates.lat.toFixed(4)}, ${destinationInfo.coordinates.lng.toFixed(4)}`;
    }
    return 'Pickup location';
  }, [destinationInfo, hasValidCoords]);

  const defaultCenter = useMemo(() => {
    if (hasValidCoords) {
      return {
        lat: destinationInfo.coordinates.lat,
        lng: destinationInfo.coordinates.lng,
      };
    }
    return { lat: 37.7749, lng: -122.4194 };
  }, [hasValidCoords, destinationInfo]);

  const externalDirectionsUrl = useMemo(() => {
    const destParam = hasValidCoords
      ? `${destinationInfo.coordinates.lat},${destinationInfo.coordinates.lng}`
      : [destinationInfo?.pickupAddress, destinationInfo?.neighborhood]
          .filter(Boolean)
          .join(', ');
    const params = new URLSearchParams({ api: '1' });
    if (destParam) params.set('destination', destParam);
    const originParam = serializeEndpoint(activeOrigin);
    if (originParam) params.set('origin', originParam);
    const modeMap = { DRIVING: 'driving', WALKING: 'walking', BICYCLING: 'bicycling' };
    params.set('travelmode', modeMap[travelMode] || 'driving');
    return `https://www.google.com/maps/dir/?${params.toString()}`;
  }, [hasValidCoords, destinationInfo, activeOrigin, travelMode]);

  if (!open || !mounted || !destinationInfo) return null;

  const handleUseMyLocation = () => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      return;
    }
    setLocating(true);
    setGeoError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        };
        setActiveOrigin(coords);
        setOriginInput('My Current Location');
        setLocating(false);
      },
      (err) => {
        setGeoError(
          err.code === 1
            ? 'Location permission was denied. Enter a starting address instead.'
            : 'Unable to detect your location. Enter a starting address instead.'
        );
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  };

  const handleManualOriginSubmit = (e) => {
    e.preventDefault();
    const trimmed = originInput.trim();
    if (!trimmed || trimmed === 'My Current Location') return;
    setGeoError('');
    setActiveOrigin(trimmed);
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Directions to ${destinationInfo.title || 'pickup location'}`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-xl border border-border bg-background shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-border flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-primary font-medium">
              <Navigation className="w-3.5 h-3.5 shrink-0" />
              <span>Pickup Directions</span>
              {destinationInfo.pickupCode && (
                <span className="font-mono text-muted-foreground">
                  · Code {destinationInfo.pickupCode}
                </span>
              )}
            </div>
            <h2 className="font-display text-lg sm:text-xl font-semibold text-foreground truncate mt-0.5">
              {destinationInfo.title || 'Confirmed Pickup'}
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 shrink-0 text-primary" />
              <span className="truncate">{destinationLabel}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
            aria-label="Close directions"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <form onSubmit={handleManualOriginSubmit} className="flex-1 flex gap-2">
              <Input
                value={originInput}
                onChange={(e) => setOriginInput(e.target.value)}
                placeholder="Enter your starting address or city..."
                className="bg-input-background text-sm"
                aria-label="Starting location"
              />
              <Button type="submit" size="sm" variant="secondary" className="shrink-0">
                Route
              </Button>
            </form>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleUseMyLocation}
              disabled={locating}
              className="shrink-0 whitespace-nowrap"
            >
              <Crosshair className="w-4 h-4 mr-1.5" />
              {locating ? 'Locating...' : 'Use Current Location'}
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-muted">
              {TRAVEL_MODES.map((mode) => {
                const Icon = mode.icon;
                const active = travelMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setTravelMode(mode.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      active
                        ? 'bg-background text-foreground shadow-xs'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{mode.label}</span>
                  </button>
                );
              })}
            </div>

            {routeSummary && (
              <div className="flex items-center gap-4 text-sm">
                <span className="inline-flex items-center gap-1.5 font-mono font-medium tabular-nums text-foreground">
                  <RouteIcon className="w-4 h-4 text-primary" />
                  {formatDistanceMiles(routeSummary.distanceMeters)}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono font-medium tabular-nums text-foreground">
                  <Clock className="w-4 h-4 text-primary" />
                  {formatDuration(routeSummary.durationMillis)}
                </span>
              </div>
            )}
          </div>

          {geoError && (
            <p className="text-xs text-destructive flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{geoError}</span>
            </p>
          )}

          {routeStatus.error && (
            <p className="text-xs text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{routeStatus.error}</span>
            </p>
          )}

          <div className="relative h-[320px] sm:h-[360px] w-full rounded-xl overflow-hidden border border-border bg-muted">
            {GOOGLE_MAPS_API_KEY && destinationEndpoint ? (
              <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
                <GoogleMap
                  defaultCenter={defaultCenter}
                  defaultZoom={14}
                  mapId="DEMO_MAP_ID"
                  gestureHandling="greedy"
                  fullscreenControl={false}
                  streetViewControl={false}
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                  className="w-full h-full"
                >
                  {!routeSummary && hasValidCoords && (
                    <AdvancedMarker
                      position={defaultCenter}
                      title={destinationInfo.title || 'Pickup Location'}
                    />
                  )}
                  <RouteLayer
                    origin={activeOrigin}
                    destination={destinationEndpoint}
                    travelMode={travelMode}
                    onSummary={setRouteSummary}
                    onStatusChange={setRouteStatus}
                  />
                </GoogleMap>
              </APIProvider>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-6 text-center space-y-2">
                <MapPin className="w-8 h-8 text-muted-foreground" />
                <p className="text-sm font-medium text-foreground">
                  {destinationLabel}
                </p>
                <p className="text-xs text-muted-foreground max-w-sm">
                  Use the button below to launch turn-by-turn navigation directly in Google Maps.
                </p>
              </div>
            )}

            {routeStatus.loading && (
              <div className="absolute top-3 left-3 rounded-md bg-background/95 border border-border px-3 py-1.5 text-xs font-medium text-foreground shadow-sm">
                Calculating route...
              </div>
            )}
          </div>

          {!activeOrigin && (
            <p className="text-xs text-muted-foreground">
              Click <strong>Use Current Location</strong> or enter your starting address above to plot your live route on the map.
            </p>
          )}

          {routeSummary?.steps?.length > 0 && (
            <div className="rounded-lg border border-border bg-card p-3.5 space-y-2">
              <p className="text-xs font-semibold text-foreground">
                Turn-by-Turn Steps ({routeSummary.steps.length})
              </p>
              <ol className="space-y-1.5 max-h-40 overflow-y-auto pr-1 text-xs text-muted-foreground list-decimal list-inside">
                {routeSummary.steps.map((step, index) => (
                  <li key={`${index}-${step.instruction}`} className="leading-relaxed">
                    <span className="text-foreground">{step.instruction}</span>
                    {step.distanceMeters > 0 && (
                      <span className="ml-1.5 font-mono text-[11px] text-muted-foreground">
                        ({formatDistanceMiles(step.distanceMeters)})
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-border bg-muted/30 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <p className="text-[11px] text-muted-foreground">
            Interactive routes powered by Google Maps Platform.
          </p>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
            <Button asChild size="sm">
              <a
                href={externalDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open in Google Maps
                <ExternalLink className="w-3.5 h-3.5 ml-1.5" />
              </a>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
