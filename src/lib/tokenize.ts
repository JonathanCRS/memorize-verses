export interface Token {
  raw: string;
  /** Leading punctuation, e.g. an opening quote. Always visible. */
  lead: string;
  /** The word itself, hidden when blacked out. */
  core: string;
  /** Trailing punctuation, e.g. "," or ".". Always visible. */
  trail: string;
}

const EDGE = /^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u;

export function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  for (const raw of text.split(/\s+/).filter(Boolean)) {
    const [, lead, core, trail] = raw.match(EDGE)!;
    if (!core) {
      // Pure punctuation (e.g. a dash): attach to the previous word.
      const prev = tokens[tokens.length - 1];
      if (prev) {
        prev.trail += ' ' + raw;
        prev.raw += ' ' + raw;
        continue;
      }
    }
    tokens.push({ raw, lead, core, trail });
  }
  return tokens;
}
