'use client';

import { useEffect } from 'react';

interface LensLike {
  destroy?: () => void;
  setTint?: (tint: string | null) => void;
}

/**
 * iOS-style liquid glass for the fixed chrome (nav pill + mobile tab bar).
 * Falls back silently to the CSS `.glass` treatment when WebGPU/WebGL or the
 * module itself is unavailable, and never runs under reduced-motion.
 */
export function LiquidGlass() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let cancelled = false;
    let instances: LensLike[] = [];
    let observer: MutationObserver | null = null;

    const applyTint = () => {
      const tint = document.documentElement.dataset.theme === 'light'
        ? 'rgba(255, 255, 255, 0.30)'
        : 'rgba(8, 10, 16, 0.30)';
      instances.forEach((lens) => {
        try { lens.setTint?.(tint); } catch { /* tint is cosmetic */ }
      });
    };

    import('liquid-gl')
      .then((mod) => {
        if (cancelled) return;
        const liquidGL = mod.default;
        if (typeof liquidGL !== 'function') return;
        const result = liquidGL({
          engine: 'auto',
          snapshot: 'body',
          target: '.liquid-glass',
          resolution: 1.5,
          zIndex: 200,
          refraction: 0.02,
          bevelDepth: 0.06,
          bevelWidth: 0.18,
          frost: 3,
          shadow: true,
          specular: true,
          reveal: 'fade',
          tilt: false,
          interaction: 'none',
        });
        instances = (Array.isArray(result) ? result : [result]) as LensLike[];
        applyTint();
        observer = new MutationObserver(applyTint);
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
        try { liquidGL.syncWith?.(); } catch { /* scroll sync is best-effort */ }
      })
      .catch(() => { /* CSS glass fallback stays in place */ });

    return () => {
      cancelled = true;
      observer?.disconnect();
      instances.forEach((lens) => {
        try { lens.destroy?.(); } catch { /* ignore */ }
      });
    };
  }, []);

  return null;
}
