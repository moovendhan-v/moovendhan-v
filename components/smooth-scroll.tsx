'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

let lenis: Lenis | undefined;

const SAVED = 'smooth-scroll';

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
    lenis = new Lenis({
      autoRaf: true,
      lerp: 0.085,
      // The photo viewer is a dialog: scrolling over it must not move the page behind.
      virtualScroll: ({ event }) => !(event.target as Element).closest?.('dialog'),
    });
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
