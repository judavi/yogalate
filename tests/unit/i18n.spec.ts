import { describe, expect, test } from 'vitest';
import uiEn from '@/locales/ui/en.json';
import uiEs from '@/locales/ui/es.json';
import posesEn from '@/locales/poses/en.json';
import posesEs from '@/locales/poses/es.json';
import sequencesEn from '@/locales/sequences/en.json';
import sequencesEs from '@/locales/sequences/es.json';

function flatten(value: unknown, prefix = ''): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => flatten(item, `${prefix}[${index}]`));
  }
  if (value && typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>).flatMap(([key, nested]) => (
      flatten(nested, prefix ? `${prefix}.${key}` : key)
    ));
  }
  return [prefix];
}

describe('i18n parity', () => {
  test('UI keys match between English and Spanish', () => {
    expect(flatten(uiEn).sort()).toEqual(flatten(uiEs).sort());
  });

  test('pose content keys match between English and Spanish', () => {
    expect(flatten(posesEn).sort()).toEqual(flatten(posesEs).sort());
  });

  test('sequence content keys match between English and Spanish', () => {
    expect(flatten(sequencesEn).sort()).toEqual(flatten(sequencesEs).sort());
  });
});
