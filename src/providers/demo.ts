import { DEMO_LOCATIONS } from '../data/demoLocations';
import type { ResolvedLocation } from '../types';
import { createEquirectangularViewer } from './panorama-viewer';
import { ImageryError, type ImageryProvider } from './types';

export const demoProvider: ImageryProvider = {
  id: 'demo',
  name: 'Demo 360° panoramas',
  shortName: 'Demo',
  tagline: 'Real 360° photography, bundled in',
  description:
    'Real equirectangular photographs from Wikimedia Commons. Fully playable without any API keys — no movement between panorama nodes.',
  requiresKey: false,
  configured: true,
  setupHint: 'Bundled with WORLDHOP. No setup needed.',
  attribution: 'Demo panorama credits shown in-game and in Settings.',
  getLocations: () => DEMO_LOCATIONS,
  resolve: async (location): Promise<ResolvedLocation> => {
    if (!location.panorama) {
      throw new ImageryError(`No demo panorama is available for ${location.place}.`);
    }
    return {
      location,
      providerId: 'demo',
      ref: { imageUrl: location.panorama.src },
      attribution: `© ${location.panorama.author} · ${location.panorama.license}`,
      sourceUrl: location.panorama.sourceUrl,
    };
  },
  createViewer: async ({ container, resolved, constraints, onReady, onError }) => {
    if (!resolved.ref.imageUrl) {
      throw new ImageryError('This demo location has no panorama image.');
    }
    return createEquirectangularViewer({
      container,
      imageUrl: resolved.ref.imageUrl,
      constraints,
      onReady,
      onError,
    });
  },
};
