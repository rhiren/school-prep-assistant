import type { Question, TestAttempt, TestSet } from "../domain/models";
import { compareQuestionAnswer } from "../utils/answerNormalization";

export const CHECK_DELAY_MS = 7 * 24 * 60 * 60 * 1000;
export function checkAvailability(attempts: TestAttempt[], testSet: TestSet, now = Date.now()) {
  if (attempts.some(a => a.testSetId === testSet.id || a.questionIds.some(id => id.startsWith(`${testSet.id}-`)))) {
    return { ready: false, label: "Completed", priorPracticeAt: null };
  }
  const prior = attempts.filter(a => !a.understandingCheck && !a.testSetId?.includes("understanding-check") && !/^(winter26-|amc8-27-)/.test(a.testSetId ?? ""))
    .map(a => a.submittedAt).filter(date => Number.isFinite(Date.parse(date)))
    .sort().reverse()[0];
  if (!prior) return { ready: false, label: "Available after practice", priorPracticeAt: null };
  const due = Date.parse(prior) + CHECK_DELAY_MS;
  return { ready: now >= due, label: now >= due ? "Start understanding check" : `Available ${new Date(due).toLocaleDateString()}`, priorPracticeAt: prior };
}

export function firstRecordedAnswer(attempt: TestAttempt, id: string) {
  const entries = (attempt.answerHistory?.[id] ?? []).filter(e =>
    e.response.trim() && (e.inputMethod === "choice" || e.committed === true));
  // A missing beginning or multiple starts cannot establish the first response.
  const starts = entries.filter(e => e.previousResponse === null || e.previousResponse === "");
  return starts.length === 1 && starts[0] === entries[0] ? entries[0] : undefined;
}

export function summarizeUnderstandingCheck(attempt: TestAttempt, questions: Question[]) {
  let observed = 0, firstCorrect = 0;
  const groups = { foundation: { correct: 0, total: 0 }, transfer: { correct: 0, total: 0 } };
  for (const question of questions) {
    const first = firstRecordedAnswer(attempt, question.id);
    if (first) {
      observed++;
      if (compareQuestionAnswer(question, first.response).isCorrect) firstCorrect++;
    }
    const group = question.tags.includes("check-foundation") ? groups.foundation : groups.transfer;
    group.total++;
    if (attempt.results.find(r => r.questionId === question.id)?.isCorrect) group.correct++;
  }
  const start = Date.parse(attempt.durationSignal?.startedAt ?? attempt.submittedAt);
  const prior = Date.parse(attempt.understandingCheck?.priorPracticeAt ?? "");
  return { observed, firstCorrect, groups,
    daysSincePractice: Number.isFinite(prior) ? Math.floor((start - prior) / 86400000) : null,
    support: attempt.understandingCheck?.support ?? null };
}
