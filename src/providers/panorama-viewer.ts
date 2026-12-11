import type { ViewConstraints } from '../types';
import { isLiteMode } from '../lib/performance';
import type { ImageryHandle } from './types';

interface ViewerHandle extends ImageryHandle {
  setConstraints: (constraints: ViewConstraints) => void;
}

export interface PanoViewerArgs {
  container: HTMLElement;
  imageUrl: string;
  constraints: ViewConstraints;
  onReady: () => void;
  onError: (message: string) => void;
  attribution?: string;
}

/**
 * Shared equirectangular viewer used by the bundled demo panoramas and by the
 * keyless Panoramax/KartaView (and optional Mapillary) providers. Photo Sphere
 * Viewer is loaded on demand so it never slows down the main menu.
 */
export async function createEquirectangularViewer(
  args: PanoViewerArgs,
): Promise<ViewerHandle> {
  const { Viewer, SYSTEM } = await import('@photo-sphere-viewer/core');
  const { container, imageUrl, constraints, onReady, onError } = args;
  const lite = isLiteMode();

  // Phones at 3x DPR render ~9x the pixels of a 1x canvas. Capping the WebGL
  // pixel ratio and disabling antialiasing keeps panning responsive while the
  // image itself stays full resolution. SYSTEM.load() must run first, otherwise
  // the viewer resets the ratio from window.devicePixelRatio.
  if (lite) {
    SYSTEM.load();
    SYSTEM.pixelRatio = Math.min(SYSTEM.pixelRatio || 1, 1.5);
  }

  let settled = false;
  let viewer: InstanceType<typeof Viewer> | null = null;
  let timeout = 0;

  const fail = (message: string) => {
    if (settled) return;
    settled = true;
    window.clearTimeout(timeout);
    onError(message);
  };

  const succeed = () => {
    if (settled) return;
    settled = true;
    window.clearTimeout(timeout);
    onReady();
  };

  try {
    viewer = new Viewer({
      container,
      panorama: imageUrl,
      navbar: false,
      loadingTxt: '',
      keyboard: false,
      defaultYaw: 0,
      defaultPitch: 0,
      minFov: constraints.allowZoom ? 28 : 72,
      maxFov: constraints.allowZoom ? 92 : 72,
      defaultZoomLvl: constraints.allowZoom ? 50 : 0,
      mousewheel: constraints.allowZoom,
      mousemove: constraints.allowLook,
      touchmoveTwoFingers: false,
      moveSpeed: constraints.allowLook ? 1 : 0,
      zoomSpeed: constraints.allowZoom ? 1 : 0,
      moveInertia: lite ? 0.35 : 0.8,
      canvasBackground: '#07070c',
      rendererParameters: {
        alpha: false,
        antialias: !lite,
        powerPreference: lite ? 'low-power' : 'high-performance',
        preserveDrawingBuffer: false,
      },
    });

    viewer.addEventListener('ready', succeed, { once: true });
    viewer.addEventListener(
      'panorama-error',
      (event) => {
        const message =
          (event as unknown as { error?: { message?: string } }).error?.message ??
          'The panorama could not be loaded.';
        fail(message);
      },
      { once: true },
    );

    timeout = window.setTimeout(
      () => fail('The panorama took too long to load. Check your connection and try again.'),
      25000,
    );

    return {
      destroy: () => {
        window.clearTimeout(timeout);
        try {
          viewer?.destroy();
        } catch {
          // Viewer may already be destroyed during fast unmounts.
        }
        viewer = null;
      },
      setConstraints: (next: ViewConstraints) => {
        try {
          viewer?.setOptions({
            mousemove: next.allowLook,
            mousewheel: next.allowZoom,
            moveSpeed: next.allowLook ? 1 : 0,
            zoomSpeed: next.allowZoom ? 1 : 0,
            minFov: next.allowZoom ? 28 : 72,
            maxFov: next.allowZoom ? 92 : 72,
          });
        } catch {
          // Ignore updates after destroy.
        }
      },
    };
  } catch (error) {
    fail(error instanceof Error ? error.message : 'Could not start the panorama viewer.');
    throw error;
  }
}
