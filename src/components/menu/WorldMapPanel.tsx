import { memo } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Navigation, Sparkles } from 'lucide-react';
import { COUNTRY_FEATURES } from '../../lib/countries';
import { isLiteMode } from '../../lib/performance';
import type { Geometry, MultiPolygon, Polygon } from 'geojson';
import { useSettings } from '../../context/SettingsContext';

const WIDTH = 1000;
const HEIGHT = 500;
const NORTH = 84;
const SOUTH = -58;

function project(lng: number, lat: number): [number, number] {
  const x = ((lng + 180) / 360) * WIDTH;
  const y = ((NORTH - lat) / (NORTH - SOUTH)) * HEIGHT;
  return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
}

function rings(geometry: Geometry): number[][][] {
  if (geometry.type === 'Polygon') return (geometry as Polygon).coordinates;
  if (geometry.type === 'MultiPolygon') {
    return (geometry as MultiPolygon).coordinates.flat();
  }
  return [];
}

function buildCountryPaths(): string[] {
  const paths: string[] = [];
  for (const feature of COUNTRY_FEATURES) {
    if (!feature.geometry) continue;
    const pieces: string[] = [];
    for (const ring of rings(feature.geometry)) {
      if (ring.length < 4) continue;
      const points = ring.map(([lng, lat]) => project(lng, lat));
      if (!points.length) continue;
      let d = `M${points[0][0]},${points[0][1]}`;
      for (let i = 1; i < points.length; i += 1) {
        d += `L${points[i][0]},${points[i][1]}`;
      }
      d += 'Z';
      pieces.push(d);
    }
    if (pieces.length) paths.push(pieces.join(''));
  }
  return paths;
}

const COUNTRY_PATHS = buildCountryPaths();

const CITY_POINTS: Array<{ name: string; lng: number; lat: number; tone: 'violet' | 'teal' }> = [
  { name: 'San Francisco', lng: -122.42, lat: 37.77, tone: 'violet' },
  { name: 'New York', lng: -74.01, lat: 40.71, tone: 'violet' },
  { name: 'London', lng: -0.13, lat: 51.51, tone: 'teal' },
  { name: 'Tokyo', lng: 139.7, lat: 35.68, tone: 'teal' },
  { name: 'Sydney', lng: 151.21, lat: -33.87, tone: 'teal' },
  { name: 'Cape Town', lng: 18.42, lat: -33.92, tone: 'violet' },
  { name: 'São Paulo', lng: -46.63, lat: -23.55, tone: 'teal' },
  { name: 'Reykjavík', lng: -21.94, lat: 64.15, tone: 'violet' },
];

const ROUTES: Array<[[number, number], [number, number]]> = [
  [
    [-122.42, 37.77],
    [139.7, 35.68],
  ],
  [
    [-74.01, 40.71],
    [-0.13, 51.51],
  ],
  [
    [18.42, -33.92],
    [151.21, -33.87],
  ],
  [
    [-46.63, -23.55],
    [-21.94, 64.15],
  ],
];

function arcPath(from: [number, number], to: [number, number]): string {
  const [x1, y1] = project(from[0], from[1]);
  const [x2, y2] = project(to[0], to[1]);
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  const distance = Math.hypot(x2 - x1, y2 - y1);
  const lift = Math.min(120, Math.max(20, distance * 0.24));
  return `M${x1},${y1}Q${midX},${midY - lift} ${x2},${y2}`;
}

