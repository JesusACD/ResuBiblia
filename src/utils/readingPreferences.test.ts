import { describe, expect, it } from 'vitest';
import {
  parseVoiceSelection,
  PASSAGE_FONT_CLASSES,
  pickBestVoice,
  READING_FONT_SIZES,
  sortBrowserVoices,
  stepReadingFontSize,
} from './readingPreferences';

describe('readingPreferences', () => {
  it('steps font sizes within lower and upper bounds', () => {
    expect(stepReadingFontSize('md', 1)).toBe('lg');
    expect(stepReadingFontSize('lg', 1)).toBe('xl');
    expect(stepReadingFontSize('xl', 1)).toBe('xl');
    expect(stepReadingFontSize('md', -1)).toBe('sm');
    expect(stepReadingFontSize('sm', -1)).toBe('sm');
  });

  it('defines font classes for every reading size level', () => {
    for (const size of READING_FONT_SIZES) {
      expect(PASSAGE_FONT_CLASSES[size].standard).toBeTruthy();
      expect(PASSAGE_FONT_CLASSES[size].compact).toBeTruthy();
      expect(PASSAGE_FONT_CLASSES[size].chapter).toBeTruthy();
      expect(PASSAGE_FONT_CLASSES[size].analysis).toBeTruthy();
    }
  });

  it('ranks Natural/Neural/Google voices above legacy robotic Windows Desktop voices', () => {
    const windowsVoices = [
      {
        lang: 'es-ES',
        name: 'Microsoft Helena Desktop - Spanish (Spain)',
        localService: true,
      },
      {
        lang: 'es-ES',
        name: 'Google español',
        localService: false,
      },
      {
        lang: 'es-MX',
        name: 'Microsoft Dalia Online (Natural) - Spanish (Mexico)',
        localService: false,
      },
    ];

    const best = pickBestVoice(windowsVoices, 'es');
    expect(best?.name).toContain('Dalia Online (Natural)');

    const sorted = sortBrowserVoices(windowsVoices, 'es');
    expect(sorted.map((v) => v.name)).toEqual([
      'Microsoft Dalia Online (Natural) - Spanish (Mexico)',
      'Google español',
      'Microsoft Helena Desktop - Spanish (Spain)',
    ]);
  });

  it('returns null when no matching language voice exists', () => {
    const voices = [{ lang: 'en-US', name: 'Google US English' }];
    expect(pickBestVoice(voices, 'ar')).toBeNull();
  });

  it('parses neural and browser voice selection strings', () => {
    expect(parseVoiceSelection('neural:es-MX-DaliaNeural')).toEqual({
      kind: 'neural',
      voiceId: 'es-MX-DaliaNeural',
    });
    expect(parseVoiceSelection('browser:Google español')).toEqual({
      kind: 'browser',
      voiceURI: 'Google español',
    });
  });
});
