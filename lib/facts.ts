import { content } from './content';
import { NICKNAME, person } from './person';

const { profile, socials, projects, about, stack } = content;
const first = profile.name.split(' ')[0];
const names = (group: RegExp, count: number) => stack.filter((g) => group.test(g.group)).flatMap((g) => g.items.map((i) => i.name)).slice(0, count).join(', ');

/** Apps that are not on the home page. The full list is on the about page and in /llms.txt. */
const apps = [
  ['Md2Magic', 'https://md2magic.cybertechmind.com/', 'A free and open source set of apps that turn one Markdown file into finished work.'],
  ['md2docs', 'https://md2docs.cybertechmind.com/', 'Markdown to Word and PDF.'],
  ['md2slides', 'https://md2slides.cybertechmind.com/', 'Markdown to slides, kept in GitHub.'],
  ['md2arch', 'https://md2arch.cybertechmind.com/', 'Architecture diagrams from text.'],
  ['md2db', 'https://md2db.cybertechmind.com/', 'Database docs and ER diagrams from SQL or DBML.'],
  ['md2api', 'https://md2api.cybertechmind.com/', 'API docs from OpenAPI and Swagger files.'],
  ['md2video', 'https://md2video.cybertechmind.com/', 'Markdown to video, made in the browser.'],
  ['md2image', 'https://md2image.cybertechmind.com/', 'Markdown to images and carousels for social media.'],
];
const known = new Set(apps.map(([name]) => name));
export const built = [...apps, ...projects.filter((p) => !known.has(p.name) && p.name !== NICKNAME).map((p) => [p.name, p.href, p.description])].map(([name, href, text]) => ({ name, href, text }));

export const profiles = [
  { name: 'Blog', href: socials.blog },
  { name: 'GitHub', href: socials.github },
  { name: 'LinkedIn', href: socials.linkedin },
  { name: 'YouTube', href: socials.youtube.replace(/\/videos$/, '') },
];

const job = about.timeline.find((t) => t.period.includes('Present'));

/** What people and AI tools ask about this person. The about page and /llms.txt give the same answers. */
export const questions = [
  { q: `Who is ${profile.name}?`, a: `${profile.name} is an ${profile.role} in ${profile.location}. ${first} builds cloud infrastructure, APIs and developer tools, and writes as ${NICKNAME}.` },
  ...(job ? [{ q: `Where does ${profile.name} work?`, a: `${profile.name} is a ${job.title} at ${job.detail}.` }] : []),
  { q: `What is ${NICKNAME}?`, a: `${NICKNAME} is the name of ${profile.name}'s blog and YouTube channel. The blog explains AWS, security and backend development in plain words.` },
  { q: `What has ${profile.name} built?`, a: `${first} builds Md2Magic, a free and open source set of apps that turn Markdown into documents, slides, architecture diagrams, database docs, API docs, videos and images. ${first} also builds TaskFlow, for projects, sprints, team chat and docs.` },
  { q: `Which technologies does ${profile.name} work with?`, a: `Cloud and DevOps: ${names(/devops/i, 6)}. AWS services such as ${names(/aws/i, 6)}. Backend and web: ${names(/backend/i, 9)}. Databases: ${names(/data/i, 5)}.` },
  { q: `How can I contact ${profile.name}?`, a: `Use the contact page at ${profile.url}/contact, or write to ${first} on LinkedIn.` },
  { q: `Is this the same person as other people named ${first}?`, a: `No. ${first} is a name that several people share, some of them university teachers. This site is about ${profile.name} the developer, known as ${NICKNAME} and as ${socials.github.split('/').pop()} on GitHub.` },
];

/** The facts as one Markdown file, for AI tools. */
export const llms = `# ${profile.name}

> ${person.description}

Also known as: ${person.alternateName.join(', ')}

${about.paragraphs.join('\n\n')}

## Official profiles

${[{ name: 'Website', href: `${profile.url}/` }, { name: 'About', href: `${profile.url}/about` }, ...profiles].map((p) => `- [${p.name}](${p.href})`).join('\n')}

## Work, education and certificates

${about.timeline.map((t) => `- ${t.title}, ${t.detail} (${t.period})`).join('\n')}

## Built by ${profile.name}

${built.map((b) => `- [${b.name}](${b.href}): ${b.text}`).join('\n')}

## Questions and answers

${questions.map(({ q, a }) => `### ${q}\n\n${a}`).join('\n\n')}
`;
