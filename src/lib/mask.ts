import type { Token } from './tokenize';

/** "world," -> "_____," (one underscore per character of the word). */
export function maskToken(t: Token): string {
  return t.lead + '_'.repeat([...t.core].length) + t.trail;
}

export function renderPassage(tokens: Token[], hidden: Set<number>): string {
  return tokens.map((t, i) => (hidden.has(i) ? maskToken(t) : t.raw)).join(' ');
}
