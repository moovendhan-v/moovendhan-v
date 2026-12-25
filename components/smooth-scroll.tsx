'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

let lenis: Lenis | undefined;

/** Glides to a section. Returns false when smooth scrolling is off, so the link can do its normal job. */
export function glideTo(id: string) {
  const target = document.getElementById(id);
  if (!lenis || !target) return false;
  const header = document.querySelector<HTMLElement>('.header')?.offsetHeight ?? 0;
  lenis.scrollTo(target, { offset: -header + (parseFloat(getComputedStyle(target).scrollMarginTop) || 0), duration: 1.3 });
  history.replaceState(history.state, '', `#${id}`);
  return true;
}

/** Eases wheel and trackpad scrolling. Touch keeps the phone's own momentum; reduced motion turns it off. */
export default function SmoothScroll() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    lenis = new Lenis({ autoRaf: true, lerp: 0.085 });
    return () => {
      lenis?.destroy();
      lenis = undefined;
    };
  }, []);
  return null;
}
