[demo]: https://worldhop.netlify.app/

# WORLDHOP

WORLDHOP is a complete, playable geography-guessing game inspired by GeoGuessr. Explore 360° places, read the details, drop a pin on the map, and chase the perfect hop. Five rounds, 25,000 points, six ways to play.


### Phones use an automatic performance mode

On touch devices and low-power hardware WORLDHOP switches to a lighter, static theme so gameplay stays smooth. Desktops keep the full visual effects. Force either mode with `?perf=lite` or `?perf=full`.

Built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, Leaflet, Photo Sphere Viewer and LocalStorage. The app is frontend-only and deploys to Netlify. [LIVE DEMO][demo]

![WORLDHOP](https://img.shields.io/badge/WORLDHOP-guess%20the%20world-a78bfa) ![React](https://img.shields.io/badge/React-19-5eead4) ![TypeScript](https://img.shields.io/badge/TypeScript-5.9-60a5fa) ![Vite](https://img.shields.io/badge/Vite-8-facc15)

<img width="1310" height="1313" alt="image" src="https://github.com/user-attachments/assets/e759e297-94b2-4e49-94fb-fecb7969e051" />
<img width="3436" height="1311" alt="image" src="https://github.com/user-attachments/assets/dfe58cdf-c01a-4dc5-b530-a9c8970bea16" />


## Highlights

- **Six game modes** — Classic, No Move, NMPZ, Country Streak, Practice and a deterministic Daily Challenge.
- **Real 360° imagery** — Panoramax and KartaView work with no key, Mapillary is optional, and 14 bundled Wikimedia Commons panoramas remain as a demo fallback.
- **Playable out of the box** — no account, backend or API key required. Panoramax is the default provider; demo panoramas are clearly labelled and never presented as street-level coverage.
- **Full round loop** — exploring, pan/zoom, pin placement, confirmation, reveal, great-circle distance, animated score, next round.
- **Results and history** — 25,000-point summaries, average time, best/toughest rounds, a route map of every guess, share text, replay.
- **Progress that persists** — games, rounds, streaks, records per mode, achievements and the daily challenge in LocalStorage.
- **18 achievements**, trophy room, recent unlocks and toast notifications.
- **Polished interface** — dark glassmorphism, purple/teal accents, responsive layout, fullscreen map, reduced-motion support, Web Audio sound effects and mute.
- **Settings** — imagery provider, sound/volume, timer length or off, kilometres/miles, animations.
- **Country Streak without a server** — bundled Natural Earth boundaries + a point-in-polygon lookup, with ISO country matching.
- **No fake interactions** — every button, modal, map control and scoring path is wired up.

## Quick start

Requirements: **Node.js 20+** and npm.

```bash
npm install
npm run dev
```

Open the printed URL (default `http://localhost:5173`).

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server with HMR |
| `npm run build` | Type-check the project and create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Run TypeScript project references without building |

No `.env` file is required. WORLDHOP uses keyless Panoramax imagery by default and falls back to the bundled demo panoramas when you choose them.

## Game modes

| Mode | Rounds | Timer | Interaction |
| --- | --- | --- | --- |
| **Classic** | 5 | 2 min per round (configurable) | Move, pan, zoom |
| **No Move** | 5 | Timed | Pan and zoom, movement locked |
| **NMPZ** | 5 | Timed | No move, no pan, no zoom — one frozen view |
| **Country Streak** | Endless | Untimed | Guess the right country; one miss ends the run |
| **Practice** | Endless | Untimed | Finish whenever you want |
| **Daily Challenge** | 5 | Timed | Same locations for everyone, refreshed at 00:00 UTC |

Each round is worth up to **5,000 points**. Classic, No Move and NMPZ end at **25,000 points**. Country Streak and Practice are endless, with results only counting the rounds actually played.

### Scoring

Distances use the Haversine great-circle formula with Earth radius `6,371.0088 km`. Score decays exponentially:

```text
score = round(5000 × exp(-distanceKm / 1492.7))
```

The map shows the real location, the guess and a dashed line between them. Timeouts count as no guess and score zero. The final summary reports total score, total distance, average time, best round and toughest round.

### Daily Challenge

The queue is derived from a seed made from the **UTC date** and the active imagery provider. Everyone playing on the same day with the same provider gets the same five locations. Replays are allowed; the best daily score is kept. The daily streak advances once per completed UTC day.

## Imagery providers

WORLDHOP uses a provider abstraction (`src/providers/`) so the rest of the game does not depend on one vendor. Every provider returns a real equirectangular image and, where the source supports it, previous/next links for sequence movement.

| Provider | Key | Movement | Notes |
| --- | --- | --- | --- |
| **Panoramax** (default) | None | Yes, along captured sequences | Free, federated 360° catalogue using the public STAC search API |
| **KartaView** | None | Yes, along captured sequences | Free, crowd-sourced street imagery with a 500 m nearby search radius |
| **Mapillary** | `VITE_MAPILLARY_ACCESS_TOKEN` | Look around only | Optional Graph API adapter; 360° coverage varies by region |
| **Demo** | None | Look around only | 14 locally bundled equirectangular photos, clearly labelled |

### How real imagery is selected

- **Panoramax** searches a bounding box around each seed location for pictures with `field_of_view >= 300`, picks the nearest result, and reads the STAC `prev`/`next` item links for movement. The SD derivative is used in the viewer to keep loading fast.
- **KartaView** searches within 500 m (the API maximum), keeps only `SPHERE`/360° photos, loads the surrounding sequence and exposes the adjacent pictures as movement arrows.
- **Mapillary** searches nearby panoramas with `is_pano=true` through the Graph API. This adapter is intentionally look-around only.
- **Missing imagery** is handled gracefully: the game retries other locations, then shows a clear error with a retry button and a hint to switch provider. It never substitutes a static photo and pretends it is interactive street view.

Movement arrows appear only when the active photo has a neighbour and the mode allows movement (so No Move and NMPZ stay locked). Navigation never restarts the round timer, and the panorama attribution updates with every picture.

### Attribution and licensing

- Panoramax photos carry a per-photo licence and contributor credit from the STAC item (for example Licence Ouverte 2.0 or CC BY-SA). The in-game badge and the **Photo source** link show these.
- KartaView imagery is credited to **© Grab and KartaView Contributors** under CC BY-SA 4.0.
- Mapillary imagery is credited to **© Mapillary contributors** under CC BY-SA.

### Enabling Mapillary (optional)

1. Create a client access token in the [Mapillary dashboard](https://www.mapillary.com/dashboard/developers).
2. Add it to `.env.local`:

```bash
VITE_MAPILLARY_ACCESS_TOKEN=your_token_here
```

3. Restart the dev server. Coverage varies by region; the game retries failed lookups and falls back to a clear error if no imagery is found.

Panoramax and KartaView need no setup at all.

### Key safety

Vite embeds every `VITE_*` value in the client bundle. This is normal for browser-side map and imagery SDKs, but it means **no client token is truly secret**. Do not commit `.env.local`; the included `.gitignore` already excludes it. Use a Mapillary token with only the scopes you need. For a production app that must hide credentials, proxy the provider APIs through a backend.


## Demo photo credits

The demo panoramas are real 360° photographs from Wikimedia Commons, resized locally for web delivery. Each photo, author and licence is also shown in **Settings → Photo credits** and via the **Photo source** link during play.

| Location | Author | Licence | Source |
| --- | --- | --- | --- |
| Shinjuku Station, East Exit, Tokyo | nesnad | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:360_panorama_-_Japan_-_Shinjuku_Station_-_east_exit_-_Nov_1_2016.jpg) |
| Nakhon Sawan riverside | kasidetma | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Mapillary_(kasidetma)_2026-10-07_04H29M40S000_(1096360219472953_at_SrC4d7pb50NUAQjHDcgxL8)_taken_with_Arashi_Vision_insta360_x3.jpg) |
| Cape Town city centre | Discott | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:360_photograph_of_Zuma_Must_Fall_protests_in_Cape_Town.jpg) |
| Downtown Washington, DC | Ted Eytan | CC BY-SA 2.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:2017.02.18_Equirectangular_DC_People_and_Places_3780_(32132214284).jpg) |
| San Diego coast | Troy Sankey | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:San_Diego_Panorama_DSC_1985-DSC_1989.jpg) |
| Pine Bend Bluffs, Mississippi River | Tony Webster | CC BY 2.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Mississippi_River_Trail_-_Equirectangular_Panorama,_Minnesota_(Pine_Bend_Bluffs)_(27522421457).jpg) |
| Landschaftspark Duisburg-Nord | DerMische | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Landschaftspark-Duisburg-Nord_Hochofen_Panorama.jpg) |
| Cologne Cathedral | Maximilian Schönherr | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Cologne_Cathedral_at_Night_–_360°_panorama_from_high_up_–_June_2021.jpg) |
| Alameda Central, Mexico City | ProtoplasmaKid | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Panorama_esférico_de_la_Alameda_Central.jpg) |
| La Paz waterfront, Baja California Sur | ProtoplasmaKid | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Panorama_esférico_360_de_la_ciudad_de_La_Paz,_Baja_California,_Sur.jpg) |
| Limoilou, Quebec City | Wilfredo Rodríguez (Wilfredor) | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Spherical_panorama_of_a_snowbound_street_in_Limoilou.jpg) |
| Ternopil street | Vladimir Yaitskiy | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Тернопіль_-_Роздоріжжя_вулиць_Бродівської_та_Лукіяновича_(360_panorama)_-_panoramio.jpg) |
| Fivebough Wetlands | Bidgee | CC BY-SA 3.0 AU | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:360_degree_panorama_from_Wetlands_Walk_at_Fivebough_Wetlands.jpg) |
| Western Cape fynbos | Discott | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Fynbos_18_months_after_fire_-_360_degree_photo.jpg) |

