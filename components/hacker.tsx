'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

const GLYPHS = '01<>[]{}/\\$#&*=+;:_|ABCDEF';
const pick = (from: ArrayLike<string>) => from[Math.floor(Math.random() * from.length)];

/** Code rain behind the page. */
export default function Hacker() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const off = usePathname() === '/admin';

  useEffect(() => {
    const screen = canvas.current;
    const ink = screen?.getContext('2d');
    if (off || !screen || !ink || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const color = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
    const STEP = 20;
    let drops: number[] = [];
    const resize = () => {
      // Phones resize while scrolling as the address bar hides; only a new width restarts the rain.
      if (screen.width === innerWidth && screen.height >= innerHeight) return;
      screen.width = innerWidth;
      screen.height = innerHeight;
      drops = Array.from({ length: Math.ceil(innerWidth / STEP) }, () => Math.floor((Math.random() * -innerHeight) / STEP));
    };
    screen.width = 0;
    resize();
    addEventListener('resize', resize);

    // About 14 frames a second is enough for this look, and keeps scrolling smooth.
    let frame = 0;
    let drawn = 0;
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (now - drawn < 70) return;
      drawn = now;
      // Fade what is there, leaving the canvas see-through.
      ink.globalCompositeOperation = 'destination-out';
      ink.fillStyle = 'rgba(0,0,0,.12)';
      ink.fillRect(0, 0, screen.width, screen.height);
      ink.globalCompositeOperation = 'source-over';
      ink.fillStyle = color;
      ink.font = '14px ui-monospace, Menlo, Consolas, monospace';
      drops.forEach((row, column) => {
        if (row >= 0) ink.fillText(pick(GLYPHS), column * STEP, row * STEP);
        drops[column] = row * STEP > screen.height && Math.random() > 0.97 ? Math.floor(Math.random() * -30) : row + 1;
      });
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('resize', resize);
      ink.clearRect(0, 0, screen.width, screen.height);
    };
  }, [off]);

  return <canvas className="codeRain" ref={canvas} aria-hidden />;
}
