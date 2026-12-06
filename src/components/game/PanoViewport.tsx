import { useEffect, useRef } from 'react';
import type { ResolvedLocation, ViewConstraints } from '../../types';
import type { ImageryHandle, ImageryProvider } from '../../providers/types';

interface PanoViewportProps {
  provider: ImageryProvider;
  resolved: ResolvedLocation;
  constraints: ViewConstraints;
  onReady: () => void;
  onError: (message: string) => void;
}

/**
 * Mounts the active imagery provider into a stable DOM node. The component is
 * keyed per panorama by the gameplay screen so each round gets a fresh viewer.
 */
export function PanoViewport({
  provider,
  resolved,
  constraints,
  onReady,
  onError,
}: PanoViewportProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const onReadyRef = useRef(onReady);
  const onErrorRef = useRef(onError);
  onReadyRef.current = onReady;
  onErrorRef.current = onError;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let handle: ImageryHandle | null = null;
    let cancelled = false;

    provider
      .createViewer({
        container,
        resolved,
        constraints,
        onReady: () => {
          if (!cancelled) onReadyRef.current();
        },
        onError: (message) => {
          if (!cancelled) onErrorRef.current(message);
        },
      })
      .then((created) => {
        if (cancelled) {
          created.destroy();
        } else {
          handle = created;
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          onErrorRef.current(
            error instanceof Error ? error.message : 'Could not start the panorama viewer.',
          );
        }
      });

    return () => {
      cancelled = true;
      handle?.destroy();
      handle = null;
    };
  }, [
    provider,
    resolved,
    constraints.allowLook,
    constraints.allowMove,
    constraints.allowZoom,
  ]);

  return <div ref={containerRef} className="worldhop-pano" />;
}
