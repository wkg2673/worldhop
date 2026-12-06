export type ProviderId = 'demo' | 'panoramax' | 'kartaview' | 'mapillary';

export type MoveDirection = 'prev' | 'next';

export type GameMode = 'classic' | 'no-move' | 'nmpz' | 'streak' | 'practice' | 'daily';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface PanoramaCredit {
  src: string;
  author: string;
  license: string;
  sourceUrl: string;
  title: string;
}

export interface Location {
  id: string;
  place: string;
  region: string;
  country: string;
  countryCode: string;
  lat: number;
  lng: number;
  panorama?: PanoramaCredit;
}

export interface PanoLink {
  id: string;
  /** Provider-specific resource or token used to resolve the neighbour. */
  href: string;
  lat: number;
  lng: number;
  /** Direct image URL when the provider already knows it. */
  imageUrl?: string;
}

export interface ResolvedLocation {
  location: Location;
  providerId: ProviderId;
  ref: {
    panoId?: string;
    imageUrl?: string;
    prev?: PanoLink | null;
    next?: PanoLink | null;
  };
  attribution?: string;
  sourceUrl?: string;
}

export interface Guess {
  lat: number;
  lng: number;
}

export interface ViewConstraints {
  allowLook: boolean;
  allowZoom: boolean;
  allowMove: boolean;
}

export interface RoundResult {
  round: number;
  location: Location;
  guess: Guess | null;
  distanceKm: number | null;
  score: number;
  timeMs: number;
  timedOut: boolean;
  countryCorrect?: boolean;
  guessedCountry?: string | null;
}

export interface GameSession {
  id: string;
  mode: GameMode;
  providerId: ProviderId;
  startedAt: string;
  finishedAt: string;
  results: RoundResult[];
  totalScore: number;
  maxScore: number;
  totalDistanceKm: number;
  dailyDate?: string;
}

export interface GameSetup {
  mode: GameMode;
  providerId: ProviderId;
  rounds: number | null;
  timePerRound: number | null;
  constraints: ViewConstraints;
  queue: Location[];
  seed: string | null;
  dailyDate?: string;
}

export interface Stats {
  gamesPlayed: number;
  roundsPlayed: number;
  totalScore: number;
  totalDistanceKm: number;
  bestGameScore: number;
  bestRoundScore: number;
  perfectRounds: number;
  bullseyes: number;
  closeGuesses: number;
  perfectGames: number;
  bestStreak: number;
  dailyStreak: number;
  modesPlayed: GameMode[];
}

export interface HistoryEntry {
  id: string;
  date: string;
  mode: GameMode;
  providerId: ProviderId;
  score: number;
  maxScore: number;
  rounds: number;
  totalDistanceKm: number;
  bestRoundScore: number;
  worstRoundScore: number;
}

export interface DailyProgress {
  streak: number;
  lastCompletedDate: string | null;
  scores: Record<string, number>;
}

export interface ProgressData {
  stats: Stats;
  history: HistoryEntry[];
  achievements: Record<string, string>;
  daily: DailyProgress;
  recordedSessions: string[];
}

export type AchievementTier = 'bronze' | 'silver' | 'gold' | 'diamond';

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  tier: AchievementTier;
  target: number;
  metric: (progress: ProgressData) => number;
  unit?: string;
}

export interface Settings {
  provider: ProviderId;
  sound: boolean;
  volume: number;
  timer: boolean;
  timerSeconds: number;
  units: 'km' | 'mi';
  animations: boolean;
}

export interface ToastMessage {
  id: number;
  title: string;
  description?: string;
  tone?: 'default' | 'success' | 'error';
}
