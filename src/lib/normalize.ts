/** Lowercase and keep only letters/digits: "LORD’s" -> "lords". */
export function normalize(s: string): string {
  return s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
}

export function wordsMatch(typed: string, target: string): boolean {
  return normalize(typed) === normalize(target);
}
