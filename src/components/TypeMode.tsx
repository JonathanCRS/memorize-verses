import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import MaskedPassage from './MaskedPassage';
import { PeekButton } from './ReadMode';
import { wordsMatch } from '../lib/normalize';
import type { Token } from '../lib/tokenize';
import { useI18n } from '../lib/i18n';

const isAlnum = (c: string) => /[\p{L}\p{N}]/u.test(c);
const alnum = (s: string) => Array.from(s).filter(isAlnum);

interface Props {
  tokens: Token[];
  hidden: Set<number>;
  stage: number;
  onComplete: (mistakes: number) => void;
}

/**
 * Monkeytype-style: the user types the whole passage each stage.
 * Case, apostrophes and punctuation are ignored when comparing.
 */
export default function TypeMode({ tokens, hidden, stage, onComplete }: Props) {
  const { t } = useI18n();
  const [value, setValue] = useState('');
  const [mistakes, setMistakes] = useState(0);
  const [peek, setPeek] = useState(false);
  const [focused, setFocused] = useState(true);
  const [flash, setFlash] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const words = value === '' ? [''] : value.split(' ');
  const current = words.length - 1;

  const complete = useMemo(
    () => words.length === tokens.length && words.every((w, i) => wordsMatch(w, tokens[i].core)),
    [value, tokens], // eslint-disable-line react-hooks/exhaustive-deps
  );

  useEffect(() => {
    if (!complete) return;
    setFlash(true);
    const t = setTimeout(() => {
      setFlash(false);
      setValue('');
      setMistakes(0);
      onComplete(mistakes);
    }, 450);
    return () => clearTimeout(t);
  }, [complete]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => inputRef.current?.focus(), [stage]);

  const handleChange = (raw: string) => {
    if (complete) return;
    let next = raw.replace(/\s+/g, ' ').replace(/^ /, '');
    const parts = next.split(' ');
    if (parts.length > tokens.length) next = parts.slice(0, tokens.length).join(' ');
    // Count a mistake when a newly typed letter is wrong.
    if (next.length === value.length + 1 && next.startsWith(value)) {
      const ws = next.split(' ');
      const wi = ws.length - 1;
      const ch = next[next.length - 1];
      if (isAlnum(ch)) {
        const typed = alnum(ws[wi]);
        const target = alnum(tokens[wi].core);
        const pos = typed.length - 1;
        if (target[pos]?.toLowerCase() !== ch.toLowerCase()) setMistakes((m) => m + 1);
      }
    }
    setValue(next);
  };

  const hint =
    stage === 0
      ? t('type.hint0')
      : stage === tokens.length
        ? t('type.hintAll')
        : t('type.hint');

  return (
    <div className="mode">
      <p className="hint">{hint}</p>
      <div
        className={`type-area ${flash ? 'flash' : ''} ${focused ? '' : 'blurred'}`}
        onClick={() => inputRef.current?.focus()}
      >
        {peek ? (
          <MaskedPassage tokens={tokens} hidden={new Set()} />
        ) : (
          <p className="passage">
            {tokens.map((t, i) => (
              <TypedWord
                key={i}
                token={t}
                hidden={hidden.has(i)}
                typed={i <= current ? words[i] : undefined}
                isCurrent={i === current}
                committed={i < current}
                last={i === tokens.length - 1}
              />
            ))}
          </p>
        )}
        {!focused && <div className="focus-hint">{t('type.focus')}</div>}
        <input
          ref={inputRef}
          className="hidden-input"
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          aria-label={t('type.aria')}
        />
      </div>
      <div className="controls">
        <PeekButton
          onChange={(on) => {
            setPeek(on);
            if (!on) inputRef.current?.focus();
          }}
        />
        <button
          className="btn"
          onClick={() => {
            setValue('');
            inputRef.current?.focus();
          }}
        >
          {t('type.retype')}
        </button>
      </div>
      <p className="keys muted small">
        {t('type.mistakes')} <span className={mistakes ? 'danger' : ''}>{mistakes}</span> ·{' '}
        {t('type.ignored')}
      </p>
    </div>
  );
}

interface WordProps {
  token: Token;
  hidden: boolean;
  typed?: string;
  isCurrent: boolean;
  committed: boolean;
  last: boolean;
}

function TypedWord({ token, hidden, typed, isCurrent, committed, last }: WordProps) {
  const typedChars = typed === undefined ? [] : alnum(typed);
  const nodes: ReactNode[] = [];
  let p = 0;
  let caretPlaced = false;
  const caret = (k: string) => <span key={k} className="caret" />;

  Array.from(token.core).forEach((c, ci) => {
    if (!isAlnum(c)) {
      nodes.push(
        <span key={ci} className="ch punct">
          {hidden ? '_' : c}
        </span>,
      );
      return;
    }
    const tc = typedChars[p++];
    if (tc === undefined) {
      if (isCurrent && !caretPlaced) {
        nodes.push(caret('caret'));
        caretPlaced = true;
      }
      nodes.push(
        <span key={ci} className={`ch pending ${hidden ? 'blank' : ''}`}>
          {hidden ? '_' : c}
        </span>,
      );
    } else if (tc.toLowerCase() === c.toLowerCase()) {
      nodes.push(
        <span key={ci} className="ch correct">
          {c}
        </span>,
      );
    } else {
      nodes.push(
        <span key={ci} className="ch wrong">
          {hidden ? tc : c}
        </span>,
      );
    }
  });
  typedChars.slice(p).forEach((tc, k) =>
    nodes.push(
      <span key={`x${k}`} className="ch wrong extra">
        {tc}
      </span>,
    ),
  );
  if (isCurrent && !caretPlaced) nodes.push(caret('caret-end'));

  const wrongWord = committed && typed !== undefined && !wordsMatch(typed, token.core);

  return (
    <>
      <span className={`word ${wrongWord ? 'word-error' : ''}`}>
        <span className="punct">{token.lead}</span>
        {nodes}
        <span className="punct">{token.trail}</span>
      </span>
      {last ? '' : ' '}
    </>
  );
}
