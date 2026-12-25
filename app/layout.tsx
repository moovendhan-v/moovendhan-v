import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import './globals.css';
import Header from '@/components/header';
import CursorTrail from '@/components/cursor-trail';
import Analytics from '@/components/analytics';
import Reveal from '@/components/reveal';
import SmoothScroll from '@/components/smooth-scroll';
import { content } from '@/lib/content';
import { media } from '@/lib/media';

const { profile, socials } = content;
const icons = content.stack.flatMap((group) => group.items.map((item) => item.icon)).filter(Boolean);
const title = `${profile.name} · ${profile.role}`;
const description = `${profile.name}, ${profile.role} in ${profile.location}. ${profile.intro}`;

export const metadata: Metadata = {
  metadataBase: new URL(profile.url),
  title: { default: title, template: `%s · ${profile.name}` },
  description,
  authors: { url: profile.url, name: profile.name },
  alternates: { canonical: './' },
  icons: { icon: '/favicon.ico', shortcut: '/favicon-32x32.png', apple: '/apple-touch-icon.png' },
  openGraph: { siteName: profile.name, type: 'website', locale: 'en_IN', images: [{ url: '/og.jpg', width: 1200, height: 630, alt: title }] },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#060606' };

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  alternateName: 'CyberTechMind',
  image: new URL(media(profile.photo), profile.url).href,
  address: { '@type': 'PostalAddress', addressLocality: profile.location },
  knowsAbout: content.stack.flatMap((group) => group.items.map((item) => item.name)),
  jobTitle: profile.role,
  description,
  url: profile.url,
  sameAs: Object.values(socials),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body style={{ margin: 0 }}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
        <div className="frame">
          <Header />
          <main>{children}</main>
          <footer className="band">
            <Link href="/">{profile.name}</Link>
            <div>
              <Link href="/#gallery">Gallery</Link>
              <Link href="/#videos">YouTube</Link>
              <Link href="/#writing">Blog</Link>
              <Link href="/#contact">Contact</Link>
            </div>
          </footer>
        </div>
        <CursorTrail icons={icons} />
        <SmoothScroll />
        <Reveal />
        <Analytics />
      </body>
    </html>
  );
}
