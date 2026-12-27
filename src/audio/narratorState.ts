import { NARRATOR_STEP_IDS, type NarratorStep, type NarratorStepId, type PoseNarratorScript } from '@/types/pose';

export type NarratorStatus = 'idle' | 'playing' | 'paused' | 'holding' | 'completed';
export type PracticeSide = 'left' | 'right' | null;
export type PlaybackSpeed = 0.75 | 1 | 1.25;

export interface NarratorSnapshot {
  status: NarratorStatus;
  stepIndex: number;
  speed: PlaybackSpeed;
  holdRemaining: number;
  side: PracticeSide;
  voiceVolume: number;
  musicVolume: number;
  musicTrackId: string | null;
  usingSpeechFallback: boolean;
}

export function buildNarratorSteps(script: PoseNarratorScript): NarratorStep[] {
  return [
    { id: 'intro', text: script.intro },
    { id: 'setup', text: script.steps.setup },
    { id: 'enter', text: script.steps.enter },
    { id: 'hold', text: script.steps.hold },
    { id: 'breathe', text: script.steps.breathe },
    { id: 'exit', text: script.steps.exit },
  ];
}

export function createNarratorSnapshot(partial: Partial<NarratorSnapshot> = {}): NarratorSnapshot {
  return {
    status: 'idle',
    stepIndex: 0,
    speed: 1,
    holdRemaining: 0,
    side: null,
    voiceVolume: 1,
    musicVolume: 0.35,
    musicTrackId: null,
    usingSpeechFallback: true,
    ...partial,
  };
}

export function clampStepIndex(index: number, total: number = NARRATOR_STEP_IDS.length): number {
  return Math.min(Math.max(index, 0), Math.max(total - 1, 0));
}

export function nextStepIndex(index: number, total: number = NARRATOR_STEP_IDS.length): number | 'complete' {
  if (index >= total - 1) return 'complete';
  return index + 1;
}

export function previousStepIndex(index: number): number {
  return Math.max(0, index - 1);
}

export function stepIdAt(index: number): NarratorStepId {
  return NARRATOR_STEP_IDS[clampStepIndex(index)];
}

export function shouldHoldAfterStep(stepId: NarratorStepId): boolean {
  return stepId === 'hold';
}

export function nextSide(current: PracticeSide, sides: boolean): PracticeSide | 'done' {
  if (!sides) return 'done';
  if (current === 'left') return 'right';
  if (current === 'right') return 'done';
  return 'left';
}

export function duckedMusicVolume(musicVolume: number, speaking: boolean, duckRatio = 0.28): number {
  if (!speaking) return musicVolume;
  return Math.max(0, musicVolume * duckRatio);
}
