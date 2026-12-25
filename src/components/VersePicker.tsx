import { useEffect, useMemo, useState } from 'react';
import { BOOKS } from '../data/books';
import { newSeed } from '../lib/order';
import type { SavedVerse } from '../lib/storage';
import { cleanPaste } from '../lib/cleanPaste';
import { useI18n } from '../lib/i18n';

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

const COMMON_VERSIONS = ['TB', 'TB2', 'BIS', 'FAYH', 'AYT', 'TL', 'NIV', 'ESV', 'NLT', 'NKJV', 'NASB', 'CSB', 'MSG', 'KJV'];

function makeVerse(ref: string, text: string, translation: SavedVerse['translation'], version: string): SavedVerse {
  return {
    id: crypto.randomUUID(),
    ref,
    translation,
    version,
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
  const { t, lang } = useI18n();
  // Indonesian users most likely want TB, which has to be pasted in.
  const [tab, setTab] = useState<'kjv' | 'custom'>(lang === 'id' ? 'custom' : 'kjv');
  return (
    <section className="picker">
      <div className="tabs">
        <button className={tab === 'kjv' ? 'active' : ''} onClick={() => setTab('kjv')}>
          {t('picker.kjv')}
        </button>
        <button className={tab === 'custom' ? 'active' : ''} onClick={() => setTab('custom')}>
          {t('picker.paste')}
        </button>
        {onCancel && (
          <button className="link" onClick={onCancel}>
            {t('picker.cancel')}
          </button>
        )}
      </div>
      {tab === 'kjv' ? <KjvPicker onAdd={onAdd} /> : <CustomPicker onAdd={onAdd} />}
    </section>
  );
}

function KjvPicker({ onAdd }: { onAdd: (v: SavedVerse) => void }) {
  const { t } = useI18n();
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
          {t('picker.book')}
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
          {t('picker.chapter')}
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
          {t('picker.from')}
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
          {t('picker.to')}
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
        {error ? <p className="danger">{error}</p> : <p>{text || t('picker.loading')}</p>}
      </div>
      <button className="btn primary" disabled={!text} onClick={() => onAdd(makeVerse(ref, text, 'kjv', 'KJV'))}>
        {t('picker.start')}
      </button>
    </div>
  );
}

function CustomPicker({ onAdd }: { onAdd: (v: SavedVerse) => void }) {
  const { t } = useI18n();
  const [raw, setRaw] = useState('');
  const [doClean, setDoClean] = useState(true);
  // Reference and translation are filled in from the paste until the user edits them.
  const [refInput, setRefInput] = useState<string | null>(null);
  const [versionInput, setVersionInput] = useState<string | null>(null);

  const cleaned = useMemo(() => cleanPaste(raw), [raw]);
  const text = doClean ? cleaned.text : raw.replace(/\s+/g, ' ').trim();
  const ref = refInput ?? cleaned.ref ?? '';
  const version = versionInput ?? cleaned.version ?? '';
  const removed = cleaned.verseNumbers + cleaned.footnotes;

  return (
    <div className="picker-body">
      <p className="muted small">{t('paste.help')}</p>
      <label>
        {t('paste.text')}
        <textarea
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          rows={5}
          placeholder={t('paste.textPlaceholder')}
          autoFocus
        />
      </label>
      <div className="paste-meta">
        <label>
          {t('paste.ref')}
          <input value={ref} onChange={(e) => setRefInput(e.target.value)} placeholder={t('paste.refPlaceholder')} />
        </label>
        <label>
          {t('paste.version')}
          <input
            value={version}
            onChange={(e) => setVersionInput(e.target.value.toUpperCase())}
            placeholder={t('paste.versionPlaceholder')}
            list="common-versions"
          />
          <datalist id="common-versions">
            {COMMON_VERSIONS.map((v) => (
              <option key={v} value={v} />
            ))}
          </datalist>
        </label>
      </div>
      {raw.trim() && (
        <>
          <label className="checkbox">
            <input type="checkbox" checked={doClean} onChange={(e) => setDoClean(e.target.checked)} />
            {t('paste.clean')}
            {doClean && removed > 0 && (
              <span className="muted"> {t('paste.cleaned', { n: cleaned.verseNumbers, f: cleaned.footnotes })}</span>
            )}
          </label>
          <div className="preview">
            <div className="muted">{t('paste.preview')}</div>
            <p>{text}</p>
          </div>
        </>
      )}
      <button
        className="btn primary"
        disabled={!text || !ref.trim()}
        onClick={() => onAdd(makeVerse(ref.trim(), text, 'custom', version.trim()))}
      >
        {t('picker.start')}
      </button>
    </div>
  );
}
