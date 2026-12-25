import { describe, expect, it } from 'vitest';
import { cleanPaste } from './cleanPaste';

describe('cleanPaste', () => {
  it('extracts a trailing reference line, version and link', () => {
    const r = cleanPaste(
      'For God so loved the world that he gave his one and only Son.\nJohn 3:16 NIV\nhttps://bible.com/bible/111/jhn.3.16.NIV',
    );
    expect(r).toMatchObject({
      text: 'For God so loved the world that he gave his one and only Son.',
      ref: 'John 3:16',
      version: 'NIV',
    });
  });

  it('handles Indonesian references and a leading reference line', () => {
    const r = cleanPaste('Yohanes 3:16 (TB)\nKarena begitu besar kasih Allah akan dunia ini.');
    expect(r).toMatchObject({ ref: 'Yohanes 3:16', version: 'TB', text: 'Karena begitu besar kasih Allah akan dunia ini.' });
  });

  it('handles numbered books and ranges', () => {
    const r = cleanPaste('Love is patient, love is kind.\n1 Corinthians 13:4–5 ESV');
    expect(r).toMatchObject({ ref: '1 Corinthians 13:4-5', version: 'ESV' });
  });

  it('strips consecutive verse numbers, including glued ones', () => {
    const r = cleanPaste('16 For God so loved the world. 17For God did not send his Son.');
    expect(r.text).toBe('For God so loved the world. For God did not send his Son.');
    expect(r.verseNumbers).toBe(2);
  });

  it('uses the reference start verse when the text has no leading number', () => {
    const r = cleanPaste('Ayat satu. 2 Ayat dua.\nMazmur 23:1-2 TB');
    expect(r.text).toBe('Ayat satu. Ayat dua.');
  });

  it('keeps numbers that are part of the text', () => {
    const r = cleanPaste('11 So Simon Peter dragged the net ashore. It was full of large fish, 153, but even with so many the net was not torn.');
    expect(r.text).toContain('153');
    expect(r.text.startsWith('So Simon')).toBe(true);
  });

  it('strips footnote and cross-reference markers', () => {
    const r = cleanPaste('For God so loved[a] the world(A) that he gave his one and only Son,* that whoever¹ believes');
    expect(r.text).toBe('For God so loved the world that he gave his one and only Son, that whoever believes');
    expect(r.footnotes).toBe(4);
  });

  it('joins poetry lines and removes wrapping quotes only', () => {
    expect(cleanPaste('“The LORD is my shepherd,\nI lack nothing.”').text).toBe('The LORD is my shepherd, I lack nothing.');
    expect(cleanPaste('Jesus said, “Follow me.”').text).toBe('Jesus said, “Follow me.”');
  });

  it('does not treat a normal sentence as a reference', () => {
    const r = cleanPaste('Rejoice always.\nPray continually.');
    expect(r.ref).toBeUndefined();
    expect(r.text).toBe('Rejoice always. Pray continually.');
  });
});
