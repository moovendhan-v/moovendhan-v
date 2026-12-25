'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

const between = (a: number, b: number) => a + Math.random() * (b - a);

/** Icons that follow the cursor, and a button that rains the whole stack down the screen. */
export default function Playground({ icons }: { icons: string[] }) {
  const layer = useRef<HTMLDivElement>(null);
  const rain = useRef<(count: number) => void>(() => {});
  const off = usePathname() === '/admin';
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const box = layer.current;
    if (off || !box || !icons.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setReady(true);

    let turn = Math.floor(Math.random() * icons.length);
    const drop = (size: number, frames: Keyframe[], options: KeyframeAnimationOptions) => {
      if (box.childElementCount > 160) return;
      const img = document.createElement('img');
      // A step that shares no factor with most list sizes, so neighbours differ.
      img.src = icons[(turn += 5) % icons.length];
      img.alt = '';
      img.style.width = img.style.height = `${size}px`;
      box.appendChild(img);
      img.animate(frames, { fill: 'both', ...options }).onfinish = () => img.remove();
    };

    rain.current = (count) => {
      for (let i = 0; i < count; i++) {
        const size = between(28, 60);
        const x = between(0, innerWidth - size);
        const drift = between(-90, 90);
        const spin = between(-260, 260);
        drop(
          size,
          [
            { transform: `translate(${x}px,${-size * 2}px) rotate(0deg)`, opacity: 1 },
            { opacity: 1, offset: 0.8 },
            { transform: `translate(${x + drift}px,${innerHeight + size}px) rotate(${spin}deg)`, opacity: 0 },
          ],
          { duration: between(1700, 3200), delay: between(0, 900), easing: 'cubic-bezier(.35,.1,.7,1)' }
        );
      }
    };

    // The trail: one icon for every stretch the mouse travels.
    let last = { x: 0, y: 0 };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || Math.hypot(e.clientX - last.x, e.clientY - last.y) < 90) return;
      last = { x: e.clientX, y: e.clientY };
      // The tech list has its own effect under the cursor.
      if ((e.target as Element).closest('.tech')) return;
      const at = `translate(${e.clientX + 12}px,${e.clientY + 12}px)`;
      const to = `translate(${e.clientX + between(-20, 45)}px,${e.clientY + between(45, 90)}px)`;
      drop(
        24,
        [
          { transform: `${at} scale(.3) rotate(0deg)`, opacity: 0 },
          { opacity: 0.9, offset: 0.2 },
          { transform: `${to} scale(1) rotate(${between(-60, 60)}deg)`, opacity: 0 },
        ],
        { duration: 900, easing: 'ease-out' }
      );
    };
    addEventListener('pointermove', move, { passive: true });

    // A short welcome, once per visit.
    let welcome: ReturnType<typeof setTimeout> | undefined;
    if (!sessionStorage.getItem('welcomed')) {
      welcome = setTimeout(() => {
        sessionStorage.setItem('welcomed', '1');
        rain.current(26);
      }, 700);
    }

    return () => {
      removeEventListener('pointermove', move);
      clearTimeout(welcome);
      box.replaceChildren();
      setReady(false);
    };
  }, [icons, off]);

  return (
    <>
      <div className="particles" ref={layer} aria-hidden />
      {ready && (
        <button type="button" className="rain" onClick={() => rain.current(70)}>
          <span aria-hidden>✦</span> Rain my stack
        </button>
      )}
    </>
  );
}
