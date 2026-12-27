export const POSE_CATEGORIES = [
  'standing',
  'seated',
  'backbend',
  'balance',
  'inversion',
  'restorative',
] as const;

export const POSE_DIFFICULTIES = ['beginner', 'intermediate', 'advanced'] as const;

export type PoseCategory = (typeof POSE_CATEGORIES)[number];
export type PoseDifficulty = (typeof POSE_DIFFICULTIES)[number];

export interface Pose {
  id: string;
  sanskrit_name: string;
  image_name: string;
  category: PoseCategory;
  difficulty: PoseDifficulty;
  sides: boolean;
  defaultHoldSeconds: number;
  related: string[];
}

export interface PoseNarratorScript {
  intro: string;
  steps: {
    setup: string;
    enter: string;
    hold: string;
    breathe: string;
    exit: string;
  };
  breath: string;
  cautions: string;
}

export interface PoseContent {
  name: string;
  cues: string[];
  narrator: PoseNarratorScript;
}

export type PoseContentMap = Record<string, PoseContent>;

export const NARRATOR_STEP_IDS = [
  'intro',
  'setup',
  'enter',
  'hold',
  'breathe',
  'exit',
] as const;

export type NarratorStepId = (typeof NARRATOR_STEP_IDS)[number];

export interface NarratorStep {
  id: NarratorStepId;
  text: string;
}
