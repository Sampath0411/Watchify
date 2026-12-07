'use client';

import { createContext, useCallback, useContext } from 'react';
import { useRouter } from 'next/navigation';
import type { MouseEvent, ReactNode } from 'react';

const TransitionContext = createContext<{ navigate: (href: string, event?: MouseEvent) => void } | null>(null);

export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();

  // Instant navigation — no circle-spread overlay.
  const navigate = useCallback((href: string, event?: MouseEvent) => {
    void event;
    if (href.startsWith('http') || href.startsWith('#') || href === '') return;
    router.push(href);
  }, [router]);

  return <TransitionContext.Provider value={{ navigate }}>{children}</TransitionContext.Provider>;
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
