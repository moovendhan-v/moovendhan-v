'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Lenis, { type VirtualScrollData } from 'lenis';
import 'lenis/dist/lenis.css';

let lenis: Lenis | undefined;

const ease = (t: number) => 1 - (1 - t) ** 3;
const headerHeight = () => document.querySelector<HTMLElement>('.header')?.offsetHeight ?? 0;

/** Glides to a section. Returns false when smooth scrolling is off, so the link can do its normal job. */
export function glideTo(id: string) {
  const target = document.getElementById(id);
  if (!lenis || !target) return false;
  lenis.scrollTo(Math.round(target.getBoundingClientRect().top + scrollY - headerHeight()), { duration: 1.2 });
  history.replaceState(history.state, '', `#${id}`);
  return true;
}

/**
 * On a wide home page one swipe or wheel step moves one section, up or down. A section taller than
 * the screen scrolls to its edge first.
 */
function sectionLock() {
  const wide = matchMedia('(min-width:851px) and (min-height:600px)');
  // The swipe that last moved a section: its direction, strength and time.
  let held = 0;
  let strength = 0;
  let lastAt = 0;
  let movedAt = 0;

  return ({ deltaY, deltaX, event }: VirtualScrollData) => {
    if (event.type !== 'wheel' || !lenis) return true;
    if ((event.target as Element).closest('dialog')) return false;
    if (!wide.matches || !document.querySelector('.hero') || (event as WheelEvent).ctrlKey) return true;
    if (!deltaY || Math.abs(deltaY) < Math.abs(deltaX)) return true;

    const now = performance.now();
    const size = Math.abs(deltaY);
    const dir = Math.sign(deltaY);
    const gap = now - lastAt;
    if (held) {
      // A trackpad coasts after the fingers lift, always slowing down. Anything else is a new swipe:
      // a pause, the other direction, or a push that speeds up again.
      const fresh =
        gap > 160 ||
        (dir !== held && size > 3) ||
        (now - movedAt > 350 && size > strength * 1.5 + 8) ||
        (now - movedAt > 900 && size >= strength && size >= 40);
      if (!fresh) {
        lastAt = now;
        strength = size;
        event.preventDefault();
        return false;
      }
      held = 0;
    }
    lastAt = now;
    strength = size;

    const head = headerHeight();
    const tops = [...document.querySelectorAll('main > section')].map((s) =>
      Math.round(s.getBoundingClientRect().top + scrollY - head)
    );
    const bottom = document.documentElement.scrollHeight - innerHeight;
    // Where a section's own end meets the bottom of the screen.
    // A few spare pixels (mostly padding) are not worth a scroll of their own.
    const end = (i: number) => {
      if (i + 1 >= tops.length) return bottom;
      const spare = tops[i + 1] - innerHeight + head - tops[i];
      return spare > 80 ? tops[i] + spare : tops[i];
    };

    // Where the page is heading, so a new swipe during a glide counts from its destination.
    const at = Math.round(lenis.targetScroll);
    const i = Math.max(0, tops.findLastIndex((top) => top <= at + 2));
    const edge = dir > 0 ? end(i) : tops[i];
    let target: number;
    if (dir > 0 ? at < edge - 2 : at > edge + 2) {
      // Still inside a tall section: scroll smoothly, but stop at its edge.
      if (dir > 0 ? at + deltaY < edge : at + deltaY > edge) return true;
      target = edge;
    } else {
      if (dir > 0) target = i + 1 < tops.length ? tops[i + 1] : bottom;
      else target = i > 0 ? end(i - 1) : 0;
      if (Math.abs(target - at) < 3) return true;
    }
    held = dir;
    movedAt = now;
    event.preventDefault();
    lenis.scrollTo(target, { duration: 1, easing: ease });
    return false;
  };
}

/** Eases wheel and trackpad scrolling. Touch keeps the phone's own momentum; reduced motion turns it off. */
export default function SmoothScroll() {
  // The admin is a tool with its own scrolling lists, so it scrolls natively.
  const off = usePathname() === '/admin';
  useEffect(() => {
    if (off || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    lenis = new Lenis({ autoRaf: true, lerp: 0.085, virtualScroll: sectionLock() });
    return () => {
      lenis?.destroy();
      lenis = undefined;
    };
  }, [off]);
  return null;
}
