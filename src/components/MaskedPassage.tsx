import { Fragment } from 'react';
import type { Token } from '../lib/tokenize';

interface Props {
  tokens: Token[];
  hidden: Set<number>;
  peek?: boolean;
}

/** Read-mode passage: hidden words become one underscore per letter. */
export default function MaskedPassage({ tokens, hidden, peek }: Props) {
  return (
    <p className="passage">
      {tokens.map((t, i) => {
        const isHidden = hidden.has(i);
        return (
          <Fragment key={i}>
          <span className="word">
            {t.lead}
            <span className={isHidden ? (peek ? 'core peeked' : 'core blank') : 'core'}>
              {isHidden && !peek ? '_'.repeat([...t.core].length) : t.core}
            </span>
            {t.trail}
          </span>
          {i < tokens.length - 1 ? ' ' : ''}
          </Fragment>
        );
      })}
    </p>
  );
}
