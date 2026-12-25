'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

const between = (a: number, b: number) => a + Math.random() * (b - a);

/** Small technology icons that follow the mouse. */
export default function CursorTrail({ icons }: { icons: string[] }) {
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
      box.replaceChildren();
    };
  }, [icons, off]);

  return <div className="particles" ref={layer} aria-hidden />;
}
