import type { Metadata } from 'next';
import { FiArrowUpRight } from 'react-icons/fi';
import { FeaturedVideo, VideoCards } from '@/components/cards';
import { External, PageHeading } from '@/components/ui';
import { content } from '@/lib/content';

export const metadata: Metadata = {
  title: 'YouTube',
  description: `Videos from ${content.profile.name}'s channel, CyberTechMind.`,
  alternates: { canonical: '/youtube' },
};

export default function YouTube() {
  const [first, ...more] = content.videos;
  return (
    <>
      <PageHeading title="YouTube" info="Videos from my channel.">
        <External className="btn" href={content.socials.youtube}>Visit channel <FiArrowUpRight /></External>
      </PageHeading>
      <section className="band section">
        {first && <FeaturedVideo video={first} />}
        {more.length > 0 && (
          <>
            <h2 className="more">More videos</h2>
            <VideoCards videos={more} />
          </>
        )}
      </section>
    </>
  );
}
