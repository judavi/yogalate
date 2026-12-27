import sequencesData from './sequences.json';
import { getPoseById } from '@/data/poses';
import type { Pose } from '@/types/pose';
import type { ResolvedSequenceStep, SequenceStep, YogaSequence } from '@/types/sequence';

export const NARRATION_SECONDS_PER_SIDE = 16;
export const TRANSITION_SECONDS = 3;

export const sequences = sequencesData as YogaSequence[];

const sequenceById = new Map(sequences.map((sequence) => [sequence.id, sequence]));

export function getSequenceById(id: string | undefined | null): YogaSequence | undefined {
  if (!id) return undefined;
  return sequenceById.get(id);
}

export function getFeaturedSequence(): YogaSequence | undefined {
  return sequences.find((sequence) => sequence.featured) ?? sequences[0];
}

export function resolveSequenceStep(step: SequenceStep, index = 0): ResolvedSequenceStep | undefined {
  const pose = getPoseById(step.poseId);
  if (!pose) return undefined;
  return {
    poseId: step.poseId,
    holdSeconds: step.holdSeconds ?? pose.defaultHoldSeconds,
    sides: step.sides ?? pose.sides,
    index,
  };
}

export function resolveSequenceSteps(sequence: YogaSequence): ResolvedSequenceStep[] {
  return sequence.steps
    .map((step, index) => resolveSequenceStep(step, index))
    .filter((step): step is ResolvedSequenceStep => Boolean(step));
}

export function getSequencePoses(sequence: YogaSequence): Pose[] {
  const seen = new Set<string>();
  const poses: Pose[] = [];
  for (const step of sequence.steps) {
    if (seen.has(step.poseId)) continue;
    const pose = getPoseById(step.poseId);
    if (!pose) continue;
    seen.add(step.poseId);
    poses.push(pose);
  }
  return poses;
}

export function stepDurationSeconds(step: ResolvedSequenceStep): number {
  const sides = step.sides ? 2 : 1;
  return (step.holdSeconds + NARRATION_SECONDS_PER_SIDE) * sides + TRANSITION_SECONDS;
}

export function sequenceDurationSeconds(sequence: YogaSequence): number {
  return resolveSequenceSteps(sequence).reduce((total, step) => total + stepDurationSeconds(step), 0);
}

export function sequenceDurationMinutes(sequence: YogaSequence): number {
  return Math.max(1, Math.round(sequenceDurationSeconds(sequence) / 60));
}

export function formatDurationMinutes(totalSeconds: number): number {
  return Math.max(1, Math.round(totalSeconds / 60));
}
