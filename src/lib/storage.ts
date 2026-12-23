export type Mode = 'read' | 'type';

export interface SavedVerse {
  id: string;
  ref: string;
  /** 'kjv' for built-in text, 'custom' for text the user pasted in. */
  translation: 'kjv' | 'custom';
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
    return raw ? (JSON.parse(raw) as SavedVerse[]) : [];
  } catch {
    return [];
  }
}

export function saveVerses(verses: SavedVerse[]): void {
  localStorage.setItem(KEY, JSON.stringify(verses));
}
