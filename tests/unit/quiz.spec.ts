import { describe, expect, test } from 'vitest';
import {
  buildOptions,
  buildSession,
  isCorrectAnswer,
  recordAnswer,
  resolveSessionCount,
  summarizeQuiz,
} from '@/quiz/scoring';
import type { Pose } from '@/types/pose';

const poses: Pose[] = [
  { id: 'warrior-2', sanskrit_name: 'Virabhadrasana II', image_name: 'warrior-2.webp', category: 'standing', difficulty: 'beginner', sides: true, defaultHoldSeconds: 30, related: ['warrior-1'] },
  { id: 'warrior-1', sanskrit_name: 'Virabhadrasana I', image_name: 'warrior-1.webp', category: 'standing', difficulty: 'beginner', sides: true, defaultHoldSeconds: 30, related: ['warrior-2'] },
  { id: 'tree', sanskrit_name: 'Vrksasana', image_name: 'tree.webp', category: 'balance', difficulty: 'beginner', sides: true, defaultHoldSeconds: 30, related: ['mountain'] },
  { id: 'mountain', sanskrit_name: 'Tadasana', image_name: 'mountain.webp', category: 'standing', difficulty: 'beginner', sides: false, defaultHoldSeconds: 30, related: ['tree'] },
];

describe('quiz scoring', () => {
  test('defaults session sizing and supports all poses', () => {
    expect(resolveSessionCount(10, 48)).toBe(10);
    expect(resolveSessionCount('all', 48)).toBe(48);
    expect(buildSession(poses, 10, () => 0.1)).toHaveLength(4);
  });

  test('compares answers by pose id and records one result per question', () => {
    expect(isCorrectAnswer('warrior-2', 'warrior-2')).toBe(true);
    expect(isCorrectAnswer('Warrior II', 'warrior-2')).toBe(false);

    let answers = recordAnswer([], 'warrior-2', 'tree');
    answers = recordAnswer(answers, 'warrior-2', 'warrior-2');
    expect(answers).toHaveLength(1);
    expect(answers[0].correct).toBe(false);
  });

  test('summarizes missed poses from recorded answers', () => {
    const answers = [
      { poseId: 'warrior-2', selectedId: 'warrior-2', correct: true },
      { poseId: 'tree', selectedId: 'mountain', correct: false },
    ];
    expect(summarizeQuiz(answers)).toEqual({
      total: 2,
      correct: 1,
      incorrect: 1,
      missedPoseIds: ['tree'],
      accuracy: 50,
    });
  });

  test('builds options that include the correct pose id', () => {
    const options = buildOptions(poses[0], poses, {
      'warrior-2': 'Warrior II',
      'warrior-1': 'Warrior I',
      tree: 'Tree',
      mountain: 'Mountain',
    }, () => 0.2);
    expect(options).toHaveLength(3);
    expect(options.some((option) => option.id === 'warrior-2')).toBe(true);
  });
});
