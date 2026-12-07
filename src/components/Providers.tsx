'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { StoreProvider } from '@/lib/store';
import { TransitionProvider } from './Transition';
import { LiquidGlass } from './LiquidGlass';
import { OnboardingGate } from './OnboardingGate';

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.9 });
    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, []);

  return (
    <StoreProvider>
      <TransitionProvider>
        <LiquidGlass />
        <OnboardingGate />
        {children}
      </TransitionProvider>
    </StoreProvider>
  );
}
