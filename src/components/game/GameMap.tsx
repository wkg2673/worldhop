import { useEffect, useRef } from 'react';
import * as L from 'leaflet';
import { Maximize2, Minimize2, MousePointerClick } from 'lucide-react';
import { isLiteMode } from '../../lib/performance';
import type { Guess, RoundResult } from '../../types';
import { cn } from '../../lib/utils';

const TILE_ATTRIBUTION =
  'Tiles &copy; <a href="https://www.esri.com/">Esri</a> — Esri, HERE, Garmin, ' +
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, ' +
  'and the GIS user community';
const BASE_TILE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}';
const LABEL_TILE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}';
const OSM_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

function addBasemap(map: L.Map): void {
  const base = L.tileLayer(BASE_TILE_URL, {
    attribution: TILE_ATTRIBUTION,
    maxZoom: 20,
  }).addTo(map);
  const labels = L.tileLayer(LABEL_TILE_URL, {
    maxZoom: 20,
    opacity: 0.9,
  }).addTo(map);

  // If the Esri public basemap is unavailable (blocked network, outage),
  // swap to OSM and apply the dark CSS treatment defined in index.css.
  let fallback = false;
  let failures = 0;
  base.on('tileerror', () => {
    failures += 1;
    if (fallback || failures < 3) return;
    fallback = true;
    map.removeLayer(base);
    map.removeLayer(labels);
    L.tileLayer(OSM_TILE_URL, {
      attribution: OSM_ATTRIBUTION,
      maxZoom: 20,
    }).addTo(map);
    map.getContainer().classList.add('worldhop-map-osm');
  });
}

function createBaseMap(container: HTMLElement): L.Map {
  const lite = isLiteMode();
  const map = L.map(container, {
    zoomControl: true,
    worldCopyJump: true,
    minZoom: 2,
    maxZoom: 18,
    zoomSnap: 0.5,
    wheelPxPerZoomLevel: 90,
    // Animated zoom/fade forces full tile-pane repaints; instant zoom is
    // noticeably smoother on phone GPUs.
    zoomAnimation: !lite,
    fadeAnimation: !lite,
    markerZoomAnimation: !lite,
  });
  addBasemap(map);
  map.setView([24, 8], 2);
  return map;
}

