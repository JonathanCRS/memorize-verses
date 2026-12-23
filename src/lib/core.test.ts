import { describe, expect, it } from 'vitest';
import { tokenize } from './tokenize';
import { maskToken, renderPassage } from './mask';
import { hideOrder, hiddenAt } from './order';
import { normalize, wordsMatch } from './normalize';

const JOHN_3_16 =
  'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.';

describe('tokenize', () => {
  it('splits words and keeps punctuation separate', () => {
    const t = tokenize('the world, that');
    expect(t[1]).toMatchObject({ lead: '', core: 'world', trail: ',' });
  });
  it('handles leading quotes and apostrophes', () => {
    const t = tokenize('“Fear not: the LORD’s hand.');
    expect(t[0]).toMatchObject({ lead: '“', core: 'Fear', trail: '' });
    expect(t[1]).toMatchObject({ core: 'not', trail: ':' });
    expect(t[3].core).toBe('LORD’s');
  });
  it('attaches pure punctuation to the previous word', () => {
    const t = tokenize('wait — now');
    expect(t).toHaveLength(2);
    expect(t[0].trail).toBe(' —');
  });
  it('counts John 3:16 words', () => {
    expect(tokenize(JOHN_3_16)).toHaveLength(25);
  });
});

describe('mask', () => {
  it('uses one underscore per letter and keeps punctuation', () => {
    expect(maskToken(tokenize('world,')[0])).toBe('_____,');
    expect(maskToken(tokenize('LORD’s')[0])).toBe('______');
  });
  it('renders a passage', () => {
    expect(renderPassage(tokenize('the world, that'), new Set([1]))).toBe('the _____, that');
  });
});

describe('order', () => {
  it('is a deterministic permutation for a seed', () => {
    const a = hideOrder(25, 42);
    expect(hideOrder(25, 42)).toEqual(a);
    expect([...a].sort((x, y) => x - y)).toEqual(Array.from({ length: 25 }, (_, i) => i));
  });
  it('hides exactly k words at stage k, growing monotonically', () => {
    const order = hideOrder(10, 7);
    for (let k = 0; k <= 10; k++) {
      const h = hiddenAt(order, k);
      expect(h.size).toBe(k);
      if (k > 0) for (const i of hiddenAt(order, k - 1)) expect(h.has(i)).toBe(true);
    }
  });
});

describe('normalize', () => {
  it('ignores case, apostrophes and punctuation', () => {
    expect(normalize('LORD’s')).toBe('lords');
    expect(wordsMatch("lord's", 'LORD’s')).toBe(true);
    expect(wordsMatch('begotten', 'begotten,')).toBe(true);
    expect(wordsMatch('begoten', 'begotten')).toBe(false);
  });
});
