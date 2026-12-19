'use client';

import { useEffect, useState } from 'react';
import { computeScrollProgress } from '@/lib/scrollSpy';

export function V3ScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      setProgress(
        computeScrollProgress(
          window.scrollY,
          window.innerHeight,
          document.documentElement.scrollHeight,
        ),
      );
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div
      className="fixed top-0 left-0 right-0 z-[60] h-[2.5px] pointer-events-none"
      aria-hidden="true"
    >
      <div
        className="h-full origin-left transition-transform duration-75"
        style={{
          transform: `scaleX(${progress})`,
          background: 'linear-gradient(90deg, var(--v3-primary) 0%, var(--v3-cyan) 55%, var(--v3-accent) 100%)',
        }}
      />
    </div>
  );
}
