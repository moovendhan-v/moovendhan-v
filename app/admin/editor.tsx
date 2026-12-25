'use client';

import { useCallback, useEffect, useRef, useState, type DragEvent, type ReactNode } from 'react';
import {
  FiArrowDown, FiArrowUp, FiBookOpen, FiChevronDown, FiCpu, FiExternalLink, FiFolder, FiImage, FiInfo, FiLink,
  FiLogOut, FiPlus, FiTrash2, FiUpload, FiUser, FiYoutube,
} from 'react-icons/fi';
import { fields, type Field } from './fields';
import { media } from '@/lib/media';

type Data = Record<string, any>;
/** Edits are functions of the latest value, so a slow upload never overwrites what was typed meanwhile. */
type Change = (update: (current: any) => any) => void;
interface Upload { base64: string; preview: string }

/** Shrinks a photo in the browser, so the repository and the pages stay light. */
async function prepare(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1920 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  let url = canvas.toDataURL('image/webp', 0.84);
  // Some browsers cannot write WebP and hand back PNG instead.
  if (!url.startsWith('data:image/webp')) url = canvas.toDataURL('image/png');
  const ext = url.startsWith('data:image/webp') ? 'webp' : 'png';
  const name = file.name.replace(/\.[^.]*$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  return { path: `/uploads/${name || 'image'}-${Date.now().toString(36)}.${ext}`, base64: url.split(',')[1], preview: url };
}

export default function Editor({ login, repo, branch }: { login: string; repo: string; branch: string }) {
  const [content, setContent] = useState<Data | null>(null);
  const [status, setStatus] = useState<{ error?: boolean; text: string; url?: string }>({ text: 'Loading…' });
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const version = useRef('');
  const uploads = useRef(new Map<string, Upload>());
  const committed = useRef(new Set<string>());
  const [section, setSection] = useState(fields[0].key);

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/content');
    const data = (await res.json().catch(() => ({}))) as Data;
    if (!res.ok) return setStatus({ error: true, text: data.error || 'Could not load the content.' });
    version.current = data.version;
    setContent(data.content);
    setStatus({ text: '' });
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener('beforeunload', warn);
    return () => removeEventListener('beforeunload', warn);
  }, [dirty]);

  async function save() {
    setSaving(true);
    setStatus({ text: 'Saving to GitHub…' });
    // Only send images the content still uses.
    const json = JSON.stringify(content);
    const used = [...uploads.current].filter(
      ([path]) => !committed.current.has(path) && json.includes(`"${path}"`)
    );
    try {
      const res = await fetch('/api/admin/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ version: version.current, content, uploads: used.map(([path, u]) => ({ path, base64: u.base64 })) }),
      });
      const data = (await res.json().catch(() => ({}))) as Data;
      if (!res.ok) throw new Error(data.error || `Save failed (${res.status}).`);
      version.current = data.version;
      // Committed files are not sent again, but keep their previews:
      // they are not on the live site until it rebuilds.
      used.forEach(([path]) => committed.current.add(path));
      setDirty(false);
      setStatus({ text: 'Saved. The live site updates after it rebuilds, in a few minutes.', url: data.url });
    } catch (error) {
      setStatus({ error: true, text: error instanceof Error ? error.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    const shortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (dirty && !saving) save();
      }
    };
    addEventListener('keydown', shortcut);
    return () => removeEventListener('keydown', shortcut);
  });

  async function upload(file: File) {
    try {
      const { path, base64, preview } = await prepare(file);
      uploads.current.set(path, { base64, preview });
      return path;
    } catch {
      setStatus({ error: true, text: `Could not read ${file.name}. Use a JPG, PNG or WebP image.` });
      return null;
    }
  }

  const preview = (path: string) => uploads.current.get(path)?.preview ?? media(path);

  const render = (field: Field, value: any, change: Change, id: string): ReactNode => {
    if (field.type === 'group') {
      return (
        <div className="group" key={id}>
          {field.fields.map((f) =>
            render(f, value?.[f.key], (update) => change((old) => ({ ...old, [f.key]: update(old?.[f.key]) })), `${id}.${f.key}`)
          )}
        </div>
      );
    }
    if (field.type === 'list') {
      return <List key={id} id={id} field={field} items={value ?? []} change={change} render={render} preview={preview} upload={upload} />;
    }
    if (field.type === 'image') {
      return <ImageField key={id} field={field} value={value ?? ''} change={change} preview={preview} upload={upload} />;
    }
    const help = field.hint && <small>{field.hint}</small>;
    if (field.type === 'paragraphs') {
      return (
        <label className="wide" key={id}>
          {field.label}
          <textarea
            rows={9}
            defaultValue={(value ?? []).join('\n\n')}
            onChange={(e) => {
              const paragraphs = e.target.value.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
              change(() => paragraphs);
            }}
          />
          {help}
        </label>
      );
    }
    const props = {
      value: (value ?? '') as string,
      onChange: (e: { target: { value: string } }) => {
        const next = e.target.value;
        change(() => next);
      },
    };
    return (
      <label className={field.type === 'textarea' ? 'wide' : undefined} key={id}>
        {field.label}
        {field.type === 'textarea' ? <textarea rows={3} {...props} /> : <input {...props} />}
        {help}
      </label>
    );
  };

  const count = (key: string): number | undefined => {
    const value = key === 'gallery' ? content?.gallery?.items : content?.[key];
    return Array.isArray(value) ? value.length : undefined;
  };
  const current = fields.find((f) => f.key === section)!;

  return (
    <div className="adminApp">
      <aside>
        <div className="brand">
          <strong>Site admin</strong>
          <span>{repo} · {branch}</span>
        </div>
        <nav aria-label="Content sections">
          {fields.map((field) => {
            const Icon = icons[field.key] ?? FiFolder;
            return (
              <button key={field.key} aria-current={section === field.key || undefined} onClick={() => { setSection(field.key); scrollTo({ top: 0 }); }}>
                <Icon /> {field.label}
                {count(field.key) !== undefined && <em>{count(field.key)}</em>}
              </button>
            );
          })}
        </nav>
        <div className="account">
          <a href="/" target="_blank" rel="noreferrer"><FiExternalLink /> View site</a>
          <form action="/api/auth/logout" method="post">
            <button><FiLogOut /> Sign out {login}</button>
          </form>
        </div>
      </aside>

      <div className="workspace">
        <div className="topbar">
          <div>
            <h1>{current.label}</h1>
            {current.hint && <p>{current.hint}</p>}
          </div>
          <p role="status" className={status.error ? 'error' : dirty && !status.text ? 'pending' : ''}>
            {status.text || (dirty ? 'Unsaved changes' : '')}{' '}
            {status.url && <a href={status.url} target="_blank" rel="noreferrer">View commit</a>}
          </p>
          <button className="save" onClick={save} disabled={!dirty || saving}>{saving ? 'Saving…' : 'Save changes'}</button>
        </div>

        {/* Every section stays mounted, so switching never loses an upload or an open entry. */}
        {content &&
          fields.map((field) => (
            <section key={field.key} hidden={field.key !== section} aria-label={field.label}>
              {render(field, content[field.key], (update) => {
                setContent((now) => ({ ...now!, [field.key]: update(now![field.key]) }));
                setDirty(true);
                setStatus((now) => (now.text ? { text: '' } : now));
              }, field.key)}
            </section>
          ))}
      </div>
    </div>
  );
}

