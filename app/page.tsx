import type { Metadata } from 'next';
import Link from 'next/link';
import { FiArrowDown, FiArrowUpRight, FiMapPin } from 'react-icons/fi';
import { FaGithub, FaLinkedin } from 'react-icons/fa6';
import { ArticleRows, FeaturedVideo, VideoCards } from '@/components/cards';
import Contact from '@/components/contact';
import GalleryView from '@/components/gallery-view';
import JsonLd from '@/components/json-ld';
import Tech from '@/components/tech';
import { External, stagger } from '@/components/ui';
import { content } from '@/lib/content';
import { media } from '@/lib/media';
import { profilePage } from '@/lib/person';
import { getArticles } from '@/lib/posts';

export const revalidate = 3600;
export const metadata: Metadata = {
  alternates: { canonical: 'https://profile.cybertechmind.com/' },
};

/** How much of each collection the home page shows before "Explore more". */
const SHOWN = { videos: 2, photos: 9, posts: 3 };

export default async function Home() {
  const { profile, socials, projects, about, stack, videos, gallery } = content;
  const articles = await getArticles();

  return (
    <>
      <JsonLd data={profilePage} />
      <section className="hero band">
        <img className="portrait" alt={`${profile.name}, ${profile.role} in ${profile.location}`} src={media(profile.photo)} width={1697} height={927} fetchPriority="high" />
        <div className="intro enter">
          <div className="location"><FiMapPin /> {profile.location}</div>
          <h1>{profile.name}<em>.</em></h1>
          <p className="role">{profile.role}</p>
          <p className="summary">{profile.intro}</p>
          <div className="actions">
            <a className="btn" href="#projects">View projects <FiArrowDown /></a>
            <External href={socials.github} aria-label="GitHub"><FaGithub /></External>
            <External href={socials.linkedin} aria-label="LinkedIn"><FaLinkedin /></External>
          </div>
        </div>
      </section>

      <section className="band section" id="projects">
        <div className="block">
          <div className="sectionHead" data-reveal>
            <h2>Selected projects</h2>
            <External href={socials.github}>GitHub <FiArrowUpRight /></External>
          </div>
          <div className="cards">
            {projects.map((item, i) => (
              <External key={item.href} href={item.href} className="project glass" data-reveal style={stagger(i)}>
                <div className="cover"><img src={media(item.image)} alt="" loading="lazy" /></div>
                <div className="caption">
                  <h3>{item.name} <FiArrowUpRight /></h3>
                  <p>{item.description}</p>
                </div>
              </External>
            ))}
          </div>
        </div>
      </section>

      <section className="band section" id="about">
        <div className="block">
          <div className="sectionHead" data-reveal><h2>About {profile.name}</h2><Link href="/about">Read more <FiArrowUpRight /></Link></div>
          {about.image && (
            <img
              className="aboutBanner"
              data-reveal
              src={media(about.image)}
              alt="AWS Cloud: developer, DevOps, security and system design. www.cybertechmind.com"
              width={1584}
              height={396}
              loading="lazy"
            />
          )}
          <div className="about">
            <div className="story" data-reveal>{about.paragraphs.map((p) => <p key={p}>{p}</p>)}</div>
            <dl className="timeline glass" data-reveal style={stagger(2)}>
              {about.timeline.map((item) => (
                <div key={item.title}>
                  <dt>{item.title}<span>{item.detail}</span></dt>
                  <dd>{item.period}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="band section" id="technologies">
        <div className="block">
          <div className="sectionHead" data-reveal><h2>Technologies I master</h2></div>
          <Tech groups={stack} />
        </div>
      </section>

      {videos.length > 0 && (
        <section className="band section" id="videos">
          <div className="block">
            <div className="sectionHead" data-reveal>
              <h2>Videos</h2>
              {videos.length > SHOWN.videos ? (
                <Link href="/youtube">Explore more <FiArrowUpRight /></Link>
              ) : (
                <External href={socials.youtube}>Visit channel <FiArrowUpRight /></External>
              )}
            </div>
            {videos.length === 1 ? <FeaturedVideo video={videos[0]} /> : <VideoCards videos={videos.slice(0, SHOWN.videos)} />}
          </div>
        </section>
      )}

      <section className="band section" id="gallery">
        <div className="block">
          <GalleryView {...gallery} limit={SHOWN.photos} />
        </div>
      </section>

      <section className="band section" id="writing">
        <div className="block">
          <div className="sectionHead" data-reveal>
            <h2>Latest writing</h2>
            {articles.length > SHOWN.posts && <Link href="/blogs">Explore more <FiArrowUpRight /></Link>}
          </div>
          <ArticleRows articles={articles.slice(0, SHOWN.posts)} />
        </div>
      </section>

      <Contact />
    </>
  );
}
