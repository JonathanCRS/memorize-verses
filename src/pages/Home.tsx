import { useState } from 'react';
import VersePicker from '../components/VersePicker';
import ProgressBar from '../components/ProgressBar';
import { tokenize } from '../lib/tokenize';
import type { SavedVerse } from '../lib/storage';

interface Props {
  verses: SavedVerse[];
  onAdd: (v: SavedVerse) => void;
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function Home({ verses, onAdd, onOpen, onDelete }: Props) {
  const [picking, setPicking] = useState(verses.length === 0);

  return (
    <div className="home">
      <section className="intro">
        <h1>Memorize scripture one word at a time.</h1>
        <p>
          Read the verse. One word disappears. Read it again, letting your memory fill the gap.
          Keep going until every word is gone and you can recite it by heart.
        </p>
      </section>

      {picking ? (
        <VersePicker onAdd={onAdd} onCancel={verses.length ? () => setPicking(false) : undefined} />
      ) : (
        <button className="btn primary" onClick={() => setPicking(true)}>
          + Add a verse
        </button>
      )}

      {verses.length > 0 && (
        <section className="verse-list">
          <h2>My verses</h2>
          {verses.map((v) => {
            const total = tokenize(v.text).length;
            return (
              <div key={v.id} className="verse-card" onClick={() => onOpen(v.id)}>
                <div className="verse-card-head">
                  <strong>
                    {v.ref}
                    {v.masteredAt && <span className="badge">✓ mastered</span>}
                  </strong>
                  <span className="muted">
                    {v.translation === 'kjv' ? 'KJV' : 'Custom'} · {v.mode}
                  </span>
                </div>
                <p className="verse-preview">{v.text}</p>
                <ProgressBar value={v.stage} max={total} />
                <div className="verse-card-foot">
                  <span className="muted">
                    {v.stage} / {total} words hidden
                  </span>
                  <button
                    className="link danger"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Remove ${v.ref}?`)) onDelete(v.id);
                    }}
                  >
                    remove
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
