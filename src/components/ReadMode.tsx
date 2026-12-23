import { useEffect, useState } from 'react';
import MaskedPassage from './MaskedPassage';
import type { Token } from '../lib/tokenize';

interface Props {
  tokens: Token[];
  hidden: Set<number>;
  stage: number;
  onNext: () => void;
  onBack: () => void;
}

export default function ReadMode({ tokens, hidden, stage, onNext, onBack }: Props) {
  const [peek, setPeek] = useState(false);
  const total = tokens.length;

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === ' ' || e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault();
        onNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onBack();
      } else if (e.key.toLowerCase() === 'p') {
        setPeek(true);
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'p') setPeek(false);
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [onNext, onBack]);

  const hint =
    stage === 0
      ? 'Read the whole verse out loud.'
      : stage === total
        ? 'Every word is gone. Recite it from memory.'
        : 'Read it out loud, filling in the blanks from memory.';

  return (
    <div className="mode">
      <p className="hint">{hint}</p>
      <MaskedPassage tokens={tokens} hidden={hidden} peek={peek} />
      <div className="controls">
        <button className="btn" onClick={onBack} disabled={stage === 0}>
          ← Back
        </button>
        <PeekButton onChange={setPeek} />
        <button className="btn primary" onClick={onNext}>
          {stage === total ? 'I said it ✓' : 'Next →'}
        </button>
      </div>
      <p className="keys muted small">Space / → next · ← back · hold P to peek</p>
    </div>
  );
}

export function PeekButton({ onChange }: { onChange: (on: boolean) => void }) {
  return (
    <button
      className="btn"
      onPointerDown={() => onChange(true)}
      onPointerUp={() => onChange(false)}
      onPointerLeave={() => onChange(false)}
      onPointerCancel={() => onChange(false)}
      onContextMenu={(e) => e.preventDefault()}
      title="Hold to see the full verse"
    >
      👁 Hold to peek
    </button>
  );
}