export const WorldMapArt = memo(function WorldMapArt({
  className = '',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className={`world-map-art ${className}`.trim()}
      role="img"
      aria-label="Stylised world map with travel routes"
    >
      <defs>
        <linearGradient id="map-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#121026" />
          <stop offset="0.55" stopColor="#0a0d19" />
          <stop offset="1" stopColor="#071312" />
        </linearGradient>
        <linearGradient id="land-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8b5cf6" stopOpacity="0.28" />
          <stop offset="1" stopColor="#2dd4bf" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id="route-line" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a78bfa" />
          <stop offset="0.5" stopColor="#e879f9" />
          <stop offset="1" stopColor="#5eead4" />
        </linearGradient>
        <radialGradient id="map-vignette" cx="50%" cy="45%" r="65%">
          <stop offset="0.45" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#050509" stopOpacity="0.8" />
        </radialGradient>
        <filter id="dot-glow" x="-200%" y="-200%" width="400%" height="400%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect width={WIDTH} height={HEIGHT} fill="url(#map-bg)" />
      <g fill="url(#land-fill)" stroke="rgba(196,181,253,0.2)" strokeWidth="0.8">
        {COUNTRY_PATHS.map((d, index) => (
          <path key={index} d={d} />
        ))}
      </g>

      <g fill="none" stroke="url(#route-line)" strokeWidth="1.3" opacity="0.65">
        {ROUTES.map(([from, to], index) => (
          <path
            key={index}
            d={arcPath(from, to)}
            className="map-route"
            style={{ animationDelay: `${index * -2.4}s` }}
          />
        ))}
      </g>

      {CITY_POINTS.map((city) => {
        const [x, y] = project(city.lng, city.lat);
        const color = city.tone === 'teal' ? '#5eead4' : '#a78bfa';
        return (
          <g key={city.name}>
            <circle cx={x} cy={y} r="8" fill={color} opacity="0.1" />
            <circle className="map-dot" cx={x} cy={y} r="3" fill={color} filter="url(#dot-glow)" />
          </g>
        );
      })}

      <rect width={WIDTH} height={HEIGHT} fill="url(#map-vignette)" pointerEvents="none" />
    </svg>
  );
});

export function WorldMapPanel() {
  const { settings } = useSettings();
  const lite = isLiteMode();
  const animate = settings.animations && !lite;
  return (
    <motion.div
      initial={animate ? { opacity: 0, y: 24, rotateX: 4 } : false}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={animate ? { duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] } : { duration: 0 }}
      className="relative mx-auto w-full max-w-[640px] lg:max-w-none"
    >
      <div className="absolute -inset-8 rounded-full bg-violet-600/15 blur-3xl" aria-hidden="true" />
      <div className="glass noise relative overflow-hidden rounded-[2rem] p-2.5 shadow-[0_50px_120px_-50px_rgba(0,0,0,0.95)]">
        <div className="relative overflow-hidden rounded-[1.55rem] border border-white/[0.07]">
          <WorldMapArt className="h-auto w-full" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/70 via-transparent to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-300/60 to-transparent" />
          <div className="map-scan pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-teal-300/[0.07] to-transparent" />

          <div className="absolute left-4 top-4 flex items-center gap-2 rounded-xl border border-white/10 bg-black/35 px-3 py-2 backdrop-blur-xl">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-300 opacity-70" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-teal-300" />
            </span>
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/60">
              World online
            </span>
          </div>

          <div className="absolute bottom-4 left-4 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">
            <Navigation className="h-3.5 w-3.5 text-violet-300" />
            Every hop tells a story
          </div>
        </div>
      </div>

      <motion.div
        className="absolute -right-3 top-10 hidden rounded-2xl border border-teal-300/20 bg-ink-900/80 px-4 py-3 shadow-glow-teal backdrop-blur-2xl sm:block lg:-right-8"
        animate={animate ? { y: [0, -9, 0] } : undefined}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-teal-400/15 text-teal-300">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/40">
              Perfect hop
            </p>
            <p className="font-display text-sm font-semibold text-teal-200">+5,000 pts</p>
          </div>
        </div>
      </motion.div>

      <motion.div
        className="absolute -left-3 bottom-12 hidden rounded-2xl border border-violet-300/20 bg-ink-900/80 px-4 py-3 shadow-glow backdrop-blur-2xl sm:block lg:-left-10"
        animate={animate ? { y: [0, 8, 0] } : undefined}
        transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
      >
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-violet-400/15 text-violet-300">
            <MapPin className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/40">
              Now exploring
            </p>
            <p className="font-display text-sm font-semibold text-violet-100">
              Tokyo, Japan
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
