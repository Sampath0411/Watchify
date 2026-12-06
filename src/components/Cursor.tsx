'use client';

import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export function Cursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const smoothX = useSpring(x, { stiffness: 700, damping: 40, mass: 0.25 });
  const smoothY = useSpring(y, { stiffness: 700, damping: 40, mass: 0.25 });
  const [label, setLabel] = useState('');
  const [visible, setVisible] = useState(false);
  const [fine, setFine] = useState(false);

  useEffect(() => {
    setFine(window.matchMedia('(pointer: fine)').matches);
    const move = (event: PointerEvent) => {
      x.set(event.clientX);
      y.set(event.clientY);
      setVisible(true);
      const target = event.target as HTMLElement | null;
      const interactive = target?.closest('[data-cursor], a, button, input, select, [role="button"]');
      setLabel(interactive ? interactive.getAttribute('data-cursor') || 'Open' : '');
    };
    const leave = () => setVisible(false);
    window.addEventListener('pointermove', move);
    document.addEventListener('mouseleave', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      document.removeEventListener('mouseleave', leave);
    };
  }, [x, y]);

  if (!fine) return null;

  return (
    <motion.div className="pointer-events-none fixed left-0 top-0 z-[9998]" style={{ x: smoothX, y: smoothY }}>
      <motion.div
        className="flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-black mix-blend-difference"
        animate={{ width: label ? 58 : 12, height: label ? 58 : 12, opacity: visible ? 1 : 0 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.span
          className="font-mono text-[10px] uppercase tracking-widest"
          animate={{ opacity: label ? 1 : 0, scale: label ? 1 : 0.6 }}
          transition={{ duration: 0.18 }}
        >
          {label || ''}
        </motion.span>
      </motion.div>
    </motion.div>
  );
}
