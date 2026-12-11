import { describe, expect, it } from 'vitest';
import {
  findVersionWithLanguage,
  getDefaultComparisonVersion,
  getOrderedComparisonGroups,
} from './bibleVersions';

describe('bibleVersions comparison helpers', () => {
  it('picks a different version in the same language by default', () => {
    const defEs = getDefaultComparisonVersion('es', 'spa_r09');
    expect(defEs.language).toBe('es');
    expect(defEs.version.id).not.toBe('spa_r09');

    const defEn = getDefaultComparisonVersion('en', 'BSB');
    expect(defEn.language).toBe('en');
    expect(defEn.version.id).not.toBe('BSB');
  });

  it('finds version metadata and owning language across all languages', () => {
    expect(findVersionWithLanguage('BSB')?.language).toBe('en');
    expect(findVersionWithLanguage('arb_vdv')?.language).toBe('ar');
    expect(findVersionWithLanguage('cmn_cu1')?.language).toBe('zh');
    expect(findVersionWithLanguage('unknown')).toBeNull();
  });

  it('orders comparison groups with active language first and excludes primary version', () => {
    const groups = getOrderedComparisonGroups('pt', 'por_blj');
    expect(groups[0].language).toBe('pt');
    expect(groups[0].versions.some((v) => v.id === 'por_blj')).toBe(false);
    expect(groups.length).toBe(5);
  });
});
