export type Mode = 'read' | 'type';

export interface SavedVerse {
  id: string;
  ref: string;
  /** 'kjv' for built-in text, 'custom' for text the user pasted in. */
  translation: 'kjv' | 'custom';
  /** Translation label shown to the user, e.g. "KJV", "NIV", "TB". May be empty for custom text. */
  version: string;
  text: string;
  mode: Mode;
  seed: number;
  stage: number;
  mistakes: number;
  createdAt: number;
  masteredAt?: number;
}

const KEY = 'memorize-verses:v1';

export function loadVerses(): SavedVerse[] {
  try {
    const raw = localStorage.getItem(KEY);
    const verses = raw ? (JSON.parse(raw) as SavedVerse[]) : [];
    // Verses saved before the version label existed.
    return verses.map((v) => ({ ...v, version: v.version ?? (v.translation === 'kjv' ? 'KJV' : '') }));
  } catch {
    return [];
  }
}

export function saveVerses(verses: SavedVerse[]): void {
  localStorage.setItem(KEY, JSON.stringify(verses));
}
