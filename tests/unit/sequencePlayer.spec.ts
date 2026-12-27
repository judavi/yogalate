import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { SequenceEngine } from '@/audio/sequenceEngine';
import {
  clampPoseIndex,
  createSequenceSnapshot,
  formatPracticeClock,
  isSequenceActive,
  nextPoseIndex,
  previousPoseIndex,
  sequenceProgressValue,
} from '@/audio/sequenceState';
import type { SpeechAdapter } from '@/audio/audioEngine';
import { getSequenceById } from '@/data/sequences';
import type { YogaSequence } from '@/types/sequence';

const tinySequence: YogaSequence = {
  id: 'test-flow',
  difficulty: 'beginner',
  goal: 'energize',
  steps: [
    { poseId: 'mountain', holdSeconds: 1, sides: false },
    { poseId: 'tree', holdSeconds: 1, sides: true },
  ],
};

function createSpeech(spoken: string[]): SpeechAdapter {
  return {
    speak(text, options) {
      spoken.push(text);
      options.onend();
    },
    cancel: vi.fn(),
    pause: vi.fn(),
    resume: vi.fn(),
  };
}

async function flushPlayback() {
  await Promise.resolve();
  await Promise.resolve();
  await Promise.resolve();
}

describe('sequence player state', () => {
  test('advances, clamps, and reports progress across poses', () => {
    expect(nextPoseIndex(0, 3)).toBe(1);
    expect(nextPoseIndex(2, 3)).toBe('complete');
    expect(previousPoseIndex(0)).toBe(0);
    expect(previousPoseIndex(2)).toBe(1);
    expect(clampPoseIndex(8, 3)).toBe(2);
    expect(sequenceProgressValue(0, 4)).toBe(0.25);
    expect(sequenceProgressValue(3, 4)).toBe(1);
    expect(isSequenceActive('holding')).toBe(true);
    expect(isSequenceActive('awaiting')).toBe(false);
    expect(formatPracticeClock(125)).toEqual({ minutes: 2, seconds: 5 });
    expect(createSequenceSnapshot(6).autoAdvance).toBe(true);
  });
});

describe('sequence engine transitions', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test('plays transition cues, holds, switches sides, and completes the sequence', async () => {
    const spoken: string[] = [];
    const completed: string[] = [];
    const engine = new SequenceEngine({
      locale: 'en',
      sequence: tinySequence,
      getSteps: (poseId) => ([
        { id: 'intro', text: `${poseId} intro` },
        { id: 'setup', text: `${poseId} setup` },
        { id: 'enter', text: `${poseId} enter` },
        { id: 'hold', text: `${poseId} hold` },
        { id: 'breathe', text: `${poseId} breathe` },
        { id: 'exit', text: `${poseId} exit` },
      ]),
      getTransitionCue: (index) => `cue-${index}`,
      speech: createSpeech(spoken),
      fetchJson: async (url) => (url.includes('/music/') ? { tracks: [] } : { poses: {} }),
      onComplete: () => {
        completed.push('done');
      },
    });

    await engine.init();
    await engine.play();
    expect(spoken[0]).toBe('cue-0');
    expect(spoken).toContain('mountain intro');
    expect(engine.getState().status).toBe('holding');
    expect(engine.getState().poseIndex).toBe(0);

    await vi.advanceTimersByTimeAsync(1000);
    await flushPlayback();
    expect(engine.getState().poseIndex).toBe(1);
    expect(spoken).toContain('cue-1');
    expect(engine.getState().narrator.side).toBe('left');
    expect(engine.getState().status).toBe('holding');

    await vi.advanceTimersByTimeAsync(1000);
    await flushPlayback();
    expect(engine.getState().narrator.side).toBe('right');
    expect(engine.getState().status).toBe('holding');

    await vi.advanceTimersByTimeAsync(1000);
    await flushPlayback();
    expect(engine.getState().status).toBe('completed');
    expect(completed).toEqual(['done']);
    engine.dispose();
  });

  test('honors previous, next, replay, and auto-advance off', async () => {
    const spoken: string[] = [];
    const engine = new SequenceEngine({
      locale: 'en',
      sequence: tinySequence,
      getSteps: (poseId) => ([
        { id: 'intro', text: `${poseId} intro` },
        { id: 'setup', text: `${poseId} setup` },
        { id: 'enter', text: `${poseId} enter` },
        { id: 'hold', text: `${poseId} hold` },
        { id: 'breathe', text: `${poseId} breathe` },
        { id: 'exit', text: `${poseId} exit` },
      ]),
      getTransitionCue: (index) => `cue-${index}`,
      speech: createSpeech(spoken),
      fetchJson: async (url) => (url.includes('/music/') ? { tracks: [] } : { poses: {} }),
    });

    await engine.init();
    engine.setAutoAdvance(false);
    await engine.play();
    await vi.advanceTimersByTimeAsync(1000);
    await flushPlayback();
    expect(engine.getState().status).toBe('awaiting');
    expect(engine.getState().poseIndex).toBe(1);

    await engine.previousPose();
    expect(engine.getState().poseIndex).toBe(0);

    await engine.nextPose();
    expect(engine.getState().poseIndex).toBe(1);

    await engine.replayPose();
    expect(engine.getState().poseIndex).toBe(1);
    expect(engine.getState().narrator.stepIndex).toBeGreaterThanOrEqual(0);

    const morning = getSequenceById('morning-wake-up');
    expect(morning?.steps[0].poseId).toBe('easy');
    engine.dispose();
  });
});
