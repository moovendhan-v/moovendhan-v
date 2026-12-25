'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Lenis, { type VirtualScrollData } from 'lenis';
import 'lenis/dist/lenis.css';

let lenis: Lenis | undefined;

/** How far a swipe or wheel must travel before it moves to another section. */
const THRESHOLD = 40;
const SAVED = 'smooth-scroll';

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
  // How far the current swipe has travelled towards the threshold.
  let pulled = 0;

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
      // Strict, so that a fast scroll never skips: nothing counts until the glide has finished, and
      // then only a new swipe (after a pause, or speeding up again, since a coasting trackpad only
      // slows down). Turning back is always allowed.
      const since = now - movedAt;
      const fresh =
        (dir !== held && size > 3) ||
        (since > 900 && (gap > 160 || size > strength * 1.5 + 8)) ||
        (since > 1500 && size >= strength && size >= 40);
      if (!fresh) {
        lastAt = now;
        strength = size;
        event.preventDefault();
        return false;
      }
      held = 0;
      pulled = 0;
    }
    if (gap > 200 || Math.sign(pulled) !== dir) pulled = 0;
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
      pulled += deltaY;
      if (Math.abs(pulled) < THRESHOLD) {
        event.preventDefault();
        return false;
      }
    }
    pulled = 0;
    held = dir;
    movedAt = now;
    event.preventDefault();
    lenis.scrollTo(target, { duration: 1, easing: ease });
    return false;
  };
}

/**
 * Eases wheel and trackpad scrolling, with a switch that remembers the visitor's choice. Touch keeps
 * the phone's own momentum; reduced motion turns it off.
 */
export default function SmoothScroll() {
  // The admin is a tool with its own scrolling lists, so it scrolls natively.
  const admin = usePathname() === '/admin';
  // Unknown until the browser has been asked, so the switch never shows the wrong state.
  const [on, setOn] = useState<boolean | null>(null);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    try {
      setOn(localStorage.getItem(SAVED) !== 'off');
    } catch {
      setOn(true);
    }
  }, []);

  useEffect(() => {
    if (admin || !on) return;
    lenis = new Lenis({ autoRaf: true, lerp: 0.085, virtualScroll: sectionLock() });
    return () => {
      lenis?.destroy();
      lenis = undefined;
    };
  }, [admin, on]);

  if (admin || on === null) return null;
  const toggle = () => {
    setOn(!on);
    try {
      localStorage.setItem(SAVED, on ? 'off' : 'on');
    } catch {
      // Storage is blocked: the choice lasts until the page is closed.
    }
  };
  return (
    <button type="button" className="scrollToggle" aria-pressed={on} onClick={toggle}>
      <i aria-hidden /> Smooth scroll {on ? 'on' : 'off'}
    </button>
  );
}