Demo, Panoramax, KartaView and Mapillary imagery remains © their respective photographers and contributors under the licences shown in-game. Map tiles are © Esri (Esri, HERE, Garmin, © OpenStreetMap contributors, and the GIS user community), with an OpenStreetMap fallback.

## Architecture

```text
src/
  components/
    game/          Game screen, panorama viewport, Leaflet guess/results maps
    layout/        Top bar, ambient background
    menu/          Animated world map panel
    screens/       Menu, results, stats, achievements, settings
    ui/            Buttons, modals, toggles, counters, chips, logo
  context/         Settings, progress and toast providers
  data/           Modes, achievements, demo locations, seed locations
  hooks/          Game state machine, count-up, media query
  lib/            Scoring, geometry, seeded random, daily seed, progress,
                  countries, storage, settings, sharing, sound
  providers/      Panoramax, KartaView, Mapillary and demo adapters + shared viewer
  App.tsx         Screen routing and game completion
  types.ts        Shared domain types
```

Key design decisions:

- **Provider boundary** — each provider resolves a `Location` into imagery metadata and exposes capability flags (move/pan/zoom) plus a viewer factory.
- **Game state machine** — `useGame` owns loading → playing → revealing, the round timer, retries, scoring and finalisation.
- **Derived scoring** — distance and score are pure functions, easy to test and reuse in results.
- **Deterministic daily queue** — seeded shuffle from the UTC date, independent of the client clock after load.
- **Local-only progress** — versioned LocalStorage keys with defensive parsing and migrations; no backend, tracking or account.
- **No image fakery** — demo panoramas are loaded into a real 360° viewer with correct equirectangular projection; the app labels them as bundled samples.

