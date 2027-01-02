import type { Metadata } from 'next';
import Contact from '@/components/contact';
import { content } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Contact',
  description: `Email ${content.profile.name}, ${content.profile.role}, about a project or question.`,
  alternates: { canonical: '/contact' },
};

export default function Page() {
  return <Contact as="h1" />;
}
