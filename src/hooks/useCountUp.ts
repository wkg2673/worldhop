import { useEffect, useRef, useState } from 'react';

export function useCountUp(target: number, duration = 1000, enabled = true): number {
  const [value, setValue] = useState(enabled ? 0 : target);
  const currentRef = useRef(enabled ? 0 : target);

  useEffect(() => {
    if (!enabled) {
      currentRef.current = target;
      setValue(target);
      return;
    }
    const from = currentRef.current;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / Math.max(1, duration));
      const eased = 1 - (1 - progress) ** 4;
      const next = from + (target - from) * eased;
      currentRef.current = next;
      setValue(next);
      if (progress < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, enabled]);

  return value;
}
