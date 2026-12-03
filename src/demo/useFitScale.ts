import { useLayoutEffect, useState, type RefObject } from "react";
import { STAGE_H, STAGE_W } from './Showcase';

/** Scales the fixed 1080×1350 artboard to fit its container. */
export function useFitScale(ref: RefObject<HTMLDivElement | null>, W = STAGE_W, H = STAGE_H) {
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      const w = el.clientWidth;
      const h = window.innerHeight - 96;
      setScale(Math.min(1, w / W, Math.max(0.42, h / H)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener('resize', fit);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, [ref, W, H]);
  return scale;
}

