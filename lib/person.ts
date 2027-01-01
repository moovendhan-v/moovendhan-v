import { content } from './content';
import { media } from './media';

const { profile, socials, stack } = content;

export const NICKNAME = 'CyberTechMind';
export const description = `${profile.name} (${NICKNAME}), ${profile.role} in ${profile.location}. ${profile.intro}`;

const site = `${profile.url}/#website`;

/** Tells search engines which person this site is about, and which other profiles are the same person. */
export const person = {
  '@type': 'Person',
  '@id': `${profile.url}/#person`,
  name: profile.name,
  // Other ways people write the name when they search.
  alternateName: [...new Set([profile.name.split(' ')[0], NICKNAME, socials.github.split('/').pop()])],
  jobTitle: profile.role,
  description,
  image: new URL(media(profile.photo), profile.url).href,
  address: { '@type': 'PostalAddress', addressLocality: profile.location },
  knowsAbout: stack.flatMap((group) => group.items.map((item) => item.name)),
  url: profile.url,
  sameAs: Object.values(socials).map((url) => url.replace(/\/videos$/, '')),
};

export const website = { '@type': 'WebSite', '@id': site, name: profile.name, alternateName: NICKNAME, url: `${profile.url}/`, publisher: { '@id': person['@id'] } };

/** For the home page and the about page: each is a profile of this person. */
export const profilePage = { '@type': 'ProfilePage', url: `${profile.url}/`, isPartOf: { '@id': site }, mainEntity: person };
export const aboutPage = { ...profilePage, url: `${profile.url}/about` };
