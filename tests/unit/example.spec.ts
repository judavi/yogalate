import { describe, expect, test } from 'vitest';
import yogaData from '@/data/yogaData.json';

describe('yoga pose catalog', () => {
  test('contains pose entries with the fields the UI expects', () => {
    expect(yogaData.length).toBeGreaterThan(0);

    for (const pose of yogaData) {
      expect(pose.english_name).toBeTruthy();
      expect(pose.sanskrit_name).toBeTruthy();
      expect(pose.image_name).toMatch(/\.jpg$/);
      expect(Array.isArray(pose.cues)).toBe(true);
      expect(pose.cues.length).toBeGreaterThan(0);
    }
  });

  test('uses unique English pose names', () => {
    const names = yogaData.map((pose) => pose.english_name);
    expect(new Set(names).size).toBe(names.length);
  });
});
