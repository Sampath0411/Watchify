'use client';

import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import type { MouseEvent, ReactNode } from 'react';

interface Overlay { x: number; y: number; active: boolean; key: number }

const TransitionContext = createContext<{ navigate: (href: string, event?: MouseEvent) => void } | null>(null);

export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [overlay, setOverlay] = useState<Overlay>({ x: 0, y: 0, active: false, key: 0 });
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const navigate = useCallback((href: string, event?: MouseEvent) => {
    if (href.startsWith('http') || href.startsWith('#') || href === '') return;
    const x = event?.clientX ?? window.innerWidth / 2;
    const y = event?.clientY ?? window.innerHeight / 2;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      router.push(href);
      return;
    }
    timers.current.forEach(clearTimeout);
    setOverlay({ x, y, active: true, key: Date.now() });
    timers.current = [
      setTimeout(() => router.push(href), 360),
      setTimeout(() => setOverlay((prev) => ({ ...prev, active: false })), 760),
    ];
  }, [router]);

  const size = typeof window === 'undefined'
    ? 100
    : Math.hypot(Math.max(overlay.x, window.innerWidth - overlay.x), Math.max(overlay.y, window.innerHeight - overlay.y)) * 2;

  return (
    <TransitionContext.Provider value={{ navigate }}>
      {children}
      <AnimatePresence>
        {overlay.active && (
          <motion.div
            key={overlay.key}
            className="fixed z-[9999] pointer-events-none bg-white dark:bg-black"
            style={{ left: overlay.x, top: overlay.y, width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2, borderRadius: '50%' }}
            initial={{ scale: 0, opacity: 1 }}
            animate={{ scale: [0, 1, 1], opacity: [1, 1, 0] }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ duration: 0.75, times: [0, 0.5, 1], ease: [0.22, 1, 0.36, 1] }}
          />
        )}
      </AnimatePresence>
    </TransitionContext.Provider>
  );
}

export function TransitionLink({
  href,
  children,
  className,
  onClick,
  ...rest
}: {
  href: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'onClick'>) {
  const context = useContext(TransitionContext);
  return (
    <a
      href={href}
      className={className}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
        event.preventDefault();
        onClick?.();
        if (context) context.navigate(href, event);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}

export function useNavigate() {
  const context = useContext(TransitionContext);
  return context?.navigate ?? ((href: string) => { window.location.href = href; });
}
