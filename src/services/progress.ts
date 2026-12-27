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

export interface ProgressState {
  sessions: ProgressSession[];
}

const emptyState = (): ProgressState => ({ sessions: [] });

export async function loadProgress(): Promise<ProgressState> {
  const { value } = await Preferences.get({ key: PROGRESS_KEY });
  if (!value) return emptyState();
  try {
    const parsed = JSON.parse(value) as ProgressState;
    return { sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [] };
  } catch {
    return emptyState();
  }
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
  const next = { sessions: [session, ...current.sessions].slice(0, 20) };
  await Preferences.set({ key: PROGRESS_KEY, value: JSON.stringify(next) });
  return next;
}

export function bestAccuracy(state: ProgressState): number {
  return state.sessions.reduce((best, session) => Math.max(best, session.accuracy), 0);
}
