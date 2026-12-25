/**
 * Clean up verse text pasted from a Bible app or website:
 * - pulls out a reference line such as "John 3:16 NIV" or "Yohanes 3:16 (TB)"
 * - removes links, footnote markers ([a], (A), ¹, *, †) and verse numbers
 * - joins poetry lines into one paragraph
 */
export interface CleanResult {
  text: string;
  ref?: string;
  version?: string;
  verseNumbers: number;
  footnotes: number;
}

// "John 3:16", "1 Corinthians 13:4-7", "Yohanes 3:16–17", optionally followed by a version.
const REF_LINE =
  /^((?:[1-3]\s?)?\p{L}[\p{L}.' ]*?\s\d{1,3}:\d{1,3}(?:\s?[-–]\s?\d{1,3})?)(?:\s+(.+))?$/u;

function parseVersion(rest: string | undefined): string | undefined {
  if (!rest) return undefined;
  const paren = rest.match(/\(([\p{Lu}\d]{2,8})\)/u);
  if (paren) return paren[1];
  const bare = rest.trim().match(/^[\p{Lu}\d]{2,8}$/u);
  return bare ? bare[0] : undefined;
}

function parseRefLine(line: string): { ref: string; version?: string } | null {
  const m = line.trim().match(REF_LINE);
  if (!m) return null;
  const version = parseVersion(m[2]);
  // Words after the reference that aren't a version mean it's probably verse text.
  if (m[2] && !version) return null;
  return { ref: m[1].replace(/\s?[-–]\s?/, '-'), version };
}

const QUOTES = /["“”]/g;

export function cleanPaste(input: string): CleanResult {
  let footnotes = 0;
  let verseNumbers = 0;
  let ref: string | undefined;
  let version: string | undefined;

  let lines = input
    .replace(/https?:\/\/\S+/g, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // A reference line may come first or last (apps differ).
  for (const idx of [lines.length - 1, 0]) {
    if (ref || lines.length < 2) break;
    const parsed = parseRefLine(lines[idx]);
    if (parsed) {
      ({ ref, version } = parsed);
      lines.splice(idx, 1);
    }
  }

  let text = lines.join(' ');

  // Footnote and cross-reference markers.
  const count = (re: RegExp) => {
    text = text.replace(re, () => {
      footnotes++;
      return '';
    });
  };
  count(/\[[a-zA-Z0-9]{1,3}\]/g); // [a] [12]
  count(/\((?:[a-z]|[A-Z]{1,2})\)/g); // (a) (A) (AB)
  count(/[*†‡]+/g);
  count(/[¹²³⁰-₟ᴬ-ᵪ]+/g); // superscript digits/letters

  // Verse numbers: only strip a run of consecutive numbers (16, 17, 18…) so that
  // numbers that belong to the text ("153 fish") survive.
  const startFromRef = ref?.match(/:(\d+)/)?.[1];
  const first = text.match(/^\s*(\d{1,3})(?=\s|\p{L})/u);
  // No leading number means the first verse's number is absent, so look for the next one.
  let expected = first ? +first[1] : startFromRef ? +startFromRef + 1 : null;
  if (expected !== null) {
    text = text.replace(/(^|[\s\p{P}])(\d{1,3})(?=\s|\p{L})\s?/gu, (match, pre: string, num: string) => {
      if (+num !== expected) return match;
      expected!++;
      verseNumbers++;
      return pre;
    });
  }

  text = text.replace(/\s+/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim();

  // Remove quotes that wrap the whole passage, but keep quotes inside it.
  const quotes = text.match(QUOTES) ?? [];
  if (quotes.length === 2 && /^["“]/.test(text) && /["”]$/.test(text)) {
    text = text.slice(1, -1).trim();
  }

  return { text, ref, version, verseNumbers, footnotes };
}
