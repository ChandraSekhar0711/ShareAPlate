'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Crosshair,
  Globe,
  Map as MapIcon,
  Minus,
  Plus,
  ExternalLink,
} from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import {
  clampSearchRadiusKm,
  DEFAULT_SEARCH_RADIUS_KM,
} from '../constants/discoveryConfig';
import {
  calculateDistanceKm,
  formatDistanceKm,
} from '../utils/distanceCalculator';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildMarkerIcon(L, listing, isSelected) {
  const servings = Number(listing?.servings) || 1;
  const bg = isSelected ? '#b45309' : '#2e7d52';
  const ring = isSelected
    ? '0 0 0 5px rgba(180, 83, 9, 0.28)'
    : '0 2px 6px rgba(15, 23, 42, 0.28)';
  const scale = isSelected ? 'transform: scale(1.14);' : '';

  return L.divIcon({
    className: 'shareaplate-map-pin',
    html: `
      <div style="
        display:inline-flex;
        align-items:center;
        justify-content:center;
        min-width:30px;
        height:30px;
        padding:0 7px;
        border-radius:9999px;
        background:${bg};
        color:#ffffff;
        border:2px solid #ffffff;
        box-shadow:${ring};
        font-family:var(--font-ibm-plex-mono), ui-monospace, monospace;
        font-size:11px;
        font-weight:700;
        line-height:1;
        transition:transform 150ms ease, background 150ms ease;
        ${scale}
      ">${servings}</div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

function buildUserLocationIcon(L) {
  return L.divIcon({
    className: 'shareaplate-user-pin',
    html: `
      <div style="
        width:24px;
        height:24px;
        border-radius:9999px;
        background:rgba(16, 185, 129, 0.24);
        display:flex;
        align-items:center;
        justify-content:center;
      ">
        <div style="
          width:12px;
          height:12px;
          border-radius:9999px;
          background:#059669;
          border:2.5px solid #ffffff;
          box-shadow:0 1px 4px rgba(0,0,0,0.3);
        "></div>
      </div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

export function FoodMap({
  center,
  listings = [],
  radiusKm = DEFAULT_SEARCH_RADIUS_KM,
  selectedListing,
  onSelectListing,
  onOpenDetails,
  className = '',
}) {
  const effectiveRadiusKm = clampSearchRadiusKm(radiusKm);

  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const leafletRef = useRef(null);
  const layersRef = useRef({
    standard: null,
    satellite: null,
    satelliteLabels: null,
    circle: null,
    userMarker: null,
    markers: new Map(),
  });
  const fitStateRef = useRef({
    hasFit: false,
    center: null,
    radiusKm: effectiveRadiusKm,
  });
  const onSelectRef = useRef(onSelectListing);
  onSelectRef.current = onSelectListing;

  const [mapView, setMapView] = useState('standard');
  const [mapReady, setMapReady] = useState(false);

  const hasCenter =
    center &&
    typeof center.lat === 'number' &&
    typeof center.lng === 'number' &&
    !Number.isNaN(center.lat) &&
    !Number.isNaN(center.lng);

  const resolvedCenter = useMemo(() => {
    if (hasCenter) return center;
    const firstValid = listings.find(
      (item) =>
        typeof item?.coordinates?.lat === 'number' &&
        typeof item?.coordinates?.lng === 'number'
    );
    if (firstValid) {
      return {
        name: firstValid.neighborhood || 'Neighborhood Area',
        lat: firstValid.coordinates.lat,
        lng: firstValid.coordinates.lng,
      };
    }
    return { name: 'Waiting for GPS location', lat: 37.7749, lng: -122.4194 };
  }, [hasCenter, center, listings]);

  // Initialize Leaflet map client-side once.
  // Tapping empty map space NEVER alters the user's GPS location.
  useEffect(() => {
    let cancelled = false;
    let resizeObserver = null;

    async function initMap() {
      if (!containerRef.current || mapRef.current) return;
      const L = (await import('leaflet')).default;
      if (cancelled || !containerRef.current) return;

      leafletRef.current = L;

      const map = L.map(containerRef.current, {
        center: [resolvedCenter.lat, resolvedCenter.lng],
        zoom: 12,
        zoomControl: false,
        attributionControl: true,
      });

      const standardLayer = L.tileLayer(
        'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        {
          attribution: '&copy; OpenStreetMap',
          maxZoom: 19,
        }
      );

      const satelliteLayer = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{x}/{y}',
        {
          attribution: 'Imagery &copy; Esri',
          maxZoom: 19,
        }
      );

      const satelliteLabelsLayer = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{x}/{y}',
        {
          maxZoom: 19,
          opacity: 0.9,
        }
      );

      standardLayer.addTo(map);

      layersRef.current.standard = standardLayer;
      layersRef.current.satellite = satelliteLayer;
      layersRef.current.satelliteLabels = satelliteLabelsLayer;
      mapRef.current = map;
      setMapReady(true);

      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => {
          map.invalidateSize({ animate: false });
        });
        resizeObserver.observe(containerRef.current);
      }
    }

    const layers = layersRef.current;

    initMap();

    return () => {
      cancelled = true;
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      layers.circle = null;
      layers.userMarker = null;
      layers.markers.clear();
      fitStateRef.current = {
        hasFit: false,
        center: null,
        radiusKm: effectiveRadiusKm,
      };
      setMapReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Switch between Standard and Satellite tile layers
  useEffect(() => {
    const map = mapRef.current;
    const { standard, satellite, satelliteLabels } = layersRef.current;
    if (!mapReady || !map || !standard || !satellite) return;

    if (mapView === 'satellite') {
      if (map.hasLayer(standard)) map.removeLayer(standard);
      if (!map.hasLayer(satellite)) satellite.addTo(map);
      if (satelliteLabels && !map.hasLayer(satelliteLabels)) {
        satelliteLabels.addTo(map);
      }
    } else {
      if (map.hasLayer(satellite)) map.removeLayer(satellite);
      if (satelliteLabels && map.hasLayer(satelliteLabels)) {
        map.removeLayer(satelliteLabels);
      }
      if (!map.hasLayer(standard)) standard.addTo(map);
    }
  }, [mapView, mapReady]);

  // Keep user location marker and radius circle synchronized with latest GPS coordinates
  useEffect(() => {
    const map = mapRef.current;
    const L = leafletRef.current;
    if (!mapReady || !map || !L) return;

    if (!hasCenter) {
      if (layersRef.current.circle) {
        map.removeLayer(layersRef.current.circle);
        layersRef.current.circle = null;
      }
      if (layersRef.current.userMarker) {
        map.removeLayer(layersRef.current.userMarker);
        layersRef.current.userMarker = null;
      }
      fitStateRef.current.hasFit = false;
      map.setView([resolvedCenter.lat, resolvedCenter.lng], 12);
      return;
    }

    const latLng = [center.lat, center.lng];
    const radiusMeters = effectiveRadiusKm * 1000;
    const tooltipText = escapeHtml(center.name || 'Your GPS Location');

    if (layersRef.current.circle) {
      layersRef.current.circle.setLatLng(latLng);
      layersRef.current.circle.setRadius(radiusMeters);
    } else {
      layersRef.current.circle = L.circle(latLng, {
        radius: radiusMeters,
        color: '#2e7d52',
        fillColor: '#2e7d52',
        fillOpacity: 0.07,
        weight: 1.75,
        dashArray: '6 6',
      }).addTo(map);
    }

    if (layersRef.current.userMarker) {
      layersRef.current.userMarker.setLatLng(latLng);
      layersRef.current.userMarker.setTooltipContent(tooltipText);
    } else {
      layersRef.current.userMarker = L.marker(latLng, {
        icon: buildUserLocationIcon(L),
        interactive: true,
        zIndexOffset: 500,
      })
        .bindTooltip(tooltipText, {
          direction: 'top',
          offset: [0, -10],
        })
        .addTo(map);
    }

    const prevFit = fitStateRef.current;
    const movedSinceFit = prevFit.center
      ? calculateDistanceKm(prevFit.center, { lat: center.lat, lng: center.lng })
      : null;

    const shouldRefit =
      !prevFit.hasFit ||
      prevFit.radiusKm !== effectiveRadiusKm ||
      (movedSinceFit !== null && movedSinceFit >= 0.5);

    if (shouldRefit) {
      map.fitBounds(layersRef.current.circle.getBounds(), {
        padding: [24, 24],
        maxZoom: 13,
      });
      fitStateRef.current = {
        hasFit: true,
        center: { lat: center.lat, lng: center.lng },
        radiusKm: effectiveRadiusKm,
      };
    }
  }, [
    mapReady,
    hasCenter,
    center?.lat,
    center?.lng,
    center?.name,
    effectiveRadiusKm,
    resolvedCenter.lat,
    resolvedCenter.lng,
  ]);

  // Sync available food listing markers
  useEffect(() => {
    const map = mapRef.current;
    const L = leafletRef.current;
    if (!mapReady || !map || !L) return;

    const existing = layersRef.current.markers;
    existing.forEach((marker) => map.removeLayer(marker));
    existing.clear();

    listings.forEach((item) => {
      const coords = item?.coordinates;
      if (
        !coords ||
        typeof coords.lat !== 'number' ||
        typeof coords.lng !== 'number'
      ) {
        return;
      }

      const isSelected = selectedListing?.id === item.id;
      const marker = L.marker([coords.lat, coords.lng], {
        icon: buildMarkerIcon(L, item, isSelected),
        zIndexOffset: isSelected ? 900 : 100,
      });

      const distText =
        typeof item.distanceKm === 'number'
          ? ` · ${formatDistanceKm(item.distanceKm)}`
          : '';
      marker.bindTooltip(
        `<strong>${escapeHtml(item.title)}</strong>${escapeHtml(distText)}`,
        { direction: 'top', offset: [0, -14] }
      );

      marker.on('click', () => {
        onSelectRef.current?.(item);
      });

      marker.addTo(map);
      existing.set(item.id, marker);
    });
  }, [mapReady, listings, selectedListing?.id]);

  // Focus map smoothly when selectedListing changes without changing user GPS location
  useEffect(() => {
    const map = mapRef.current;
    if (!mapReady || !map || !selectedListing?.coordinates) return;
    const { lat, lng } = selectedListing.coordinates;
    if (typeof lat !== 'number' || typeof lng !== 'number') return;

    map.flyTo([lat, lng], Math.max(map.getZoom(), 14), {
      duration: 0.45,
    });
  }, [mapReady, selectedListing?.id, selectedListing?.coordinates]);

  const handleRecenter = () => {
    const map = mapRef.current;
    if (!map) return;
    if (layersRef.current.circle) {
      map.fitBounds(layersRef.current.circle.getBounds(), {
        padding: [24, 24],
        maxZoom: 13,
      });
    } else {
      map.setView([resolvedCenter.lat, resolvedCenter.lng], 12);
    }
  };

  return (
    <div
      className={`relative w-full h-[360px] sm:h-[440px] min-h-[360px] rounded-xl border border-border bg-card overflow-hidden select-none ${className}`}
    >
      <div
        ref={containerRef}
        className="w-full h-full z-0"
        style={{ width: '100%', height: '100%' }}
      />

      {/* Top-left location + GPS indicator */}
      <div className="absolute top-3 left-3 z-[1000] rounded-lg border border-border bg-background/95 backdrop-blur-xs px-2.5 py-1.5 text-xs flex items-center gap-2 max-w-[calc(100%-12rem)] shadow-xs pointer-events-none">
        <span
          className="w-2.5 h-2.5 rounded-full bg-emerald-600 shrink-0"
          aria-hidden="true"
        />
        <span className="font-medium text-foreground truncate">
          {resolvedCenter.name || 'Current GPS Location'}
        </span>
      </div>

      {/* Top-right view toggle & zoom controls */}
      <div className="absolute top-3 right-3 z-[1000] flex items-start gap-2">
        <div
          className="inline-flex items-center rounded-lg border border-border bg-background/95 backdrop-blur-xs p-0.5 shadow-xs"
          role="group"
          aria-label="Map view mode"
        >
          <button
            type="button"
            onClick={() => setMapView('standard')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
              mapView === 'standard'
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" />
            <span>Standard</span>
          </button>
          <button
            type="button"
            onClick={() => setMapView('satellite')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
              mapView === 'satellite'
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Satellite</span>
          </button>
        </div>

        <div className="flex flex-col rounded-lg border border-border bg-background/95 backdrop-blur-xs overflow-hidden shadow-xs">
          <button
            type="button"
            onClick={() => mapRef.current?.zoomIn()}
            className="w-8 h-8 flex items-center justify-center text-foreground hover:bg-muted border-b border-border"
            aria-label="Zoom in"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => mapRef.current?.zoomOut()}
            className="w-8 h-8 flex items-center justify-center text-foreground hover:bg-muted border-b border-border"
            aria-label="Zoom out"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRecenter}
            className="w-8 h-8 flex items-center justify-center text-foreground hover:bg-muted"
            aria-label={`Recenter map to ${effectiveRadiusKm} km radius`}
            title={`Recenter to ${effectiveRadiusKm} km radius`}
          >
            <Crosshair className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom status bar / selected item summary */}
      <div className="absolute bottom-3 left-3 right-3 z-[1000] rounded-lg border border-border bg-background/95 backdrop-blur-xs px-3 py-2 text-xs text-muted-foreground flex flex-wrap items-center justify-between gap-2 shadow-xs">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 min-w-0">
          <span className="font-mono tabular-nums text-foreground font-medium">
            {effectiveRadiusKm} km radius
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {listings.length} {listings.length === 1 ? 'listing' : 'listings'}
          </span>
          {selectedListing && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-foreground font-medium truncate max-w-[200px] sm:max-w-xs">
                {selectedListing.title} (
                {formatDistanceKm(selectedListing.distanceKm)})
              </span>
            </>
          )}
        </div>

        {selectedListing && onOpenDetails && (
          <button
            type="button"
            onClick={() => onOpenDetails(selectedListing)}
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline shrink-0"
          >
            <span>View Details</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
}
