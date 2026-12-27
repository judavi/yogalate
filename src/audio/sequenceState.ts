import type { NarratorSnapshot, PlaybackSpeed } from '@/audio/narratorState';
import { createNarratorSnapshot } from '@/audio/narratorState';

export type SequencePlayerStatus =
  | 'idle'
  | 'playing'
  | 'paused'
  | 'holding'
  | 'transitioning'
  | 'awaiting'
  | 'completed';

export interface SequencePlayerSnapshot {
  status: SequencePlayerStatus;
  poseIndex: number;
  poseCount: number;
  autoAdvance: boolean;
  elapsedSeconds: number;
  transitionCue: string;
  narrator: NarratorSnapshot;
}

export function createSequenceSnapshot(
  poseCount: number,
  partial: Partial<SequencePlayerSnapshot> = {},
): SequencePlayerSnapshot {
  return {
    status: 'idle',
    poseIndex: 0,
    poseCount,
    autoAdvance: true,
    elapsedSeconds: 0,
    transitionCue: '',
    narrator: createNarratorSnapshot(),
    ...partial,
  };
}

export function clampPoseIndex(index: number, poseCount: number): number {
  return Math.min(Math.max(index, 0), Math.max(poseCount - 1, 0));
}

export function nextPoseIndex(index: number, poseCount: number): number | 'complete' {
  if (index >= poseCount - 1) return 'complete';
  return index + 1;
}

export function previousPoseIndex(index: number): number {
  return Math.max(0, index - 1);
}

export function sequenceProgressValue(poseIndex: number, poseCount: number): number {
  if (poseCount <= 0) return 0;
  return Math.min(1, (poseIndex + 1) / poseCount);
}

export function isSequenceActive(status: SequencePlayerStatus): boolean {
  return status === 'playing' || status === 'holding' || status === 'transitioning';
}

export function formatPracticeClock(totalSeconds: number): { minutes: number; seconds: number } {
  const safe = Math.max(0, Math.floor(totalSeconds));
  return {
    minutes: Math.floor(safe / 60),
    seconds: safe % 60,
  };
}

export function withNarrator(
  snapshot: SequencePlayerSnapshot,
  narrator: NarratorSnapshot,
): SequencePlayerSnapshot {
  const status = snapshot.status === 'completed' || snapshot.status === 'awaiting' || snapshot.status === 'transitioning'
    ? snapshot.status
    : narrator.status === 'holding'
      ? 'holding'
      : narrator.status === 'paused'
        ? 'paused'
        : narrator.status === 'playing'
          ? 'playing'
          : snapshot.status;
  return {
    ...snapshot,
    narrator,
    status,
  };
}

export function applySpeed(snapshot: SequencePlayerSnapshot, speed: PlaybackSpeed): SequencePlayerSnapshot {
  return {
    ...snapshot,
    narrator: {
      ...snapshot.narrator,
      speed,
    },
  };
}
