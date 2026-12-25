'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

const between = (a: number, b: number) => a + Math.random() * (b - a);

/** Icons that follow the cursor, and a small burst of them wherever you click. */
export default function Playground({ icons }: { icons: string[] }) {
  const layer = useRef<HTMLDivElement>(null);
  const off = usePathname() === '/admin';

  useEffect(() => {
    const box = layer.current;
    if (off || !box || !icons.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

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

    // A burst from the point of the click: up and out, then falling a short way.
    const burst = (e: MouseEvent) => {
      // Keyboard "clicks" have no position, and typing areas are left alone.
      if (!e.detail || (e.target as Element).closest('input, textarea, select')) return;
      for (let i = 0; i < 12; i++) {
        const size = between(18, 30);
        const angle = (i / 12) * Math.PI * 2 + between(-0.25, 0.25);
        const reach = between(45, 100);
        const from = { x: e.clientX - size / 2, y: e.clientY - size / 2 };
        const out = { x: from.x + Math.cos(angle) * reach, y: from.y + Math.sin(angle) * reach - 25 };
        const spin = between(-140, 140);
        drop(
          size,
          [
            { transform: `translate(${from.x}px,${from.y}px) scale(.2) rotate(0deg)`, opacity: 1 },
            { transform: `translate(${out.x}px,${out.y}px) scale(1) rotate(${spin}deg)`, opacity: 1, offset: 0.55 },
            { transform: `translate(${out.x}px,${out.y + 55}px) scale(.7) rotate(${spin * 1.5}deg)`, opacity: 0 },
          ],
          { duration: between(650, 950), easing: 'cubic-bezier(.2,.7,.4,1)' }
        );
      }
    };
    // Capture, so a click that a component stops still bursts.
    addEventListener('click', burst, true);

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

    return () => {
      removeEventListener('pointermove', move);
      removeEventListener('click', burst, true);
      box.replaceChildren();
    };
  }, [icons, off]);

  return <div className="particles" ref={layer} aria-hidden />;
}
