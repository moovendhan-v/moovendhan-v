/** Describes the form. Each entry matches a key in content/site.json. */
export type Field =
  | { key: string; label: string; hint?: string; type: 'text' | 'textarea' | 'image' | 'paragraphs' }
  | { key: string; label: string; hint?: string; type: 'group'; fields: Field[] }
  | { key: string; label: string; hint?: string; type: 'list'; item: string; layout?: 'grid'; fields: Field[] };

const text = (key: string, label: string, hint?: string): Field => ({ key, label, hint, type: 'text' });
const long = (key: string, label: string, hint?: string): Field => ({ key, label, hint, type: 'textarea' });
const image = (key: string, label: string, hint?: string): Field => ({ key, label, hint, type: 'image' });

/** In the order the sections appear on the site. */
export const fields: Field[] = [
  { key: 'profile', label: 'Profile', hint: 'The top of the home page and your contact details.', type: 'group', fields: [
    text('name', 'Name'), text('role', 'Role'), long('intro', 'Intro'), text('location', 'Location'),
    text('email', 'Email'), text('url', 'Site address'), image('photo', 'Home photo'), image('contactPhoto', 'Contact photo'),
  ] },
  { key: 'projects', label: 'Projects', type: 'list', item: 'project', fields: [
    text('name', 'Name'), long('description', 'Description'), text('href', 'Link'), image('image', 'Cover image'),
  ] },
  { key: 'about', label: 'Who I am', type: 'group', fields: [
    image('image', 'Banner', 'Leave empty to hide it.'),
    { key: 'paragraphs', label: 'Text', hint: 'A blank line starts a new paragraph.', type: 'paragraphs' },
    { key: 'timeline', label: 'Work, education and certificates', type: 'list', item: 'entry', fields: [
      text('title', 'Title'), text('detail', 'Where'), text('period', 'When'),
    ] },
  ] },
  { key: 'stack', label: 'Technologies', hint: 'Each group is a tab on the site.', type: 'list', item: 'group', fields: [
    text('group', 'Group name'), long('summary', 'One line about this group'),
    { key: 'items', label: 'Technologies', type: 'list', item: 'technology', layout: 'grid', fields: [
      text('name', 'Name'), image('icon', 'Icon'),
    ] },
  ] },
  { key: 'videos', label: 'Videos', hint: 'The home page shows the first two.', type: 'list', item: 'video', fields: [
    text('url', 'YouTube link'), text('title', 'Title'), long('description', 'Description'),
    image('image', 'Cover image', 'Leave empty to use YouTube’s thumbnail.'),
  ] },
  { key: 'gallery', label: 'Gallery', hint: 'The home page shows the first nine photos.', type: 'group', fields: [
    { key: 'items', label: 'Photos', type: 'list', item: 'photo', layout: 'grid', fields: [
      image('image', 'Photo'), text('title', 'Caption'), text('alt', 'Description for screen readers'),
    ] },
    text('intro', 'Gallery page intro'), text('film', 'Short film file', 'Leave empty to hide the button.'),
  ] },
  { key: 'articles', label: 'Blog cards', hint: 'New posts appear by themselves. Edit a card to rename or re-picture one.', type: 'list', item: 'card', fields: [
    text('title', 'Title'), text('category', 'Topic'), text('href', 'Link'), image('image', 'Image'),
  ] },
  { key: 'socials', label: 'Links', type: 'group', fields: [
    text('github', 'GitHub'), text('linkedin', 'LinkedIn'), text('youtube', 'YouTube channel'), text('blog', 'Blog'),
  ] },
];