## Data and persistence

- `worldhop.settings.v1` — provider, sound, volume, timer, units, animations.
- `worldhop.progress.v1` — stats, per-mode records, history, achievements, daily state.
- Clearing site data resets everything.

Progress is local to the browser. There are no accounts, network calls for scores, or hidden server state.

## Deploying to Netlify

The repository includes `netlify.toml` with:

- build command `npm run build`
- publish directory `dist`
- Node 22
- SPA redirect from `/*` to `/index.html`
- long-lived cache headers for hashed assets and panoramas

### Git-based deploy

1. Push the project to GitHub/GitLab/Bitbucket.
2. In Netlify, choose **Add new site → Import an existing project** and select the repository.
3. Netlify reads `netlify.toml`; no manual build settings are needed.
4. Add `VITE_MAPILLARY_ACCESS_TOKEN` under **Site configuration → Environment variables** only if you want the optional Mapillary adapter. Panoramax and KartaView need no configuration.
5. Deploy.

### CLI deploy

```bash
npm run build
npx netlify deploy --prod --dir=dist
```

Set `VITE_MAPILLARY_ACCESS_TOKEN` in the Netlify UI before building if you want Mapillary imagery; variables only present in your local `.env.local` are not uploaded. Panoramax and KartaView work without any environment variables.

