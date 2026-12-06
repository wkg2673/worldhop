import type { ProviderId } from '../types';
import { demoProvider } from './demo';
import { kartaviewProvider } from './kartaview';
import { mapillaryProvider } from './mapillary';
import { panoramaxProvider } from './panoramax';
import type { ImageryProvider } from './types';

export { mapillaryConfigured } from './mapillary';
export { ImageryError } from './types';
export type { ImageryProvider } from './types';

export const PROVIDERS: Record<ProviderId, ImageryProvider> = {
  demo: demoProvider,
  panoramax: panoramaxProvider,
  kartaview: kartaviewProvider,
  mapillary: mapillaryProvider,
};

/** Primary, secondary, optional token-based, then the bundled fallback. */
export const PROVIDER_LIST: ImageryProvider[] = [
  panoramaxProvider,
  kartaviewProvider,
  mapillaryProvider,
  demoProvider,
];

export function getProvider(id: ProviderId): ImageryProvider {
  return PROVIDERS[id] ?? demoProvider;
}

export function isProviderConfigured(id: ProviderId): boolean {
  return getProvider(id).configured;
}

export function isProviderId(value: string): value is ProviderId {
  return (
    value === 'demo' ||
    value === 'panoramax' ||
    value === 'kartaview' ||
    value === 'mapillary'
  );
}

export function defaultProviderId(): ProviderId {
  if (panoramaxProvider.configured) return 'panoramax';
  if (kartaviewProvider.configured) return 'kartaview';
  if (mapillaryProvider.configured) return 'mapillary';
  return 'demo';
}
