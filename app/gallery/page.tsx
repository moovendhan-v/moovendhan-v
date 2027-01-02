import type { Metadata } from 'next';
import GalleryView from '@/components/gallery-view';
import { content } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Gallery',
  description: `Photos by and of ${content.profile.name}.`,
  alternates: { canonical: '/gallery' },
};

export default function Page() {
  return (
    <div className="band galleryPage">
      <GalleryView {...content.gallery} />
    </div>
  );
}
