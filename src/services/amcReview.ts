import type { TestAttempt } from "../domain/models";
import { isAmc, amcTopics as topicById } from "./winter";

// A skipped item is pacing evidence, not a wrong strategy.
export function reviewPriorities(attempts: TestAttempt[]) {
  const missed = new Map<string, number>();
  for (const attempt of attempts) {
    if (!isAmc(attempt.testSetId)) continue;
    for (const result of attempt.results) {
      const topic = topicById[result.questionId];
      if (topic && !result.isCorrect && result.submittedAnswer?.trim()) {
        missed.set(topic, (missed.get(topic) ?? 0) + 1);
      }
    }
  }
  return missed;
}
