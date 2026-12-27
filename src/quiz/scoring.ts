import type { Pose } from '@/types/pose';

export type SessionLength = 5 | 10 | 20 | 'all';

export interface QuizOption {
  id: string;
  label: string;
}

export interface QuizQuestion {
  poseId: string;
  options: QuizOption[];
}

export interface QuizAnswer {
  poseId: string;
  selectedId: string;
  correct: boolean;
}

export interface QuizSummary {
  total: number;
  correct: number;
  incorrect: number;
  missedPoseIds: string[];
  accuracy: number;
}

export function resolveSessionCount(length: SessionLength, totalPoses: number): number {
  if (length === 'all') return totalPoses;
  return Math.min(length, totalPoses);
}

export function shuffle<T>(items: T[], random: () => number = Math.random): T[] {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

export function buildSession(poses: Pose[], length: SessionLength, random: () => number = Math.random): Pose[] {
  return shuffle(poses, random).slice(0, resolveSessionCount(length, poses.length));
}

export function buildOptions(
  correct: Pose,
  pool: Pose[],
  labels: Record<string, string>,
  random: () => number = Math.random,
  optionCount = 3,
): QuizOption[] {
  const distractors = shuffle(
    pool.filter((pose) => pose.id !== correct.id),
    random,
  ).slice(0, Math.max(0, optionCount - 1));

  return shuffle([correct, ...distractors], random).map((pose) => ({
    id: pose.id,
    label: labels[pose.id] ?? pose.id,
  }));
}

export function isCorrectAnswer(selectedId: string, poseId: string): boolean {
  return selectedId === poseId;
}

export function recordAnswer(answers: QuizAnswer[], poseId: string, selectedId: string): QuizAnswer[] {
  if (answers.some((answer) => answer.poseId === poseId)) {
    return answers;
  }
  return [
    ...answers,
    {
      poseId,
      selectedId,
      correct: isCorrectAnswer(selectedId, poseId),
    },
  ];
}

export function summarizeQuiz(answers: QuizAnswer[]): QuizSummary {
  const correct = answers.filter((answer) => answer.correct).length;
  const missedPoseIds = answers.filter((answer) => !answer.correct).map((answer) => answer.poseId);
  const total = answers.length;
  return {
    total,
    correct,
    incorrect: total - correct,
    missedPoseIds,
    accuracy: total > 0 ? Math.round((correct / total) * 100) : 0,
  };
}
