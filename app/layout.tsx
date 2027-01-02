import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import './globals.css';
import Header from '@/components/header';
import Hacker from '@/components/hacker';
import SmoothScroll from '@/components/smooth-scroll';
import Analytics from '@/components/analytics';
import JsonLd from '@/components/json-ld';
import Reveal from '@/components/reveal';
import { content } from '@/lib/content';
import { description, person, website } from '@/lib/person';

const { profile, socials } = content;
const title = `${profile.name} · ${profile.role}`;

export const metadata: Metadata = {
  metadataBase: new URL(profile.url),
  title: { default: title, template: `%s · ${profile.name}` },
  description,
  authors: { url: profile.url, name: profile.name },
  alternates: { canonical: './' },
  icons: { icon: '/favicon.ico', shortcut: '/favicon-32x32.png', apple: '/apple-touch-icon.png' },
  openGraph: { siteName: profile.name, title, description, type: 'website', locale: 'en_IN', images: [{ url: '/og.jpg', width: 1200, height: 630, alt: title }] },
  twitter: { card: 'summary_large_image', title, description },
};

export const viewport: Viewport = { themeColor: '#060606' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body style={{ margin: 0 }}>
        <JsonLd data={{ '@graph': [website, person] }} />
        <div className="frame">
          <Header />
          <main>{children}</main>
          <footer className="band">
            <Link href="/">{profile.name}</Link>
            <div>
              <Link href="/about">About</Link>
              <Link href="/blogs">Blog</Link>
              <Link href="/youtube">YouTube</Link>
              <Link href="/gallery">Gallery</Link>
              <Link href="/contact">Contact</Link>
              <a href={socials.github} rel="me noopener noreferrer" target="_blank">GitHub</a>
              <a href={socials.linkedin} rel="me noopener noreferrer" target="_blank">LinkedIn</a>
            </div>
          </footer>
        </div>
        <Hacker />
        <SmoothScroll />
        <Reveal />
        <Analytics />
      </body>
    </html>
  );
}
