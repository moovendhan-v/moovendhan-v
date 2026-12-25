'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import { stagger } from './ui';
import type { Content } from '@/lib/schema';

/** One tab per group, one card per technology. */
export default function Tech({ groups }: { groups: Content['stack'] }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (active + step + groups.length) % groups.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="tech" data-reveal>
      <div className="techTabs" role="tablist" aria-label="Technology groups" onKeyDown={onKey}>
        {groups.map((group, i) => (
          <button
            key={group.group}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            role="tab"
            id={`tab-${i}`}
            aria-selected={active === i}
            aria-controls={`panel-${i}`}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
          >
            <strong>{group.group}</strong>
            {group.summary && <span>{group.summary}</span>}
          </button>
        ))}
      </div>
      <div className="techPanels">
        {groups.map((group, i) => (
          <ul key={group.group} role="tabpanel" id={`panel-${i}`} aria-labelledby={`tab-${i}`} hidden={active !== i}>
            {group.items.map((item, j) => (
              <li key={item.name} className="glass enter" style={stagger(j)}>
                {item.icon ? <img src={item.icon} alt="" loading="lazy" /> : <i aria-hidden>{item.name[0]}</i>}
                {item.name}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
