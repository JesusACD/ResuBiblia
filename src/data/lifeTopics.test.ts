import { describe, expect, it } from 'vitest';
import { bibleBooksById } from './books';
import { LIFE_TOPICS, searchLifeTopics } from './lifeTopics';

describe('lifeTopics catalog and search', () => {
  it('references valid USFM books and in-range chapters for every curated passage', () => {
    expect(LIFE_TOPICS.length).toBeGreaterThanOrEqual(10);

    for (const topic of LIFE_TOPICS) {
      expect(topic.passages.length).toBeGreaterThanOrEqual(3);
      for (const passage of topic.passages) {
        const book = bibleBooksById[passage.bookId];
        expect(book, `Unknown book ${passage.bookId} in topic ${topic.id}`).toBeDefined();
        expect(passage.chapter).toBeGreaterThanOrEqual(1);
        expect(passage.chapter).toBeLessThanOrEqual(book.chapters);
        expect(passage.verse).toBeGreaterThanOrEqual(1);
        if (passage.endVerse !== undefined) {
          expect(passage.endVerse).toBeGreaterThan(passage.verse);
        }
      }
    }
  });

  it('finds matching topics regardless of accents, casing, or synonyms', () => {
    const byAccent = searchLifeTopics('perdón', 'es');
    expect(byAccent[0]?.id).toBe('forgiveness');

    const withoutAccent = searchLifeTopics('PERDON', 'es');
    expect(withoutAccent[0]?.id).toBe('forgiveness');

    const byEmotion = searchLifeTopics('estres', 'es');
    expect(byEmotion[0]?.id).toBe('anxiety');

    const english = searchLifeTopics('overwhelmed', 'en');
    expect(english[0]?.id).toBe('anxiety');

    const arabic = searchLifeTopics('خوف', 'ar');
    expect(arabic[0]?.id).toBe('fear');

    const chinese = searchLifeTopics('平安', 'zh');
    expect(chinese[0]?.id).toBe('anxiety');
  });

  it('returns all topics when query is empty and empty array for nonsense queries', () => {
    expect(searchLifeTopics('   ', 'es')).toHaveLength(LIFE_TOPICS.length);
    expect(searchLifeTopics('xyzqwerty123', 'es')).toEqual([]);
  });
});
