'use client';

import { useState } from 'react';
import { FaYoutube } from 'react-icons/fa6';
import { media } from '@/lib/media';
import type { Content } from '@/lib/schema';

/** Handles youtu.be/ID, watch?v=ID, shorts/ID, live/ID and embed/ID links. */
function youtubeId(link: string) {
  const url = new URL(link);
  if (!/(^|\.)(youtube\.com|youtu\.be)$/.test(url.hostname)) return null;
  const id = url.searchParams.get('v') || url.pathname.split('/').filter(Boolean).pop() || '';
  return /^[\w-]{11}$/.test(id) ? id : null;
}

/** A thumbnail that turns into the YouTube player when pressed, so nothing loads from YouTube before that. */
export default function Player({ video }: { video: Content['videos'][number] }) {
  const [playing, setPlaying] = useState(false);
  const id = youtubeId(video.url);
  const cover = video.image ? media(video.image) : id && `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

  if (id && playing) {
    return (
      <div className="videoCover">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={video.title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    );
  }
  const inside = (
    <>
      {cover && <img src={cover} loading="lazy" alt="" />}
      <FaYoutube aria-hidden />
    </>
  );
  // A link that is not a single YouTube video opens in a new tab.
  return id ? (
    <button type="button" className="videoCover" aria-label={`Play ${video.title}`} onClick={() => setPlaying(true)}>
      {inside}
    </button>
  ) : (
    <a className="videoCover" href={video.url} target="_blank" rel="noopener noreferrer" aria-label={video.title}>
      {inside}
    </a>
  );
}
