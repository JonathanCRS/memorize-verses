import { useEffect, useMemo, useState } from 'react';
import { BOOKS } from '../data/books';
import { newSeed } from '../lib/order';
import type { SavedVerse } from '../lib/storage';

const cache = new Map<string, Promise<string[][]>>();
function loadBook(slug: string): Promise<string[][]> {
  if (!cache.has(slug)) {
    const p = fetch(`${import.meta.env.BASE_URL}kjv/${slug}.json`).then((r) => {
      if (!r.ok) throw new Error(`Could not load ${slug}`);
      return r.json();
    });
    p.catch(() => cache.delete(slug));
    cache.set(slug, p);
  }
  return cache.get(slug)!;
}

function makeVerse(ref: string, text: string, translation: SavedVerse['translation']): SavedVerse {
  return {
    id: crypto.randomUUID(),
    ref,
    translation,
    text,
    mode: 'read',
    seed: newSeed(),
    stage: 0,
    mistakes: 0,
    createdAt: Date.now(),
  };
}

interface Props {
  onAdd: (v: SavedVerse) => void;
  onCancel?: () => void;
}

export default function VersePicker({ onAdd, onCancel }: Props) {
  const [tab, setTab] = useState<'kjv' | 'custom'>('kjv');
  return (
    <section className="picker">
      <div className="tabs">
        <button className={tab === 'kjv' ? 'active' : ''} onClick={() => setTab('kjv')}>
          KJV Bible
        </button>
        <button className={tab === 'custom' ? 'active' : ''} onClick={() => setTab('custom')}>
          Paste your own
        </button>
        {onCancel && (
          <button className="link" onClick={onCancel}>
            cancel
          </button>
        )}
      </div>
      {tab === 'kjv' ? <KjvPicker onAdd={onAdd} /> : <CustomPicker onAdd={onAdd} />}
    </section>
  );
}

function KjvPicker({ onAdd }: { onAdd: (v: SavedVerse) => void }) {
  const [bookIdx, setBookIdx] = useState(42); // John
  const [chapter, setChapter] = useState(3);
  const [start, setStart] = useState(16);
  const [end, setEnd] = useState(16);
  const [chapters, setChapters] = useState<string[][] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const book = BOOKS[bookIdx];
  const verseCount = book.verses[chapter - 1] ?? 0;

  useEffect(() => {
    let alive = true;
    setChapters(null);
    setError(null);
    loadBook(book.slug)
      .then((c) => alive && setChapters(c))
      .catch((e) => alive && setError(String(e.message ?? e)));
    return () => {
      alive = false;
    };
  }, [book.slug]);

  const text = useMemo(() => {
    if (!chapters) return '';
    return chapters[chapter - 1].slice(start - 1, end).join(' ');
  }, [chapters, chapter, start, end]);

  const ref = `${book.name} ${chapter}:${start}${end > start ? `-${end}` : ''}`;
  const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

  return (
    <div className="picker-body">
      <div className="picker-row">
        <label>
          Book
          <select
            value={bookIdx}
            onChange={(e) => {
              setBookIdx(+e.target.value);
              setChapter(1);
              setStart(1);
              setEnd(1);
            }}
          >
            {BOOKS.map((b, i) => (
              <option key={b.slug} value={i}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Chapter
          <select
            value={chapter}
            onChange={(e) => {
              setChapter(+e.target.value);
              setStart(1);
              setEnd(1);
            }}
          >
            {range(book.verses.length).map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label>
          From verse
          <select
            value={start}
            onChange={(e) => {
              const s = +e.target.value;
              setStart(s);
              if (end < s) setEnd(s);
            }}
          >
            {range(verseCount).map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label>
          To verse
          <select value={end} onChange={(e) => setEnd(+e.target.value)}>
            {range(verseCount)
              .filter((n) => n >= start)
              .map((n) => (
                <option key={n}>{n}</option>
              ))}
          </select>
        </label>
      </div>
      <div className="preview">
        <div className="muted">{ref} (KJV)</div>
        {error ? <p className="danger">{error}</p> : <p>{text || 'Loading…'}</p>}
      </div>
      <button className="btn primary" disabled={!text} onClick={() => onAdd(makeVerse(ref, text, 'kjv'))}>
        Start memorizing
      </button>
    </div>
  );
}

function CustomPicker({ onAdd }: { onAdd: (v: SavedVerse) => void }) {
  const [ref, setRef] = useState('');
  const [text, setText] = useState('');
  const clean = text.replace(/\s+/g, ' ').trim();
  return (
    <div className="picker-body">
      <p className="muted small">
        Use any translation you own (e.g. NIV, ESV, TB). The text stays in your browser only.
      </p>
      <label>
        Reference
        <input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="e.g. Yohanes 3:16 (TB)" />
      </label>
      <label>
        Verse text
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={5} placeholder="Paste the verse here…" />
      </label>
      <button
        className="btn primary"
        disabled={!clean || !ref.trim()}
        onClick={() => onAdd(makeVerse(ref.trim(), clean, 'custom'))}
      >
        Start memorizing
      </button>
    </div>
  );
}
