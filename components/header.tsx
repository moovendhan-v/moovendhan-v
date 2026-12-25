'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

/** The sections of the home page, in order, and the page that shows more of each. */
const sections = [
  { id: 'projects', label: 'Projects' },
  { id: 'about', label: 'About' },
  { id: 'technologies', label: 'Tech' },
  { id: 'videos', label: 'Videos', page: '/youtube' },
  { id: 'gallery', label: 'Gallery', page: '/gallery' },
  { id: 'writing', label: 'Blog', page: '/blogs' },
  { id: 'contact', label: 'Contact', page: '/contact' },
];

/** Scrolls to a section of this page. Returns false if it is not here, so the link can do its normal job. */
function glideTo(id: string) {
  const target = document.getElementById(id);
  if (!target) return false;
  target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  history.replaceState(history.state, '', `#${id}`);
  return true;
}

export default function Header() {
  const pathname = usePathname();
  const [active, setActive] = useState('');
  const nav = useRef<HTMLElement>(null);
  const pill = useRef<HTMLSpanElement>(null);

  // On the home page, follow the section being read.
  useEffect(() => {
    if (pathname !== '/') {
      setActive(sections.find((s) => s.page === pathname)?.id ?? '');
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = innerHeight * 0.4;
      let current = '';
      for (const { id } of sections) {
        if ((document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= line) current = id;
      }
      // The last section may be too short to reach the line.
      if (scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2) {
        current = sections[sections.length - 1].id;
      }
      setActive(current);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', schedule);
      removeEventListener('resize', schedule);
    };
  }, [pathname]);

  // Slide the highlight to the current link, and keep that link in view on narrow screens.
  useEffect(() => {
    const move = () => {
      const bar = nav.current;
      const mark = pill.current;
      if (!bar || !mark) return;
      const link = bar.querySelector<HTMLElement>('[aria-current]');
      mark.style.opacity = link ? '1' : '0';
      if (!link) return;
      mark.style.width = `${link.offsetWidth}px`;
      mark.style.transform = `translateX(${link.offsetLeft}px)`;
      // Scrolls the bar only; scrollIntoView would also move the page.
      bar.scrollTo({ left: link.offsetLeft - (bar.clientWidth - link.offsetWidth) / 2, behavior: 'smooth' });
    };
    move();
    addEventListener('resize', move);
    document.fonts?.ready.then(move);
    return () => removeEventListener('resize', move);
  }, [active]);

  return (
    <header className="band header">
      <Link href="/" aria-label="Moovendhan home" className="logo">MV</Link>
      <nav ref={nav} aria-label="Main">
        <span ref={pill} className="pill" aria-hidden />
        {sections.map(({ id, label }) => (
          <Link
            key={id}
            href={`/#${id}`}
            aria-current={active === id ? 'location' : undefined}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey) return;
              if (pathname === '/' && glideTo(id)) e.preventDefault();
            }}
          >
            {label}
          </Link>
        ))}
      </nav>
      <span className="progress" aria-hidden />
    </header>
  );
}
