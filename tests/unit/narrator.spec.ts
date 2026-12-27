import { describe, expect, test, vi } from 'vitest';
import { AudioEngine, type SpeechAdapter } from '@/audio/audioEngine';
import {
  buildNarratorSteps,
  duckedMusicVolume,
  nextSide,
  nextStepIndex,
  previousStepIndex,
  shouldHoldAfterStep,
} from '@/audio/narratorState';

const script = {
  intro: 'Intro',
  steps: {
    setup: 'Setup',
    enter: 'Enter',
    hold: 'Hold',
    breathe: 'Breathe',
    exit: 'Exit',
  },
  breath: 'Breathe slowly',
  cautions: 'Move gently',
};

describe('narrator state', () => {
  test('builds the six narrator steps in order', () => {
    expect(buildNarratorSteps(script).map((step) => step.id)).toEqual([
      'intro',
      'setup',
      'enter',
      'hold',
      'breathe',
      'exit',
    ]);
  });

  test('advances, repeats bounds, and holds after the hold cue', () => {
    expect(nextStepIndex(0)).toBe(1);
    expect(nextStepIndex(5)).toBe('complete');
    expect(previousStepIndex(0)).toBe(0);
    expect(shouldHoldAfterStep('hold')).toBe(true);
    expect(nextSide(null, true)).toBe('left');
    expect(nextSide('left', true)).toBe('right');
    expect(nextSide('right', true)).toBe('done');
  });

  test('ducks background music while the narrator is speaking', () => {
    expect(duckedMusicVolume(0.5, false)).toBe(0.5);
    expect(duckedMusicVolume(0.5, true)).toBeCloseTo(0.14);
  });
});

describe('audio engine fallback', () => {
  test('falls back to speech when narrator clips are not bundled', async () => {
    const spoken: string[] = [];
    const speech: SpeechAdapter = {
      speak(text, options) {
        spoken.push(text);
        options.onend();
      },
      cancel: vi.fn(),
      pause: vi.fn(),
      resume: vi.fn(),
    };

    const engine = new AudioEngine({
      locale: 'en',
      poseId: 'warrior-2',
      steps: buildNarratorSteps(script),
      holdSeconds: 1,
      sides: false,
      speech,
      fetchJson: async (url) => {
        if (url.includes('/music/')) return { tracks: [] };
        return { poses: {} };
      },
    });

    await engine.init();
    expect(engine.getState().usingSpeechFallback).toBe(true);
    await engine.play();
    expect(spoken[0]).toBe('Intro');
    engine.dispose();
  });
});
