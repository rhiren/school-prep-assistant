import amc from "../../public/content/amc8/plan.json";
import topics from "../../public/content/amc8/topics.json";
export const amcTopics: Record<string,string> = topics;
export const amcPlan: Assignment[] = amc;
export const isAmc = (id?: string) => amc.some(t => t.testId === id);
export function timedMinutes(id?: string) {
  const stage = amc.find(t => t.testId === id)?.stage;
  return stage === "Mock" || stage === "Challenge" ? 40 : stage === "Speed" ? 10 : 0;
}
export const mockDeadline = (s?: Pick<TestSession, "testSetId" | "createdAt"> | null) =>
  s && timedMinutes(s.testSetId) ? Date.parse(s.createdAt) + timedMinutes(s.testSetId) * 60000 : undefined;

import plan from "../../public/content/winter26/plan.json";
import extras from "../../public/content/enrichment26/plan.json";
import type { TestAttempt, TestSession } from "../domain/models";
import { CHECK_DELAY_MS, firstRecordedAnswer } from "./understandingChecks";

export const winterPlan = plan;
export type Assignment = typeof plan[number] | (typeof amc[number] & {tutorial?: undefined});
export const enrichmentPlan: Assignment[] = extras;
export const holidayPlan = [...winterPlan, ...enrichmentPlan];
export const assignmentPlan = [...holidayPlan, ...amcPlan];
export const winterTask = (id?: string) => assignmentPlan.find(t => t.testId === id);
export const isEnrichment = (id?: string) => enrichmentPlan.some(t => t.testId === id);

export function notebookEntry(a: TestAttempt, r: TestAttempt["results"][number]) {
  const topic = amcTopics[r.questionId];
  if (!topic || !isAmc(a.testSetId) || !r.submittedAnswer?.trim()) return;
  if (!r.isCorrect) return { topic, kind: "missed" as const };
  // All AMC banks are choice-only. Use exact option identity, not numeric equivalence.
  const first = firstRecordedAnswer(a, r.questionId);
  if (first?.inputMethod === "choice" && first.response.trim() !== r.correctAnswer.trim()) {
    return { topic, kind: "reinforce" as const, first: first.response };
  }
}

export function notebookDue(title:string, attempts:TestAttempt[]) {
  const misses = attempts.filter(a => a.results.some(r => notebookEntry(a,r)?.topic === title));
  const first = Math.min(...misses.map(a=>Date.parse(a.submittedAt)).filter(Number.isFinite));
  return Number.isFinite(first) ? first + 72 * 3600000 : null;
}

export function winterState(task: Assignment, attempts: TestAttempt[], sessions: TestSession[], now = Date.now()) {
  const completed = attempts.find(a => a.testSetId === task.testId);
  const saved = sessions.find(s => s.testSetId === task.testId && s.status === "in_progress");
  if (task.stage === "Notebook") {
    const due = notebookDue(task.title, attempts);
    const locked = due === null ? "No missed or corrected answers" : due > now ?
      "Opens " + new Date(due).toLocaleString([], {month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}) : "";
    return { completed, saved, locked: saved || completed ? "" : locked, priorPracticeAt: undefined };
  }
  if (isEnrichment(task.testId) || isAmc(task.testId)) return { completed, saved, locked: "", priorPracticeAt: undefined };
  const subject = plan.filter(t => t.subject === task.subject);
  const previous = subject[subject.findIndex(t => t.testId === task.testId) - 1];
  const prior = previous && attempts.find(a => a.testSetId === previous.testId);
  let locked = "";
  let priorPracticeAt = prior?.submittedAt;
  if (previous && !prior) locked = "Finish " + previous.stage + " first";
  if (task.stage === "Understanding Check" && prior) {
    // Include ordinary practice on the anchor concept, not other diagnostic forms.
    priorPracticeAt = attempts.filter(a => a.conceptId === task.conceptId &&
      !a.understandingCheck && (!winterTask(a.testSetId) || a.testSetId === previous.testId))
      .map(a => a.submittedAt).sort().pop() ?? prior.submittedAt;
    const due = Date.parse(priorPracticeAt) + CHECK_DELAY_MS;
    if (!(due <= now)) locked = "Opens " + new Date(due).toLocaleString([], {
      month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
    });
  }
  return { completed, saved, locked: saved || completed ? "" : locked, priorPracticeAt };
}
