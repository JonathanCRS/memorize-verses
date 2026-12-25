import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Lang = 'en' | 'id';

const en = {
  'home.title': 'Memorize scripture one word at a time.',
  'home.intro':
    'Read the verse. One word disappears. Read it again, letting your memory fill the gap. Keep going until every word is gone and you can recite it by heart.',
  'home.add': '+ Add a verse',
  'home.myVerses': 'My verses',
  'home.mastered': '✓ mastered',
  'home.hidden': '{s} / {t} words hidden',
  'home.remove': 'remove',
  'home.confirmRemove': 'Remove {ref}?',
  'mode.read': 'Read',
  'mode.type': 'Type',
  'version.custom': 'Custom',

  'picker.kjv': 'KJV Bible',
  'picker.paste': 'Paste your own',
  'picker.cancel': 'cancel',
  'picker.book': 'Book',
  'picker.chapter': 'Chapter',
  'picker.from': 'From verse',
  'picker.to': 'To verse',
  'picker.loading': 'Loading…',
  'picker.start': 'Start memorizing',
  'paste.help':
    'Use any translation you have (e.g. NIV, ESV, TB). Paste straight from your Bible app: verse numbers, footnote markers and links are removed automatically. The text stays in your browser only.',
  'paste.text': 'Verse text',
  'paste.textPlaceholder': 'Paste the verse here…',
  'paste.ref': 'Reference',
  'paste.refPlaceholder': 'e.g. John 3:16',
  'paste.version': 'Translation',
  'paste.versionPlaceholder': 'e.g. NIV',
  'paste.clean': 'Clean up pasted text',
  'paste.cleaned': 'Removed {n} verse number(s) and {f} footnote marker(s).',
  'paste.preview': 'This is the text you will memorize:',

  'practice.back': '← My verses',
  'practice.hidden': '{s} / {t} hidden',
  'practice.restart': 'restart',
  'practice.restartTitle': 'Start over with a new random order',
  'done.title': 'You breathe it. 🙌',
  'done.body': "You've gone through {ref} {n} times, recalling more each pass.",
  'done.again': 'Recite once more (all hidden)',
  'done.tryRead': 'Try Read mode',
  'done.tryType': 'Try Type mode',
  'done.over': 'Start over',
  'done.home': 'My verses',
  'attr.kjv': 'King James Version (public domain)',

  'read.hint0': 'Read the whole verse out loud.',
  'read.hintAll': 'Every word is gone. Recite it from memory.',
  'read.hint': 'Read it out loud, filling in the blanks from memory.',
  'read.back': '← Back',
  'read.next': 'Next →',
  'read.said': 'I said it ✓',
  'read.keys': 'Space / → next · ← back · hold P to peek',
  'peek.label': '👁 Hold to peek',
  'peek.title': 'Hold to see the full verse',

  'type.hint0': 'Type the whole verse.',
  'type.hintAll': 'Every word is gone. Type it from memory.',
  'type.hint': 'Type the whole verse, including the blanks.',
  'type.focus': 'Click here to type',
  'type.retype': '↺ Retype',
  'type.mistakes': 'Mistakes this round:',
  'type.ignored': 'case and punctuation are ignored',
  'type.aria': 'Type the verse',
};

export type Key = keyof typeof en;

