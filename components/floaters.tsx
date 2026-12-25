import type { CSSProperties } from 'react';
import type { Content } from '@/lib/schema';

/** A repeatable stand-in for Math.random, so the server and the browser draw the same thing. */
const random = (seed: number) => {
  const x = Math.sin(seed * 91.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Technology icons drifting up behind the page. Decoration only, drawn from the stack list. */
export default function Floaters({ groups }: { groups: Content['stack'] }) {
  const items = groups
    .flatMap((group) => group.items)
    .filter((item) => item.icon)
    .map((item, i) => ({ item, order: random(i + 1) }))
    .sort((a, b) => a.order - b.order)
    .slice(0, 24);
  return (
    <div className="floaters" aria-hidden>
      {items.map(({ item }, i) => {
        const time = 34 + random(i + 7) * 34;
        const style = {
          // One lane each, nudged, so they spread across the width instead of bunching.
          left: `${((i * 7) % items.length) * (96 / items.length) + random(i + 3) * 3}%`,
          animationDuration: `${time}s`,
          animationDelay: `${-random(i + 11) * time}s`,
          '--size': `${26 + Math.round(random(i + 17) * 28)}px`,
          '--sway': `${Math.round(random(i + 23) * 120 - 60)}px`,
          '--turn': `${Math.round(random(i + 29) * 50 - 25)}deg`,
        } as CSSProperties;
        return <img key={item.name} src={item.icon} alt="" loading="lazy" decoding="async" style={style} />;
      })}
    </div>
  );
}