function guessIcon(): L.DivIcon {
  return L.divIcon({
    className: '',
    html: '<span class="guess-pin" aria-hidden="true"></span>',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

function actualIcon(): L.DivIcon {
  return L.divIcon({
    className: '',
    html:
      '<span class="actual-pin" aria-hidden="true">' +
      '<svg viewBox="0 0 24 24" fill="none">' +
      '<defs><linearGradient id="actual-pin-grad" x1="4" y1="2" x2="20" y2="22" gradientUnits="userSpaceOnUse">' +
      '<stop stop-color="#99f6e4"/><stop offset="1" stop-color="#14b8a6"/></linearGradient></defs>' +
      '<path d="M12 22s7.5-7.05 7.5-12.5S16.14 2 12 2 4.5 4.45 4.5 9.5 12 22 12 22Z" fill="url(#actual-pin-grad)" stroke="#052e2b" stroke-width="1.2"/>' +
      '<circle cx="12" cy="9.4" r="3.1" fill="#04211f"/>' +
      '</svg></span>',
    iconSize: [34, 34],
    iconAnchor: [17, 32],
  });
}

function resultGuessIcon(index: number): L.DivIcon {
  return L.divIcon({
    className: '',
    html: `<span class="result-pin">${index + 1}</span>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
}

function resultActualIcon(): L.DivIcon {
  return L.divIcon({
    className: '',
    html: '<span class="result-actual"></span>',
    iconSize: [12, 12],
    iconAnchor: [6, 6],
  });
}

interface GuessMapProps {
  guess: Guess | null;
  actual: { lat: number; lng: number } | null;
  revealed: boolean;
  interactive?: boolean;
  expanded: boolean;
  onToggleExpand: () => void;
  onGuess?: (guess: Guess) => void;
  className?: string;
}

export function GuessMap({
  guess,
  actual,
  revealed,
  interactive = true,
  expanded,
  onToggleExpand,
  onGuess,
  className,
}: GuessMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const guessMarkerRef = useRef<L.Marker | null>(null);
  const actualMarkerRef = useRef<L.Marker | null>(null);
  const lineRef = useRef<L.Polyline | null>(null);
  const onGuessRef = useRef(onGuess);
  onGuessRef.current = onGuess;
  const interactiveRef = useRef(interactive);
  interactiveRef.current = interactive;
  const guessRef = useRef(guess);
  guessRef.current = guess;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const map = createBaseMap(container);
    mapRef.current = map;

    map.on('click', (event: L.LeafletMouseEvent) => {
      if (!interactiveRef.current) return;
      onGuessRef.current?.({ lat: event.latlng.lat, lng: event.latlng.lng });
    });

    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
      guessMarkerRef.current = null;
      actualMarkerRef.current = null;
      lineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!guess) {
      guessMarkerRef.current?.remove();
      guessMarkerRef.current = null;
      return;
    }

    if (!guessMarkerRef.current) {
      const marker = L.marker([guess.lat, guess.lng], {
        icon: guessIcon(),
        draggable: true,
        keyboard: false,
        zIndexOffset: 500,
        autoPan: true,
      }).addTo(map);
      marker.on('dragend', () => {
        const position = marker.getLatLng();
        onGuessRef.current?.({ lat: position.lat, lng: position.lng });
      });
      guessMarkerRef.current = marker;
    } else {
      guessMarkerRef.current.setLatLng([guess.lat, guess.lng]);
    }
    guessMarkerRef.current.setOpacity(1);
    guessMarkerRef.current.dragging?.enable();
  }, [guess]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!revealed || !actual) {
      actualMarkerRef.current?.remove();
      actualMarkerRef.current = null;
      lineRef.current?.remove();
      lineRef.current = null;
      return;
    }

    if (!actualMarkerRef.current) {
      actualMarkerRef.current = L.marker([actual.lat, actual.lng], {
        icon: actualIcon(),
        keyboard: false,
        zIndexOffset: 700,
      }).addTo(map);
    } else {
      actualMarkerRef.current.setLatLng([actual.lat, actual.lng]);
    }

    lineRef.current?.remove();
    const points: L.LatLngExpression[] = [];
    if (guessRef.current) {
      points.push([guessRef.current.lat, guessRef.current.lng]);
    }
    points.push([actual.lat, actual.lng]);
    if (points.length === 2) {
      lineRef.current = L.polyline(points, {
        color: '#5eead4',
        weight: 2.4,
        opacity: 0.85,
        dashArray: '7 9',
        className: 'reveal-path',
      }).addTo(map);
    }

    if (guessRef.current) {
      const bounds = L.latLngBounds(points).pad(0.45);
      map.fitBounds(bounds, { maxZoom: 9, animate: true, duration: 0.8 });
    } else {
      map.setView([actual.lat, actual.lng], 6, { animate: true, duration: 0.8 });
    }

    guessMarkerRef.current?.dragging?.disable();
  }, [revealed, actual]);

  useEffect(() => {
    const timer = window.setTimeout(() => mapRef.current?.invalidateSize(), 260);
    return () => window.clearTimeout(timer);
  }, [expanded]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || revealed || guess) return;
    map.setView([24, 8], 2, { animate: false });
  }, [revealed, guess]);

  const showHint = interactive && !guess && !revealed;

  return (
    <div
      className={cn(
        'worldhop-map relative overflow-hidden',
        interactive && !revealed && 'worldhop-map-guess',
        className,
      )}
    >
      <div ref={containerRef} className="absolute inset-0" />

      <button
        type="button"
        onClick={onToggleExpand}
        className="absolute right-3 top-3 z-[500] grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-ink-900/80 text-white/60 backdrop-blur-xl transition hover:border-white/20 hover:text-white"
        aria-label={expanded ? 'Exit fullscreen map' : 'Fullscreen map'}
        title={expanded ? 'Exit fullscreen map' : 'Fullscreen map'}
      >
        {expanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
      </button>

      {showHint ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-[450] flex justify-center px-8">
          <span className="inline-flex animate-pulse items-center gap-1.5 rounded-full border border-white/10 bg-black/55 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/65 backdrop-blur-md">
            <MousePointerClick className="h-3.5 w-3.5 text-violet-300" />
            Tap to drop your pin
          </span>
        </div>
      ) : null}
    </div>
  );
}

export function ResultsMap({
  results,
  className,
}: {
  results: RoundResult[];
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const map = createBaseMap(container);

    const points: L.LatLngExpression[] = [];

    results.forEach((result, index) => {
      const actual: L.LatLngExpression = [result.location.lat, result.location.lng];
      points.push(actual);
      L.marker(actual, {
        icon: resultActualIcon(),
        keyboard: false,
        zIndexOffset: 400,
      })
        .addTo(map)
        .bindTooltip(
          `${result.location.place}, ${result.location.country}`,
          { direction: 'top', className: 'worldhop-tooltip' },
        );

      if (result.guess) {
        const guessed: L.LatLngExpression = [result.guess.lat, result.guess.lng];
        points.push(guessed);
        L.marker(guessed, {
          icon: resultGuessIcon(index),
          keyboard: false,
          zIndexOffset: 500,
        })
          .addTo(map)
          .bindTooltip(`Round ${index + 1} guess`, {
            direction: 'top',
            className: 'worldhop-tooltip',
          });
        L.polyline([guessed, actual], {
          color: '#a78bfa',
          weight: 1.6,
          opacity: 0.55,
          dashArray: '5 7',
        }).addTo(map);
      }
    });

    if (points.length) {
      map.fitBounds(L.latLngBounds(points).pad(0.2), { maxZoom: 4, animate: false });
    }

    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(container);

    return () => {
      observer.disconnect();
      map.remove();
    };
  }, [results]);

  return (
    <div className={cn('worldhop-map relative overflow-hidden', className)}>
      <div ref={containerRef} className="absolute inset-0" />
      <div className="pointer-events-none absolute bottom-3 left-3 z-[450] flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-black/55 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/55 backdrop-blur-md">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border-2 border-white bg-violet-400" />
          Your guess
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-teal-300" />
          Real location
        </span>
      </div>
    </div>
  );
}
