import { content } from './content';
import { media } from './media';

const { profile, socials, about, stack } = content;

export const NICKNAME = 'CyberTechMind';
export const description = `${profile.name} (${NICKNAME}), ${profile.role} in ${profile.location}. ${profile.intro}`;

const siteUrl = `${profile.url.replace(/\/$/, '')}/`;
const site = `${siteUrl}#website`;
const city = profile.location.split(',')[0]?.trim();
const currentJob = about.timeline.find((t) => /present/i.test(t.period));
const degree = about.timeline.find((t) => /bachelor|master|university|college/i.test(`${t.title} ${t.detail}`));
const credentials = about.timeline.filter((t) => /certified/i.test(t.title));

/** Tells search engines which person this site is about, and which other profiles are the same person. */
export const person = {
  '@type': 'Person',
  '@id': `${siteUrl}#person`,
  name: profile.name,
  // Other ways people write the name when they search.
  alternateName: [...new Set([profile.name.split(' ')[0], NICKNAME, socials.github.split('/').pop()])],
  jobTitle: profile.role,
  description,
  image: new URL(media(profile.photo), siteUrl).href,
  address: { '@type': 'PostalAddress', addressLocality: city || profile.location, addressCountry: 'IN' },
  homeLocation: { '@type': 'Place', name: profile.location },
  ...(currentJob ? { worksFor: { '@type': 'Organization', name: currentJob.detail } } : {}),
  ...(degree ? { alumniOf: { '@type': 'CollegeOrUniversity', name: degree.detail } } : {}),
  ...(credentials.length
    ? {
        hasCredential: credentials.map((c) => ({
          '@type': 'EducationalOccupationalCredential',
          name: c.title,
          credentialCategory: 'certification',
          recognizedBy: { '@type': 'Organization', name: c.detail },
        })),
      }
    : {}),
  knowsAbout: stack.flatMap((group) => group.items.map((item) => item.name)),
  url: siteUrl,
  sameAs: Object.values(socials).map((url) => url.replace(/\/videos$/, '')),
};

export const website = { '@type': 'WebSite', '@id': site, name: profile.name, alternateName: NICKNAME, url: siteUrl, publisher: { '@id': person['@id'] } };

/** For the home page and the about page: each is a profile of this person (referenced by @id to avoid duplicating Person). */
export const profilePage = { '@type': 'ProfilePage', url: siteUrl, isPartOf: { '@id': site }, mainEntity: { '@id': person['@id'] } };
export const aboutPage = { ...profilePage, url: `${siteUrl}about` };