const id: Record<Key, string> = {
  'home.title': 'Hafalkan ayat Alkitab satu kata demi satu kata.',
  'home.intro':
    'Baca ayatnya. Satu kata menghilang. Baca lagi, biarkan ingatanmu mengisi bagian yang kosong. Ulangi terus sampai semua kata hilang dan kamu bisa mengucapkannya di luar kepala.',
  'home.add': '+ Tambah ayat',
  'home.myVerses': 'Ayat saya',
  'home.mastered': '✓ hafal',
  'home.hidden': '{s} / {t} kata tersembunyi',
  'home.remove': 'hapus',
  'home.confirmRemove': 'Hapus {ref}?',
  'mode.read': 'Baca',
  'mode.type': 'Ketik',
  'version.custom': 'Lainnya',

  'picker.kjv': 'Alkitab KJV',
  'picker.paste': 'Tempel sendiri',
  'picker.cancel': 'batal',
  'picker.book': 'Kitab',
  'picker.chapter': 'Pasal',
  'picker.from': 'Dari ayat',
  'picker.to': 'Sampai ayat',
  'picker.loading': 'Memuat…',
  'picker.start': 'Mulai menghafal',
  'paste.help':
    'Gunakan terjemahan apa pun yang kamu punya (mis. TB, NIV, BIS). Tempel langsung dari aplikasi Alkitabmu: nomor ayat, tanda catatan kaki, dan tautan dihapus otomatis. Teks hanya tersimpan di browsermu.',
  'paste.text': 'Teks ayat',
  'paste.textPlaceholder': 'Tempel ayat di sini…',
  'paste.ref': 'Referensi',
  'paste.refPlaceholder': 'mis. Yohanes 3:16',
  'paste.version': 'Terjemahan',
  'paste.versionPlaceholder': 'mis. TB',
  'paste.clean': 'Rapikan teks yang ditempel',
  'paste.cleaned': '{n} nomor ayat dan {f} tanda catatan kaki dihapus.',
  'paste.preview': 'Teks yang akan kamu hafalkan:',

  'practice.back': '← Ayat saya',
  'practice.hidden': '{s} / {t} tersembunyi',
  'practice.restart': 'ulang',
  'practice.restartTitle': 'Mulai lagi dengan urutan acak baru',
  'done.title': 'Sudah di luar kepala! 🙌',
  'done.body': 'Kamu sudah membaca {ref} sebanyak {n} kali, dan mengingat lebih banyak di setiap putaran.',
  'done.again': 'Ucapkan sekali lagi (semua tersembunyi)',
  'done.tryRead': 'Coba mode Baca',
  'done.tryType': 'Coba mode Ketik',
  'done.over': 'Mulai dari awal',
  'done.home': 'Ayat saya',
  'attr.kjv': 'King James Version (domain publik)',

  'read.hint0': 'Bacalah seluruh ayat dengan suara keras.',
  'read.hintAll': 'Semua kata sudah hilang. Ucapkan dari ingatan.',
  'read.hint': 'Baca dengan suara keras, isi bagian yang kosong dari ingatan.',
  'read.back': '← Kembali',
  'read.next': 'Lanjut →',
  'read.said': 'Sudah ✓',
  'read.keys': 'Spasi / → lanjut · ← kembali · tahan P untuk mengintip',
  'peek.label': '👁 Tahan untuk mengintip',
  'peek.title': 'Tahan untuk melihat ayat lengkap',

  'type.hint0': 'Ketik seluruh ayat.',
  'type.hintAll': 'Semua kata sudah hilang. Ketik dari ingatan.',
  'type.hint': 'Ketik seluruh ayat, termasuk bagian yang kosong.',
  'type.focus': 'Klik di sini untuk mengetik',
  'type.retype': '↺ Ketik ulang',
  'type.mistakes': 'Kesalahan putaran ini:',
  'type.ignored': 'huruf besar/kecil dan tanda baca diabaikan',
  'type.aria': 'Ketik ayat',
};

const DICTS: Record<Lang, Record<Key, string>> = { en, id };
const LANG_KEY = 'memorize-verses:lang';

export type T = (key: Key, vars?: Record<string, string | number>) => string;

function initialLang(): Lang {
  const saved = localStorage.getItem(LANG_KEY);
  if (saved === 'en' || saved === 'id') return saved;
  return navigator.language.toLowerCase().startsWith('id') ? 'id' : 'en';
}

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: T } | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang);

  useEffect(() => {
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const t: T = (key, vars) =>
    DICTS[lang][key].replace(/\{(\w+)\}/g, (m, k: string) => (vars && k in vars ? String(vars[k]) : m));

  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