const icons: Record<string, typeof FiUser> = {
  profile: FiUser, projects: FiFolder, about: FiInfo, stack: FiCpu, videos: FiYoutube,
  gallery: FiImage, articles: FiBookOpen, socials: FiLink,
};

type Preview = (path: string) => string;
type UploadFile = (file: File) => Promise<string | null>;

const ACCEPT = 'image/jpeg,image/png,image/webp';

/** Lets a box receive dropped images, and shows when one is over it. */
function useDrop(onFiles: (files: File[]) => void) {
  const [over, setOver] = useState(false);
  return {
    over,
    handlers: {
      onDragOver: (e: DragEvent) => { e.preventDefault(); setOver(true); },
      onDragLeave: () => setOver(false),
      onDrop: (e: DragEvent) => {
        e.preventDefault();
        setOver(false);
        const files = [...e.dataTransfer.files].filter((f) => f.type.startsWith('image/'));
        if (files.length) onFiles(files);
      },
    },
  };
}

function ImageField({ field, value, change, preview, upload }: {
  field: Field; value: string; change: Change; preview: Preview; upload: UploadFile;
}) {
  const take = async (file?: File) => {
    const path = file && (await upload(file));
    if (path) change(() => path);
  };
  const drop = useDrop((files) => take(files[0]));
  return (
    <div className="imageField">
      <span className="label">{field.label}</span>
      <label className={`dropzone ${drop.over ? 'over' : ''}`} {...drop.handlers}>
        {value ? <img src={preview(value)} alt="" /> : <FiImage />}
        <span><FiUpload /> {value ? 'Replace' : 'Upload'} or drop an image</span>
        <input type="file" accept={ACCEPT} onChange={(e) => { take(e.target.files?.[0]); e.target.value = ''; }} />
      </label>
      {field.hint && <small>{field.hint}</small>}
      <details className="path">
        <summary>Use a file path or link</summary>
        <input aria-label={`${field.label} path`} value={value} onChange={(e) => { const next = e.target.value; change(() => next); }} />
      </details>
    </div>
  );
}

