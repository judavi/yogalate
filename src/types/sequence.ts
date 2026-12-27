import type { PoseDifficulty } from '@/types/pose';

export const SEQUENCE_GOALS = [
  'energize',
  'classic',
  'relief',
  'strength',
  'flexibility',
  'restore',
] as const;

export type SequenceGoal = (typeof SEQUENCE_GOALS)[number];

export interface SequenceStep {
  poseId: string;
  holdSeconds?: number;
  sides?: boolean;
}

export interface YogaSequence {
  id: string;
  difficulty: PoseDifficulty;
  goal: SequenceGoal;
  featured?: boolean;
  steps: SequenceStep[];
}

export interface SequenceStepContent {
  transitionCue: string;
}

export interface SequenceContent {
  title: string;
  description: string;
  goal: string;
  tags: string[];
  steps: SequenceStepContent[];
}

export type SequenceContentMap = Record<string, SequenceContent>;

export interface ResolvedSequenceStep {
  poseId: string;
  holdSeconds: number;
  sides: boolean;
  index: number;
}
