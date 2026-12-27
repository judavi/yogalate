import { describe, expect, test } from 'vitest';
import yogaData from '@/data/yogaData.json';
import sequencesData from '@/data/sequences.json';
import enSequences from '@/locales/sequences/en.json';
import esSequences from '@/locales/sequences/es.json';
import uiEn from '@/locales/ui/en.json';
import uiEs from '@/locales/ui/es.json';
import {
  getSequenceById,
  resolveSequenceSteps,
  sequenceDurationMinutes,
  sequenceDurationSeconds,
  sequences,
} from '@/data/sequences';
import { SEQUENCE_GOALS, type SequenceContentMap, type YogaSequence } from '@/types/sequence';
import { POSE_DIFFICULTIES, type Pose } from '@/types/pose';

const poses = yogaData as Pose[];
const poseIds = new Set(poses.map((pose) => pose.id));
const catalog = sequencesData as YogaSequence[];
const en = enSequences as SequenceContentMap;
const es = esSequences as SequenceContentMap;

const DURATION_RANGES: Record<string, { min: number; max: number }> = {
  'morning-wake-up': { min: 5, max: 7 },
  'sun-salutation-a': { min: 6, max: 8 },
  'quick-desk-reset': { min: 4, max: 5 },
  'strength-balance-flow': { min: 10, max: 12 },
  'deep-hip-hamstring': { min: 8, max: 10 },
  'evening-wind-down': { min: 7, max: 9 },
};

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

describe('sequence catalog', () => {
  test('includes the six curated sequences with unique ids', () => {
    expect(sequences).toHaveLength(6);
    expect(sequences.map((sequence) => sequence.id)).toEqual([
      'morning-wake-up',
      'sun-salutation-a',
      'quick-desk-reset',
      'strength-balance-flow',
      'deep-hip-hamstring',
      'evening-wind-down',
    ]);
    expect(getSequenceById('morning-wake-up')?.featured).toBe(true);
  });

  test('every sequence poseId exists in the pose catalog', () => {
    for (const sequence of catalog) {
      expect(POSE_DIFFICULTIES).toContain(sequence.difficulty);
      expect(SEQUENCE_GOALS).toContain(sequence.goal);
      expect(sequence.steps.length).toBeGreaterThan(0);
      for (const step of sequence.steps) {
        expect(poseIds.has(step.poseId)).toBe(true);
        if (step.holdSeconds !== undefined) {
          expect(step.holdSeconds).toBeGreaterThan(0);
        }
        if (step.sides !== undefined) {
          expect(typeof step.sides).toBe('boolean');
        }
      }
      expect(resolveSequenceSteps(sequence)).toHaveLength(sequence.steps.length);
    }
  });

  test('computes total duration from holds, narration, sides, and transitions', () => {
    for (const sequence of sequences) {
      const seconds = sequenceDurationSeconds(sequence);
      const minutes = sequenceDurationMinutes(sequence);
      const range = DURATION_RANGES[sequence.id];
      expect(seconds).toBeGreaterThan(0);
      expect(minutes).toBeGreaterThanOrEqual(range.min);
      expect(minutes).toBeLessThanOrEqual(range.max);
    }

    const desk = getSequenceById('quick-desk-reset');
    expect(desk).toBeTruthy();
    const twist = resolveSequenceSteps(desk!).find((step) => step.poseId === 'seated-spinal-twist');
    expect(twist?.sides).toBe(true);
    expect(sequenceDurationSeconds(desk!)).toBeGreaterThan(
      resolveSequenceSteps(desk!).reduce((total, step) => total + step.holdSeconds, 0),
    );
  });

  test('English and Spanish sequence copy covers every sequence and step cue', () => {
    expect(flatten(en).sort()).toEqual(flatten(es).sort());
    expect(flatten(uiEn).sort()).toEqual(flatten(uiEs).sort());

    for (const sequence of sequences) {
      for (const catalogCopy of [en, es]) {
        const content = catalogCopy[sequence.id];
        expect(content?.title).toBeTruthy();
        expect(content?.description).toBeTruthy();
        expect(content?.goal).toBeTruthy();
        expect(content?.tags.length).toBeGreaterThan(0);
        expect(content?.steps).toHaveLength(sequence.steps.length);
        for (const step of content.steps) {
          expect(step.transitionCue).toBeTruthy();
        }
      }
    }
  });
});
