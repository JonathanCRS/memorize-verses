import { useState } from 'react';
import VersePicker from '../components/VersePicker';
import ProgressBar from '../components/ProgressBar';
import { tokenize } from '../lib/tokenize';
import type { SavedVerse } from '../lib/storage';
import { useI18n } from '../lib/i18n';

interface Props {
  verses: SavedVerse[];
  onAdd: (v: SavedVerse) => void;
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function Home({ verses, onAdd, onOpen, onDelete }: Props) {
  const { t } = useI18n();
  const [picking, setPicking] = useState(verses.length === 0);

  return (
    <div className="home">
      <section className="intro">
        <h1>{t('home.title')}</h1>
        <p>{t('home.intro')}</p>
      </section>

      {picking ? (
        <VersePicker onAdd={onAdd} onCancel={verses.length ? () => setPicking(false) : undefined} />
      ) : (
        <button className="btn primary" onClick={() => setPicking(true)}>
          {t('home.add')}
        </button>
      )}

      {verses.length > 0 && (
        <section className="verse-list">
          <h2>{t('home.myVerses')}</h2>
          {verses.map((v) => {
            const total = tokenize(v.text).length;
            return (
              <div key={v.id} className="verse-card" onClick={() => onOpen(v.id)}>
                <div className="verse-card-head">
                  <strong>
                    {v.ref}
                    {v.masteredAt && <span className="badge">{t('home.mastered')}</span>}
                  </strong>
                  <span className="muted">
                    {v.version || t('version.custom')} · {t(v.mode === 'read' ? 'mode.read' : 'mode.type')}
                  </span>
                </div>
                <p className="verse-preview">{v.text}</p>
                <ProgressBar value={v.stage} max={total} />
                <div className="verse-card-foot">
                  <span className="muted">
                    {t('home.hidden', { s: v.stage, t: total })}
                  </span>
                  <button
                    className="link danger"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(t('home.confirmRemove', { ref: v.ref }))) onDelete(v.id);
                    }}
                  >
                    {t('home.remove')}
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
