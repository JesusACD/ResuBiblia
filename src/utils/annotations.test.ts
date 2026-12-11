import { describe, expect, it } from 'vitest';
import {
  exportAnnotationsJson,
  getAnnotationKey,
  importAnnotationsJson,
  listAnnotations,
  removeAnnotation,
  upsertAnnotation,
} from './annotations';

describe('annotations storage helpers', () => {
  it('builds normalized version-independent keys for single verses and ranges', () => {
    expect(getAnnotationKey('jhn', 3, 16)).toBe('JHN:3:16');
    expect(getAnnotationKey('PSA', 23, 1, 4)).toBe('PSA:23:1-4');
    expect(getAnnotationKey('PSA', 23, 1, 1)).toBe('PSA:23:1');
  });

  it('upserts highlight color and margin note independently and deletes when both are cleared', () => {
    let map = upsertAnnotation({}, {
      bookId: 'JHN',
      chapter: 3,
      verse: 16,
      color: 'gold',
      snippet: 'Porque de tal manera amó Dios al mundo...',
    });

    expect(map['JHN:3:16']?.color).toBe('gold');
    expect(map['JHN:3:16']?.note).toBeUndefined();

    // Add a note without losing existing color
    map = upsertAnnotation(map, {
      bookId: 'JHN',
      chapter: 3,
      verse: 16,
      note: 'Recordar este versículo en oración.',
    });
    expect(map['JHN:3:16']?.color).toBe('gold');
    expect(map['JHN:3:16']?.note).toBe('Recordar este versículo en oración.');

    // Clear color, note remains
    map = upsertAnnotation(map, {
      bookId: 'JHN',
      chapter: 3,
      verse: 16,
      color: null,
    });
    expect(map['JHN:3:16']?.color).toBeUndefined();
    expect(map['JHN:3:16']?.note).toBe('Recordar este versículo en oración.');

    // Clear note too -> entry removed completely
    map = upsertAnnotation(map, {
      bookId: 'JHN',
      chapter: 3,
      verse: 16,
      note: '   ',
    });
    expect(map['JHN:3:16']).toBeUndefined();
    expect(listAnnotations(map)).toHaveLength(0);
  });

  it('exports and safely merges imported JSON backups keeping newer entries', () => {
    const older = {
      'JHN:3:16': {
        bookId: 'JHN',
        chapter: 3,
        verse: 16,
        color: 'gold' as const,
        note: 'Nota vieja',
        updatedAt: 1000,
      },
    };
    const newerBackup = exportAnnotationsJson({
      'JHN:3:16': {
        bookId: 'JHN',
        chapter: 3,
        verse: 16,
        color: 'crimson',
        note: 'Nota actualizada',
        updatedAt: 5000,
      },
      'PSA:23:1': {
        bookId: 'PSA',
        chapter: 23,
        verse: 1,
        color: 'olive',
        updatedAt: 4000,
      },
    });

    const { merged, importedCount } = importAnnotationsJson(older, newerBackup);
    expect(importedCount).toBe(2);
    expect(merged['JHN:3:16']?.note).toBe('Nota actualizada');
    expect(merged['JHN:3:16']?.color).toBe('crimson');
    expect(merged['PSA:23:1']?.color).toBe('olive');

    const afterRemove = removeAnnotation(merged, 'PSA:23:1');
    expect(afterRemove['PSA:23:1']).toBeUndefined();
  });

  it('rejects malformed backup JSON', () => {
    expect(() => importAnnotationsJson({}, 'not-json')).toThrow();
    expect(() => importAnnotationsJson({}, '{"invalid":true}')).toThrow();
  });
});
