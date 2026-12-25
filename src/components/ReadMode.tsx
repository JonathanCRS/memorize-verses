import { useEffect, useState } from 'react';
import MaskedPassage from './MaskedPassage';
import type { Token } from '../lib/tokenize';
import { useI18n } from '../lib/i18n';

interface Props {
  tokens: Token[];
  hidden: Set<number>;
  stage: number;
  onNext: () => void;
  onBack: () => void;
}

export default function ReadMode({ tokens, hidden, stage, onNext, onBack }: Props) {
  const { t } = useI18n();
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
      ? t('read.hint0')
      : stage === total
        ? t('read.hintAll')
        : t('read.hint');

  return (
    <div className="mode">
      <p className="hint">{hint}</p>
      <MaskedPassage tokens={tokens} hidden={hidden} peek={peek} />
      <div className="controls">
        <button className="btn" onClick={onBack} disabled={stage === 0}>
          {t('read.back')}
        </button>
        <PeekButton onChange={setPeek} />
        <button className="btn primary" onClick={onNext}>
          {stage === total ? t('read.said') : t('read.next')}
        </button>
      </div>
      <p className="keys muted small">{t('read.keys')}</p>
    </div>
  );
}

export function PeekButton({ onChange }: { onChange: (on: boolean) => void }) {
  const { t } = useI18n();
  return (
    <button
      className="btn"
      onPointerDown={() => onChange(true)}
      onPointerUp={() => onChange(false)}
      onPointerLeave={() => onChange(false)}
      onPointerCancel={() => onChange(false)}
      onContextMenu={(e) => e.preventDefault()}
      title={t('peek.title')}
    >
      {t('peek.label')}
    </button>
  );
}
