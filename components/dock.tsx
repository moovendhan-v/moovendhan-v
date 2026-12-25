'use client';

import { useRef, type CSSProperties, type PointerEvent } from 'react';
import type { Content } from '@/lib/schema';

const REACH = 130;

/** Technology icons that swell under the cursor, like the macOS Dock. */
export default function Dock({ items, ...panel }: { items: Content['stack'][number]['items'] } & React.ComponentProps<'ul'>) {
  const list = useRef<HTMLUListElement>(null);
  const frame = useRef(0);

  const magnify = (point: { x: number; y: number } | null) => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const ul = list.current;
      if (!ul) return;
      const box = ul.getBoundingClientRect();
      for (const li of ul.children as HTMLCollectionOf<HTMLLIElement>) {
        // offsetLeft and offsetTop ignore transforms, so growing never moves the measuring point.
        const dx = li.offsetLeft + li.offsetWidth / 2 - (point ? point.x - box.left : 0);
        const dy = li.offsetTop + li.offsetHeight / 2 - (point ? point.y - box.top : 0);
        const far = Math.hypot(dx, dy) / REACH;
        const near = point ? Math.exp(-far * far) : 0;
        // Neighbours step aside to make room.
        const push = point && far ? (30 * far * near) / (far * REACH) : 0;
        li.style.transform = near < 0.01 ? '' : `translate(${dx * push}px,${dy * push}px) scale(${1 + 0.6 * near})`;
        li.style.zIndex = String(Math.round(near * 10));
        li.classList.toggle('near', near > 0.8);
      }
    });
  };
  const follow = (e: PointerEvent) => {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) magnify({ x: e.clientX, y: e.clientY });
  };

  return (
    <ul {...panel} ref={list} onPointerMove={follow} onPointerDown={follow} onPointerLeave={() => magnify(null)} onPointerCancel={() => magnify(null)}>
      {items.map((item, i) => (
        <li key={item.name} style={{ '--i': i } as CSSProperties}>
          {item.icon ? <img src={item.icon} alt="" loading="lazy" /> : <i aria-hidden>{item.name[0]}</i>}
          <span>{item.name}</span>
        </li>
      ))}
    </ul>
  );
}
