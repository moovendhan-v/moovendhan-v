import type { Metadata } from 'next';
import Link from 'next/link';
import { FiArrowUpRight } from 'react-icons/fi';
import JsonLd from '@/components/json-ld';
import { External, PageHeading } from '@/components/ui';
import { content } from '@/lib/content';
import { built, profiles, questions } from '@/lib/facts';
import { aboutPage, NICKNAME } from '@/lib/person';

const { profile, about } = content;

export const metadata: Metadata = {
  title: { absolute: `Who is ${profile.name}? ${profile.role}, ${NICKNAME}` },
  description: `${profile.name} (${NICKNAME}) is an ${profile.role} in ${profile.location}. See work, education, projects and official profiles.`,
  alternates: { canonical: '/about' },
};

export default function About() {
  return (
    <>
      <JsonLd data={aboutPage} />
      <PageHeading title={`About ${profile.name}`} info={`${profile.role} in ${profile.location}. Also known as ${NICKNAME}.`}>
        <Link className="btn" href="/contact">Contact</Link>
      </PageHeading>

      <section className="band section">
        <div className="about">
          <div className="story">{about.paragraphs.map((p) => <p key={p}>{p}</p>)}</div>
          <dl className="timeline glass">
            {about.timeline.map((item) => (
              <div key={item.title}>
                <dt>{item.title}<span>{item.detail}</span></dt>
                <dd>{item.period}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="band section">
        <div className="sectionHead"><h2>Built by {profile.name}</h2></div>
        <ul className="facts">
          {built.map((item) => (
            <li key={item.name}>
              <External href={item.href}>{item.name} <FiArrowUpRight /></External>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="band section">
        <div className="sectionHead"><h2>Questions and answers</h2></div>
        <div className="facts">
          {questions.map(({ q, a }) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}
        </div>
      </section>

      <section className="band section">
        <div className="sectionHead"><h2>Official profiles</h2></div>
        <div className="profiles">
          {profiles.map((p) => <External key={p.name} className="btn" rel="me noopener noreferrer" href={p.href}>{p.name} <FiArrowUpRight /></External>)}
        </div>
      </section>
    </>
  );
}
