import { describe, expect, test } from 'vitest';
import { poses } from '@/data/poses';

describe('Yogalate starter smoke test', () => {
  test('loads the pose catalog', () => {
    expect(poses.length).toBeGreaterThan(0);
    expect(poses[0]).toHaveProperty('id');
  });
});