/** The picture that stands for an entry in its list, if it has one. */
function cover(item: Data, preview: Preview) {
  const path: string = item.image || item.icon || '';
  if (path) return preview(path);
  const video = /(?:youtu\.be\/|[?&]v=|shorts\/|live\/|embed\/)([\w-]{11})/.exec(item.url ?? '');
  return video ? `https://i.ytimg.com/vi/${video[1]}/default.jpg` : '';
}

function List({ id, field, items, change, render, preview, upload }: {
  id: string;
  field: Extract<Field, { type: 'list' }>;
  items: Data[];
  change: Change;
  render: (field: Field, value: any, change: Change, id: string) => ReactNode;
  preview: Preview;
  upload: UploadFile;
}) {
  // Stable keys, so that moving an entry moves its inputs with it.
  const keys = useRef<number[]>([]);
  const next = useRef(0);
  while (keys.current.length < items.length) keys.current.push(next.current++);
  const [open, setOpen] = useState<number | null>(null);

  const reorder = (from: number, to: number) => {
    keys.current.splice(to, 0, ...keys.current.splice(from, 1));
    change((current: Data[]) => {
      const copy = [...current];
      copy.splice(to, 0, ...copy.splice(from, 1));
      return copy;
    });
  };
  /** Finds the entry by its key when the edit lands, in case it has moved since. */
  const edit = (entry: number, key: string): Change => (update) =>
    change((current: Data[]) => {
      const index = keys.current.indexOf(entry);
      return current.map((old, j) => (j === index ? { ...old, [key]: update(old[key]) } : old));
    });
  const blank = () =>
    Object.fromEntries(field.fields.map((f) => [f.key, f.type === 'list' || f.type === 'paragraphs' ? [] : '']));
  const add = () => {
    setOpen(next.current);
    change((current: Data[]) => [...current, blank()]);
  };

  // Photo lists take many files at once, one entry each.
  const photos = field.item === 'photo';
  const addPhotos = async (files: File[]) => {
    for (const file of files) {
      const path = await upload(file);
      if (!path) continue;
      const title = file.name.replace(/\.[^.]*$/, '').replace(/[-_]+/g, ' ').slice(0, 60) || 'Photo';
      change((current: Data[]) => [...current, { image: path, title, alt: '' }]);
    }
  };
  const drop = useDrop(addPhotos);

  return (
    <div className={`listField ${field.layout === 'grid' ? 'grid' : ''}`}>
      <div className="listHead">
        <span className="label">{field.label}</span>
        {!photos && <button type="button" className="add" onClick={add}><FiPlus /> Add {field.item}</button>}
      </div>
      {photos && (
        <label className={`dropzone many ${drop.over ? 'over' : ''}`} {...drop.handlers}>
          <FiUpload />
          <span>Drop photos here, or click to choose several</span>
          <small>Save after every few photos.</small>
          <input type="file" multiple accept={ACCEPT} onChange={(e) => { addPhotos([...(e.target.files ?? [])]); e.target.value = ''; }} />
        </label>
      )}
      <ul>
        {items.map((item, i) => {
          const key = keys.current[i];
          const expanded = open === key;
          const title = item.name || item.title || item.group || `New ${field.item}`;
          const picture = cover(item, preview);
          return (
            <li key={key} className={expanded ? 'open' : ''}>
              <div className="row">
                <button type="button" className="pick" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : key)}>
                  {picture ? <img src={picture} alt="" loading="lazy" /> : <span className="initial">{title[0]}</span>}
                  <span>
                    <strong>{title}</strong>
                    <small>{item.detail || item.category || item.href || item.url || (item.items && `${item.items.length} items`) || ''}</small>
                  </span>
                  <FiChevronDown />
                </button>
                <div className="tools">
                  <button type="button" aria-label={`Move ${title} earlier`} disabled={i === 0} onClick={() => reorder(i, i - 1)}><FiArrowUp /></button>
                  <button type="button" aria-label={`Move ${title} later`} disabled={i === items.length - 1} onClick={() => reorder(i, i + 1)}><FiArrowDown /></button>
                  <button
                    type="button"
                    className="danger"
                    aria-label={`Remove ${title}`}
                    onClick={() => {
                      if (!confirm(`Remove “${title}”?`)) return;
                      keys.current.splice(i, 1);
                      change((current: Data[]) => current.filter((_, j) => j !== i));
                    }}
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
              {/* Built when first opened; long lists stay quick. */}
              {expanded && (
                <div className="group">
                  {field.fields.map((f) => render(f, item[f.key], edit(key, f.key), `${id}.${key}.${f.key}`))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {!items.length && <p className="empty">Nothing here yet.</p>}
    </div>
  );
}
