import type { AnswerHistoryEntry, ProgressRecord, TestAttempt, TestSession } from "../domain/models";
import type { ProgressSnapshot } from "./dataTransferService";

const time = (value?: string | null) => Date.parse(value ?? "") || 0;
function newer<T>(a: T, b: T, date: (v: T) => string | null | undefined): T {
  const delta = time(date(b)) - time(date(a));
  return delta > 0 || (delta === 0 && JSON.stringify(b) > JSON.stringify(a)) ? b : a;
}

function history(a: TestSession["answerHistory"], b: TestSession["answerHistory"]) {
  if (!a && !b) return undefined;
  const result: Record<string, AnswerHistoryEntry[]> = {};
  for (const key of new Set([...Object.keys(a ?? {}), ...Object.keys(b ?? {})])) {
    const entries = [...(a?.[key] ?? []), ...(b?.[key] ?? [])];
    const identity = (e: AnswerHistoryEntry) => JSON.stringify([e.questionId, e.response, e.previousResponse, e.inputMethod, e.committed, e.answeredAt]);
    result[key] = [...new Map(entries.map(e => [identity(e), e])).values()]
      .sort((x, y) => time(x.answeredAt) - time(y.answeredAt) || JSON.stringify(x).localeCompare(JSON.stringify(y)));
  }
  return result;
}

export function mergeSession(a: TestSession | null, b: TestSession): TestSession {
  if (!a) return b;
  if (a.studentId !== b.studentId || a.id !== b.id || JSON.stringify(a.questionIds) !== JSON.stringify(b.questionIds)) {
    throw new Error("Conflicting session identity. Local work has been kept.");
  }
  if (a.status === "submitted" || b.status === "submitted") {
    return a.status !== "submitted" ? b : b.status !== "submitted" ? a : newer(a, b, s => s.updatedAt);
  }
  const winner = newer(a, b, s => s.updatedAt);
  const answers = { ...a.answers };
  for (const [id, answer] of Object.entries(b.answers ?? {})) {
    answers[id] = answers[id] ? newer(answers[id], answer, v => v.answeredAt) : answer;
  }
  const hasAnswers = (s: TestSession) => Object.values(s.answers ?? {}).some(v => v.response.trim());
  const position = hasAnswers(winner) ? winner : hasAnswers(a) ? a : b;
  return { ...winner, answers, answerHistory: history(a.answerHistory, b.answerHistory), currentQuestionIndex: position.currentQuestionIndex };
}

export function mergeAttempt(a: TestAttempt | null, b: TestAttempt): TestAttempt {
  if (!a) return b;
  if (a.studentId !== b.studentId || a.attemptId !== b.attemptId) throw new Error("Conflicting attempt identity.");
  const winner = newer(a, b, v => v.submittedAt);
  return { ...winner, answerHistory: history(a.answerHistory, b.answerHistory) };
}

export function mergeProgress(a: ProgressRecord | null, b: ProgressRecord): ProgressRecord {
  return a ? newer(a, b, v => v.lastModified ?? v.lastAttemptedAt) : b;
}

export function mergeProgressSnapshots(a: ProgressSnapshot, b: ProgressSnapshot, studentId: string): ProgressSnapshot {
  for (const snapshot of [a, b]) {
    if (snapshot.student && snapshot.student.studentId !== studentId) throw new Error("Sync profile mismatch. Local work has been kept.");
    for (const record of [...snapshot.data.sessions, ...snapshot.data.attempts, ...snapshot.data.progress]) {
      if (record.studentId !== studentId) throw new Error("Sync record belongs to a different student.");
    }
  }
  function union<T>(left: T[], right: T[], id: (v: T) => string, merge: (a: T | null, b: T) => T): T[] {
    const records = new Map(left.map(v => [id(v), v]));
    for (const v of right) records.set(id(v), merge(records.get(id(v)) ?? null, v));
    return [...records.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, v]) => v);
  }
  return { ...a, data: {
    sessions: union(a.data.sessions, b.data.sessions, v => v.id, mergeSession),
    attempts: union(a.data.attempts, b.data.attempts, v => v.attemptId, mergeAttempt),
    progress: union(a.data.progress, b.data.progress, v => v.conceptId, mergeProgress),
  } };
}
