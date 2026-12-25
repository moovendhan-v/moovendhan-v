'use client';

import Link from 'next/link';
import { FiArrowUpRight } from 'react-icons/fi';
import Gallery from './gallery';
import { PageHeading } from './ui';
import type { Content } from '@/lib/schema';

/** The gallery as its own page, or as a few photos on the home page when `limit` is set. */
export default function GalleryView({ intro, film, items, limit }: Content['gallery'] & { limit?: number }) {
  return (
    <Gallery
      film={film}
      items={items}
      limit={limit}
      head={(filmButton) =>
        limit ? (
          <div className="sectionHead" data-reveal>
            <h2>Gallery</h2>
            <div className="headActions">
              {filmButton}
              {items.length > limit && <Link href="/gallery">Explore more <FiArrowUpRight /></Link>}
            </div>
          </div>
        ) : (
          <PageHeading title="Gallery" info={intro}>{filmButton}</PageHeading>
        )
      }
    />
  );
}
