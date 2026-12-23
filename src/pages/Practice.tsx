import { useCallback, useMemo, useState } from 'react';
import ReadMode from '../components/ReadMode';
import TypeMode from '../components/TypeMode';
import ProgressBar from '../components/ProgressBar';
import { tokenize } from '../lib/tokenize';
import { hiddenAt, hideOrder, newSeed } from '../lib/order';
import type { Mode, SavedVerse } from '../lib/storage';

interface Props {
  verse: SavedVerse;
  onUpdate: (patch: Partial<SavedVerse>) => void;
  onExit: () => void;
}

export default function Practice({ verse, onUpdate, onExit }: Props) {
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
          ← My verses
        </button>
        <h1>{verse.ref}</h1>
        <div className="mode-toggle" role="tablist">
          {(['read', 'type'] as Mode[]).map((m) => (
            <button
              key={m}
              role="tab"
              aria-selected={verse.mode === m}
              className={verse.mode === m ? 'active' : ''}
              onClick={() => onUpdate({ mode: m })}
            >
              {m === 'read' ? '📖 Read' : '⌨️ Type'}
            </button>
          ))}
        </div>
      </div>

      <div className="stage-row">
        <ProgressBar value={stage} max={total} />
        <span className="muted small">
          {stage} / {total} hidden
        </span>
        <button className="link" onClick={() => restart()} title="Start over with a new random order">
          restart
        </button>
      </div>

      {done ? (
        <div className="done">
          <h2>You breathe it. 🙌</h2>
          <p className="muted">
            You've gone through {verse.ref} {total + 1} times, recalling more each pass.
          </p>
          <div className="controls">
            <button
              className="btn primary"
              onClick={() => {
                setDone(false);
                onUpdate({ stage: total });
              }}
            >
              Recite once more (all hidden)
            </button>
            <button className="btn" onClick={() => restart(verse.mode === 'read' ? 'type' : 'read')}>
              Try {verse.mode === 'read' ? 'Type' : 'Read'} mode
            </button>
            <button className="btn" onClick={() => restart()}>
              Start over
            </button>
            <button className="btn" onClick={onExit}>
              My verses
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
      {verse.translation === 'kjv' && <p className="attribution muted small">King James Version (public domain)</p>}
    </div>
  );
}
