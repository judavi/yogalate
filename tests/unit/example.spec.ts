import { describe, expect, test } from 'vitest';
import yogaData from '@/data/yogaData.json';
import enPoses from '@/locales/poses/en.json';

describe('yoga pose catalog', () => {
  test('contains pose entries with the fields the UI expects', () => {
    expect(yogaData.length).toBeGreaterThan(0);

    for (const pose of yogaData) {
      expect(pose.id).toBeTruthy();
      expect(pose.sanskrit_name).toBeTruthy();
      expect(pose.image_name).toBe(`${pose.id}.webp`);
      expect(pose.category).toBeTruthy();
      expect(pose.difficulty).toBeTruthy();
      expect(typeof pose.sides).toBe('boolean');
      expect(pose.defaultHoldSeconds).toBeGreaterThan(0);
      expect(Array.isArray(pose.related)).toBe(true);

      const content = enPoses[pose.id as keyof typeof enPoses];
      expect(content?.name).toBeTruthy();
      expect(Array.isArray(content?.cues)).toBe(true);
      expect(content?.cues.length).toBeGreaterThan(0);
    }
  });

  test('uses unique pose ids and English names', () => {
    const ids = yogaData.map((pose) => pose.id);
    const names = yogaData.map((pose) => enPoses[pose.id as keyof typeof enPoses].name);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(names).size).toBe(names.length);
  });
});
