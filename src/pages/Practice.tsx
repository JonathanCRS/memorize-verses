import { useCallback, useMemo, useState } from 'react';
import ReadMode from '../components/ReadMode';
import TypeMode from '../components/TypeMode';
import ProgressBar from '../components/ProgressBar';
import { tokenize } from '../lib/tokenize';
import { hiddenAt, hideOrder, newSeed } from '../lib/order';
import type { Mode, SavedVerse } from '../lib/storage';
import { useI18n } from '../lib/i18n';

interface Props {
  verse: SavedVerse;
  onUpdate: (patch: Partial<SavedVerse>) => void;
  onExit: () => void;
}

export default function Practice({ verse, onUpdate, onExit }: Props) {
  const { t } = useI18n();
  const tokens = useMemo(() => tokenize(verse.text), [verse.text]);
  const order = useMemo(() => hideOrder(tokens.length, verse.seed), [tokens.length, verse.seed]);
  const total = tokens.length;
  const stage = Math.min(verse.stage, total);
  const hidden = useMemo(() => hiddenAt(order, stage), [order, stage]);
  const [done, setDone] = useState(false);

  const finish = useCallback(() => {
    setDone(true);
    onUpdate({ masteredAt: verse.masteredAt ?? Date.now() });
  }, [onUpdate, verse.masteredAt]);

  const next = useCallback(() => {
    if (stage >= total) finish();
    else onUpdate({ stage: stage + 1 });
  }, [stage, total, finish, onUpdate]);

  const back = useCallback(() => {
    if (stage > 0) onUpdate({ stage: stage - 1 });
  }, [stage, onUpdate]);

  const restart = (mode: Mode = verse.mode) => {
    setDone(false);
    onUpdate({ stage: 0, seed: newSeed(), mode });
  };

  return (
    <div className="practice">
      <div className="practice-head">
        <button className="link" onClick={onExit}>
          {t('practice.back')}
        </button>
        <h1>
          {verse.ref}
          {verse.version && <span className="version-tag">{verse.version}</span>}
        </h1>
        <div className="mode-toggle" role="tablist">
          {(['read', 'type'] as Mode[]).map((m) => (
            <button
              key={m}
              role="tab"
              aria-selected={verse.mode === m}
              className={verse.mode === m ? 'active' : ''}
              onClick={() => onUpdate({ mode: m })}
            >
              {m === 'read' ? `📖 ${t('mode.read')}` : `⌨️ ${t('mode.type')}`}
            </button>
          ))}
        </div>
      </div>

      <div className="stage-row">
        <ProgressBar value={stage} max={total} />
        <span className="muted small">
          {t('practice.hidden', { s: stage, t: total })}
        </span>
        <button className="link" onClick={() => restart()} title={t('practice.restartTitle')}>
          {t('practice.restart')}
        </button>
      </div>

      {done ? (
        <div className="done">
          <h2>{t('done.title')}</h2>
          <p className="muted">
            {t('done.body', { ref: verse.ref, n: total + 1 })}
          </p>
          <div className="controls">
            <button
              className="btn primary"
              onClick={() => {
                setDone(false);
                onUpdate({ stage: total });
              }}
            >
              {t('done.again')}
            </button>
            <button className="btn" onClick={() => restart(verse.mode === 'read' ? 'type' : 'read')}>
              {verse.mode === 'read' ? t('done.tryType') : t('done.tryRead')}
            </button>
            <button className="btn" onClick={() => restart()}>
              {t('done.over')}
            </button>
            <button className="btn" onClick={onExit}>
              {t('done.home')}
            </button>
          </div>
        </div>
      ) : verse.mode === 'read' ? (
        <ReadMode tokens={tokens} hidden={hidden} stage={stage} onNext={next} onBack={back} />
      ) : (
        <TypeMode
          key={verse.seed}
          tokens={tokens}
          hidden={hidden}
          stage={stage}
          onComplete={(m) => {
            onUpdate({ mistakes: verse.mistakes + m });
            next();
          }}
        />
      )}
      {verse.translation === 'kjv' && <p className="attribution muted small">{t('attr.kjv')}</p>}
    </div>
  );
}
