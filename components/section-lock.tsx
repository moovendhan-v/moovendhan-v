'use client';

import { useEffect } from 'react';

/**
 * One scroll, one section: each locks under the header. A section taller than the screen scrolls
 * to its end first. Only the mouse wheel and trackpad are handled; touch and keys scroll as usual.
 */
export default function SectionLock() {
  useEffect(() => {
    const wide = matchMedia('(min-width:851px) and (min-height:600px)');
    let busyUntil = 0;
    let lastWheel = 0;
    let jumped = false;

    const wheel = (e: WheelEvent) => {
      if (!wide.matches || e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      if ((e.target as Element).closest('dialog')) return;
      const now = performance.now();
      const quiet = now - lastWheel > 180;
      lastWheel = now;
      // A trackpad keeps sending events after the fingers lift: one gesture moves one section.
      if (jumped && (now < busyUntil || !quiet)) return e.preventDefault();
      jumped = false;

      const head = document.querySelector<HTMLElement>('.header')?.offsetHeight ?? 0;
      const tops = [...document.querySelectorAll('main > section')].map((s) =>
        Math.round(s.getBoundingClientRect().top + scrollY - head)
      );
      const bottom = document.documentElement.scrollHeight - innerHeight;
      // Where a section's own end meets the bottom of the screen.
      const end = (i: number) => (i + 1 < tops.length ? Math.max(tops[i], tops[i + 1] - innerHeight + head) : bottom);

      const down = e.deltaY > 0;
      const i = Math.max(0, tops.findLastIndex((top) => top <= scrollY + 2));
      const step = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;
      const edge = down ? end(i) : tops[i];
      let target: number;
      if (down ? scrollY < edge - 2 : scrollY > edge + 2) {
        // Still inside a tall section: scroll normally, but stop at its edge.
        if (down ? scrollY + step < edge : scrollY + step > edge) return;
        target = edge;
      } else {
        if (down) target = i + 1 < tops.length ? tops[i + 1] : bottom;
        else if (i === 0) return;
        else target = end(i - 1);
        if (Math.abs(target - scrollY) < 3) return;
      }
      e.preventDefault();
      jumped = true;
      busyUntil = now + 600;
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      scrollTo({ top: target, behavior: still ? 'auto' : 'smooth' });
    };

    addEventListener('wheel', wheel, { passive: false });
    return () => removeEventListener('wheel', wheel);
  }, []);
  return null;
}
