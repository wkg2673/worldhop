import type {
  Location,
  MoveDirection,
  ProviderId,
  ResolvedLocation,
  ViewConstraints,
} from '../types';

export interface CreateViewerArgs {
  container: HTMLElement;
  resolved: ResolvedLocation;
  constraints: ViewConstraints;
  onReady: () => void;
  onError: (message: string) => void;
}

export interface ImageryHandle {
  destroy: () => void;
}

export interface ImageryProvider {
  id: ProviderId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  requiresKey: boolean;
  configured: boolean;
  envKey?: string;
  setupUrl?: string;
  setupHint: string;
  attribution: string;
  getLocations: () => Location[];
  resolve: (location: Location, signal?: AbortSignal) => Promise<ResolvedLocation>;
  createViewer: (args: CreateViewerArgs) => Promise<ImageryHandle>;
  /**
   * Optional sequence navigation. Providers that expose neighbouring
   * panoramas implement this; the game shows arrows only when it is present
   * and the resolved location has a neighbour in that direction.
   */
  navigate?: (
    resolved: ResolvedLocation,
    direction: MoveDirection,
    signal?: AbortSignal,
  ) => Promise<ResolvedLocation | null>;
}

export class ImageryError extends Error {
  readonly code: string;
  constructor(message: string, code = 'imagery_unavailable') {
    super(message);
    this.name = 'ImageryError';
    this.code = code;
  }
}