## Testing notes

The production build and TypeScript project references pass:

```bash
npm run typecheck
npm run build
```

Manual browser checks covered the full round loop, reveal and scoring, results and route map, replay, share text, quit flow, timer expiry, all interaction constraints (including NMPZ's frozen view), Country Streak failure path, Daily Challenge determinism and best-score saving, settings persistence, achievements, audio mute, fullscreen map and desktop/narrow layouts.

## Known limitations

- Demo panoramas are single fixed viewpoints. That is intentional and clearly labelled; movement requires real sequence imagery from Panoramax or KartaView.
- Panoramax and KartaView coverage is community-contributed and can be missing or discontinuous. KartaView's public nearby endpoint is limited to a 500 m search radius.
- Mapillary coverage is community-contributed, requires a token, and this adapter is look-around only.
- Daily locations are deterministic per provider, so different providers can show different daily sets.
- Progress is per browser and per origin; there is no cloud sync.
- A Mapillary token embedded in a frontend bundle is visible to users. Restrict it and do not treat it as a secret.
- The basemap uses Esri's public Dark Gray Canvas tiles with an OpenStreetMap fallback, which is suitable for a demo but not guaranteed for high-traffic production use. For scale, use a tile provider account or self-host tiles.

## Third-party notices

WORLDHOP is an independent fan-made project and is not affiliated with GeoGuessr, Panoramax, KartaView, Mapillary or Wikimedia. All trademarks belong to their respective owners.

- [Panoramax](https://panoramax.fr/) — imagery under per-photo licences
- [KartaView](https://kartaview.org/) — © Grab and KartaView Contributors, CC BY-SA 4.0
- [Mapillary](https://www.mapillary.com/) — © Mapillary contributors, CC BY-SA

- [Leaflet](https://leafletjs.com/) — BSD-2-Clause
- [OpenStreetMap](https://www.openstreetmap.org/copyright) — ODbL data
- [Esri World Dark Gray basemap](https://www.arcgis.com/home/item.html?id=358ec1e175ea41c3bf5c68f0da11ae2b) — Esri, HERE, Garmin, OpenStreetMap contributors
- [Photo Sphere Viewer](https://photo-sphere-viewer.js.org/) — MIT
- [world-atlas](https://github.com/topojson/world-atlas) / Natural Earth — public domain boundaries
- [world-countries](https://github.com/mledoze/countries) — ODbL
- [Lucide](https://lucide.dev/) — ISC
- [Framer Motion](https://motion.dev/) — MIT

###### Made by wkg2673
