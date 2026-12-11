import { describe, expect, it } from 'vitest';
import { VERSE_IMAGE_THEMES, wrapTextLines } from './verseImage';

describe('verseImage utilities', () => {
  it('wraps space-separated text cleanly within max width', () => {
    const lines = wrapTextLines(
      'Porque de tal manera amó Dios al mundo',
      18,
      (s) => s.length
    );
    expect(lines).toEqual(['Porque de tal', 'manera amó Dios al', 'mundo']);
  });

  it('wraps CJK text without spaces by character width', () => {
    const lines = wrapTextLines('神爱世人甚至将他的独生子赐给他们', 6, (s) => s.length);
    expect(lines).toEqual(['神爱世人甚至', '将他的独生子', '赐给他们']);
  });

  it('exposes 4 distinct curated themes', () => {
    expect(VERSE_IMAGE_THEMES).toHaveLength(4);
    expect(new Set(VERSE_IMAGE_THEMES.map((t) => t.id)).size).toBe(4);
  });
});
