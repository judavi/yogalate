import { Preferences } from '@capacitor/preferences';
import type { QuizSummary } from '@/quiz/scoring';

const PROGRESS_KEY = 'yogalate.progress';

export interface ProgressSession {
  completedAt: string;
  total: number;
  correct: number;
  incorrect: number;
  accuracy: number;
  missedPoseIds: string[];
}

export interface PracticeSession {
  completedAt: string;
  sequenceId: string;
  durationSeconds: number;
  posesCompleted: number;
}

export interface ProgressState {
  sessions: ProgressSession[];
  practices: PracticeSession[];
}

export interface SequencePracticeSummary {
  sequenceId: string;
  durationSeconds: number;
  posesCompleted: number;
}

const emptyState = (): ProgressState => ({ sessions: [], practices: [] });

function normalizeState(value: unknown): ProgressState {
  if (!value || typeof value !== 'object') return emptyState();
  const parsed = value as Partial<ProgressState>;
  return {
    sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
    practices: Array.isArray(parsed.practices) ? parsed.practices : [],
  };
}

export async function loadProgress(): Promise<ProgressState> {
  const { value } = await Preferences.get({ key: PROGRESS_KEY });
  if (!value) return emptyState();
  try {
    return normalizeState(JSON.parse(value));
  } catch {
    return emptyState();
  }
}

async function persist(state: ProgressState): Promise<ProgressState> {
  await Preferences.set({ key: PROGRESS_KEY, value: JSON.stringify(state) });
  return state;
}

export async function saveQuizProgress(summary: QuizSummary): Promise<ProgressState> {
  const current = await loadProgress();
  const session: ProgressSession = {
    completedAt: new Date().toISOString(),
    total: summary.total,
    correct: summary.correct,
    incorrect: summary.incorrect,
    accuracy: summary.accuracy,
    missedPoseIds: summary.missedPoseIds,
  };
  return persist({
    sessions: [session, ...current.sessions].slice(0, 20),
    practices: current.practices,
  });
}

export async function saveSequenceProgress(summary: SequencePracticeSummary): Promise<ProgressState> {
  const current = await loadProgress();
  const practice: PracticeSession = {
    completedAt: new Date().toISOString(),
    sequenceId: summary.sequenceId,
    durationSeconds: summary.durationSeconds,
    posesCompleted: summary.posesCompleted,
  };
  return persist({
    sessions: current.sessions,
    practices: [practice, ...current.practices].slice(0, 20),
  });
}

export function bestAccuracy(state: ProgressState): number {
  return state.sessions.reduce((best, session) => Math.max(best, session.accuracy), 0);
}

export function totalPracticeMinutes(state: ProgressState): number {
  const seconds = state.practices.reduce((total, practice) => total + practice.durationSeconds, 0);
  return Math.round(seconds / 60);
}
