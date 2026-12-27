import { ref } from 'vue';
import type { QuizSummary } from './scoring';

export interface CompletedQuiz extends QuizSummary {
  completedAt: string;
}

export const lastQuizResult = ref<CompletedQuiz | null>(null);

export function setLastQuizResult(summary: QuizSummary): CompletedQuiz {
  const result = {
    ...summary,
    completedAt: new Date().toISOString(),
  };
  lastQuizResult.value = result;
  return result;
}
