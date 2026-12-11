import { describe, expect, it } from 'vitest';
import { buildSceneCacheKey } from './visualizeApi';

describe('buildSceneCacheKey', () => {
  it('shares a single cache key across all verses of the same chapter in chapter scope', () => {
    const v1 = buildSceneCacheKey('jhn', 3, 1, 'es', 'painting', undefined, 'chapter');
    const v16 = buildSceneCacheKey('JHN', 3, 16, 'es', 'painting', undefined, 'chapter');
    const range = buildSceneCacheKey('JHN', 3, 16, 'es', 'painting', 18, 'chapter');

    expect(v1).toBe('es:painting:chapter:JHN:3');
    expect(v16).toBe(v1);
    expect(range).toBe(v1);
  });

  it('produces distinct cache keys per verse or range in passage scope', () => {
    const v16 = buildSceneCacheKey('JHN', 3, 16, 'es', 'painting', undefined, 'passage');
    const v17 = buildSceneCacheKey('JHN', 3, 17, 'es', 'painting', undefined, 'passage');
    const range = buildSceneCacheKey('JHN', 3, 16, 'es', 'painting', 18, 'passage');
    const chapter = buildSceneCacheKey('JHN', 3, 16, 'es', 'painting', undefined, 'chapter');

    expect(v16).toBe('es:painting:passage:JHN:3:16');
    expect(v17).toBe('es:painting:passage:JHN:3:17');
    expect(range).toBe('es:painting:passage:JHN:3:16-18');
    expect(v16).not.toBe(chapter);
  });
});
