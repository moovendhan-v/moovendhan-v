'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Fades in `[data-reveal]` elements as they are scrolled to. Only elements still below the screen are
 * hidden, so nothing flashes on load, and without JavaScript everything is simply visible.
 */
export default function Reveal() {
  const pathname = usePathname();
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // Also show what was jumped past.
          if (!entry.isIntersecting && entry.boundingClientRect.top > 0) continue;
          (entry.target as HTMLElement).dataset.state = 'in';
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px' }
    );
    const done = (e: AnimationEvent) => {
      const el = e.target as HTMLElement;
      if (e.animationName === 'rise') delete el.dataset.state;
    };
    const elements = document.querySelectorAll<HTMLElement>('[data-reveal]');
    for (const el of elements) {
      if (el.getBoundingClientRect().top < innerHeight) continue;
      el.dataset.state = 'out';
      observer.observe(el);
    }
    document.addEventListener('animationend', done);
    return () => {
      observer.disconnect();
      document.removeEventListener('animationend', done);
      elements.forEach((el) => delete el.dataset.state);
    };
  }, [pathname]);
  return null;
}
