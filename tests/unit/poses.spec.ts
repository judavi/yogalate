import { describe, expect, test } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import yogaData from '@/data/yogaData.json';
import enPoses from '@/locales/poses/en.json';
import esPoses from '@/locales/poses/es.json';
import { POSE_CATEGORIES, POSE_DIFFICULTIES, type Pose } from '@/types/pose';

const poses = yogaData as Pose[];
const imageDir = path.resolve(__dirname, '../../public/posesBasic');

describe('pose data integrity', () => {
  test('includes reverse warrior and unique slug ids', () => {
    const ids = poses.map((pose) => pose.id);
    expect(ids).toContain('reverse-warrior');
    expect(ids).toContain('warrior-2');
    expect(new Set(ids).size).toBe(ids.length);
    expect(poses).toHaveLength(48);
  });

  test('every pose has required metadata and a matching illustration', () => {
    for (const pose of poses) {
      expect(pose.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(POSE_CATEGORIES).toContain(pose.category);
      expect(POSE_DIFFICULTIES).toContain(pose.difficulty);
      expect(typeof pose.sides).toBe('boolean');
      expect(pose.defaultHoldSeconds).toBeGreaterThan(0);
      expect(pose.related.length).toBeGreaterThan(0);
      expect(fs.existsSync(path.join(imageDir, pose.image_name))).toBe(true);
      for (const relatedId of pose.related) {
        expect(poses.some((candidate) => candidate.id === relatedId)).toBe(true);
        expect(relatedId).not.toBe(pose.id);
      }
    }
  });

  test('locale pose files cover every catalog id with narrator scripts', () => {
    for (const pose of poses) {
      for (const catalog of [enPoses, esPoses]) {
        const content = catalog[pose.id as keyof typeof catalog];
        expect(content?.name).toBeTruthy();
        expect(content?.cues.length).toBeGreaterThan(0);
        expect(content?.narrator.intro).toBeTruthy();
        expect(content?.narrator.steps.setup).toBeTruthy();
        expect(content?.narrator.steps.enter).toBeTruthy();
        expect(content?.narrator.steps.hold).toBeTruthy();
        expect(content?.narrator.steps.breathe).toBeTruthy();
        expect(content?.narrator.steps.exit).toBeTruthy();
        expect(content?.narrator.breath).toBeTruthy();
        expect(content?.narrator.cautions).toBeTruthy();
      }
    }
  });
});
