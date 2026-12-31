import type { TestAttempt } from "../domain/models";
import { notebookEntry } from "./winter";

// A skipped item is pacing evidence, not a wrong strategy.
export function reviewPriorities(attempts: TestAttempt[], kind: "missed" | "reinforce" = "missed") {
  const missed = new Map<string, number>();
  for (const attempt of attempts) {
    for (const result of attempt.results) {
      const entry = notebookEntry(attempt, result);
      if (entry?.kind === kind) {
        missed.set(entry.topic, (missed.get(entry.topic) ?? 0) + 1);
      }
    }
  }
  return missed;
}
