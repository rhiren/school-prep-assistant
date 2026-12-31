import "fake-indexeddb/auto";
import { deleteDB } from "idb";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { createAppServices, AppServicesProvider } from "../state/AppServicesProvider";
import { ProgressPage } from "../routes/ProgressPage";
import { MemoryStorageService } from "../storage/memoryStorageService";
import { IndexedDBStorageService } from "../storage/indexedDbStorageService";
import type { StorageService } from "../storage/storageService";
import { DataTransferService, getProgressSnapshotLastModified, type ProgressSnapshot } from "../services/dataTransferService";
import { ProgressSyncManager, type ProgressSyncClient } from "../services/firebaseProgressSync";
import { mergeProgressSnapshots } from "../services/progressMerge";
import { encodeProgress, decodeProgress } from "../services/syncCodec";
import { buildDailyParentReport, buildWeeklyParentReport } from "../services/weeklyParentReport";
import { amcPlan, enrichmentPlan, winterPlan } from "../services/winter";
import { reviewPriorities } from "../services/amcReview";
import { CHECK_DELAY_MS } from "../services/understandingChecks";

const packs = [
  { subject: "math", concept: "concept-unit-rates", correctFraction: 1 },
  { subject: "spanish", concept: "concept-spanish-greetings-introductions", correctFraction: 0.5 },
  { subject: "science", concept: "concept-cells-living-things", correctFraction: 0.8 },
] as const;

class TestCloud implements ProgressSyncClient {
  online = false;
  payloads = new Map<string, string>();
  isReady() { return true; }
  async loadProgressFromCloud(studentId: string) {
    if (!this.online) throw new Error("Test device is offline");
    const payload = this.payloads.get(studentId);
    if (!payload) return null;
    const snapshot = decodeProgress(payload);
    return { snapshot, appVersion: snapshot.appVersion, syncedAt: snapshot.exportedAt,
      lastModified: getProgressSnapshotLastModified(snapshot) };
  }
  async saveProgressToCloud(studentId: string, value: ProgressSnapshot) {
    if (!this.online) throw new Error("Test device is offline");
    const previous = this.payloads.get(studentId);
    const merged = previous ? mergeProgressSnapshots(value, decodeProgress(previous), studentId) : value;
    this.payloads.set(studentId, encodeProgress(merged));
  }
}

const managers: ProgressSyncManager[] = [];
let disk: IndexedDBStorageService | undefined;
beforeEach(() => localStorage.clear());
afterEach(async () => {
  managers.splice(0).forEach((manager) => manager.dispose());
  vi.useRealTimers();
  disk?.close();
  disk = undefined;
  await deleteDB("math-prep-assistant");
});

async function device(store: StorageService, cloud: TestCloud) {
  const local = await createAppServices(store);
  const profiles = local.studentProfileService;
  await profiles.getActiveProfile();
  const manager = new ProgressSyncManager(cloud,
    new DataTransferService(store, profiles, local.contentRepository),
    () => profiles.getActiveStudentId(), store);
  managers.push(manager);
  const app = await createAppServices(store, { studentProfileService: profiles, progressSyncManager: manager });
  return { app, manager };
}

describe("cross-subject learning evidence", () => {
  it("locks sprints after ten minutes and recommends only answered misses", async () => {
    vi.useFakeTimers();
    const {app} = await device(new MemoryStorageService(),new TestCloud());
    const t=amcPlan.find(t=>t.stage==="Speed")!;
    const open=()=>app.testGenerationService.createConceptSession(t.conceptId,t.testId);
    const session=await open();
    const q=(await app.contentRepository.getQuestionById(session.questionIds[0]))!;
    const answer=()=>app.sessionService.saveAnswer(session.id,{
      questionId:q.id,response:q.choices!.find(c=>c.value!==q.correctAnswer)!.value,
      committed:true,inputMethod:"choice",answeredAt:new Date().toISOString()
    });
    await answer();
    vi.setSystemTime(Date.now()+600000);
    expect((await open()).createdAt).toBe(session.createdAt);
    await expect(answer()).rejects.toThrow("Time expired");
    const attempt=await app.sessionService.submitSession(session.id);
    expect(attempt.summary.unansweredCount).toBe(4);
    expect([...reviewPriorities([attempt])]).toEqual([["Arithmetic shortcuts",1]]);
    const retry=amcPlan.find(t=>t.stage==="Notebook" && t.title==="Arithmetic shortcuts")!;
    const start=()=>app.testGenerationService.createConceptSession(retry.conceptId,retry.testId);
    vi.setSystemTime(Date.parse(attempt.submittedAt)+72*3600000-1);
    await expect(start()).rejects.toThrow("Opens");
    vi.setSystemTime(Date.now()+1);
    const fresh=await start();
    expect(fresh.questionIds).toHaveLength(5);
    expect(fresh.questionIds.some(id=>session.questionIds.includes(id))).toBe(false);
    expect((await start()).id).toBe(fresh.id);
    const other=amcPlan.find(t=>t.stage==="Notebook" && t.title==="Probability")!;
    await expect(app.testGenerationService.createConceptSession(other.conceptId,other.testId)).rejects.toThrow("No missed");
    expect(await app.progressService.getConceptProgress(t.conceptId)).toBeNull();
  });
  it("keeps the AMC clock on resume and counts blanks as zero without awarding mastery", async () => {
    vi.useFakeTimers();
    const {app} = await device(new MemoryStorageService(), new TestCloud());
    const task = amcPlan[3];
    const open = () => app.testGenerationService.createConceptSession(task.conceptId, task.testId);
    const session = await open();
    const answer = () => app.sessionService.saveAnswer(session.id, {
      questionId: session.questionIds[0], response: "37", committed: true,
      inputMethod: "choice", answeredAt: new Date().toISOString(),
    });
    await answer();
    vi.setSystemTime(Date.now() + 2400000);
    expect((await open()).createdAt).toBe(session.createdAt);
    await expect(answer()).rejects.toThrow("Time expired");
    const attempt = await app.sessionService.submitSession(session.id);
    expect(attempt.summary).toMatchObject({correctCount:1, totalQuestions:25, unansweredCount:24});
    await expect(open()).rejects.toThrow("Already");
  });
  it("syncs all optional sets once with help status and no Café or mastery credit", async () => {
    vi.useFakeTimers();
    const cloud = new TestCloud();
    const {app, manager} = await device(new MemoryStorageService(),cloud);
    const student = await app.studentProfileService.getActiveProfile();
    for (const task of enrichmentPlan) {
      const open = () => app.testGenerationService.createConceptSession(task.conceptId,task.testId);
      const session = await open();
      expect(session.understandingCheck).toBeUndefined();
      expect((await open()).id).toBe(session.id);
      await expect(app.sessionService.submitSession(session.id)).rejects.toThrow("Finish all");
      for (const id of session.questionIds) {
        const q = (await app.contentRepository.getQuestionById(id))!;
        const answer = {questionId:id, answeredAt:new Date().toISOString(), inputMethod:q.choices ? "choice" as const : "text" as const};
        if (!q.choices) await app.sessionService.saveAnswer(session.id,{...answer,response:"draft",committed:false});
        await app.sessionService.saveAnswer(session.id,{...answer,response:q.correctAnswer,committed:true});
      }
      const saved = await app.sessionService.submitSession(session.id,"independent");
      expect(saved.summary.percentage).toBe(100);
      await expect(open()).rejects.toThrow("Already");
    }
    await manager.waitForIdle();
    cloud.online = true;
    await manager.syncNow();
    const parent = await device(new MemoryStorageService(),cloud);
    await parent.manager.initialize();
    const snapshot = await parent.app.dataTransferService.exportProgressForStudent(student);
    expect(snapshot.data.attempts).toHaveLength(22);
    expect(snapshot.data.progress).toHaveLength(0);
    for (const attempt of snapshot.data.attempts) {
      expect(attempt.enrichmentSupport).toBe("independent");
      for (const id of attempt.questionIds) expect(attempt.answerHistory?.[id]).toHaveLength(1);
    }
    const weekly = buildWeeklyParentReport(student,snapshot,await app.contentRepository.listCourses());
    expect(weekly.subjects.map(s=>s.completedAttempts).sort()).toEqual([4,9,9]);
    expect(weekly.subjects.flatMap(s=>s.conceptSummaries).every(c=>c.conceptTitle.startsWith("Enrichment"))).toBe(true);
  },20000);
  it("recovers all one-use winter assignments on a second device without awarding mastery", async () => {
    vi.useFakeTimers();
    const cloud = new TestCloud();
    const { app, manager } = await device(new MemoryStorageService(), cloud);
    const student = await app.studentProfileService.getActiveProfile();
    const open = (i: number) => app.testGenerationService.createConceptSession(winterPlan[i].conceptId, winterPlan[i].testId);
    await expect(open(3)).rejects.toThrow("Finish");
    await expect(open(9)).rejects.toThrow("Finish");
    for (const [i, task] of winterPlan.entries()) {
      if (i === 6) {
        await expect(open(i)).rejects.toThrow("Opens");
        vi.setSystemTime(Date.now() + CHECK_DELAY_MS + 1000);
      }
      const session = await open(i);
      expect((await open(i)).id).toBe(session.id);
      expect(Boolean(session.understandingCheck)).toBe(task.stage === "Understanding Check");
      await expect(app.sessionService.submitSession(session.id)).rejects.toThrow("Finish all");
      for (const id of session.questionIds) {
        const q = (await app.contentRepository.getQuestionById(id))!;
        await app.sessionService.saveAnswer(session.id, { questionId: id, response: q.correctAnswer,
          answeredAt: new Date().toISOString(), committed: true, inputMethod: q.choices ? "choice" : "text" });
      }
      const attempt = await app.sessionService.submitSession(session.id, "independent");
      expect(attempt.summary.percentage).toBe(100);
      await expect(open(i)).rejects.toThrow("Already");
      expect(await app.progressService.getConceptProgress(task.conceptId)).toBeNull();
    }
    await manager.waitForIdle();
    cloud.online = true;
    await manager.syncNow();
    const parent = await device(new MemoryStorageService(), cloud);
    await parent.manager.initialize();
    const snapshot = await parent.app.dataTransferService.exportProgressForStudent(student);
    expect(snapshot.data.attempts).toHaveLength(12);
    expect(snapshot.data.progress).toHaveLength(0);
    const report = buildWeeklyParentReport(student, snapshot, await app.contentRepository.listCourses());
    expect(report.subjects).toHaveLength(3);
    for (const subject of report.subjects) {
      expect(subject.completedAttempts).toBe(2);
      expect(subject.conceptSummaries.every(c => c.conceptTitle.startsWith("Winter Café"))).toBe(true);
    }
    const other = await app.studentProfileService.createProfile("Other learner");
    await app.studentProfileService.setActiveStudent(other.studentId);
    expect((await open(0)).studentId).toBe(other.studentId);
    await expect(open(3)).rejects.toThrow("Finish");
  }, 20000);
  it("syncs real Math, Spanish, and Science answers, unfinished work, and parent reports between devices", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-08T18:00:00.000Z"));
    const tick = () => vi.setSystemTime(new Date(Date.now() + 1000));
    const cloud = new TestCloud();
    const learner = await device(new MemoryStorageService(), cloud);
    const student = await learner.app.studentProfileService.getActiveProfile();
    const expected = [];
    const unfinished = [];

    for (const pack of packs) {
      const sets = await learner.app.contentRepository.getTestSetsForConcept(pack.concept);
      const core = sets.find((set) => set.type === "concept")!;
      const session = await learner.app.testGenerationService.createConceptSession(pack.concept, core.id);
      const count = Math.floor(session.questionIds.length * pack.correctFraction);
      for (const [index, id] of session.questionIds.entries()) {
        const question = (await learner.app.contentRepository.getQuestionById(id))!;
        const wrong = question.choices!.find((choice) => choice.value !== question.correctAnswer)!.value;
        if (index === 0) {
          tick();
          await learner.app.sessionService.saveAnswer(session.id, {
            questionId: id, response: wrong, answeredAt: new Date().toISOString(), inputMethod: "choice",
          });
        }
        tick();
        await learner.app.sessionService.saveAnswer(session.id, {
          questionId: id, response: index < count ? question.correctAnswer : wrong,
          answeredAt: new Date().toISOString(), inputMethod: "choice",
        });
      }
      tick();
      const attempt = await learner.app.sessionService.submitSession(session.id);
      expect(attempt.summary.correctCount).toBe(count);
      expect(attempt.answerHistory?.[session.questionIds[0]]).toHaveLength(2);
      expected.push({ pack, attempt });

      if (pack.subject !== "math") {
        const review = sets.find((set) => set.type === "review")!;
        const open = await learner.app.testGenerationService.createConceptSession(pack.concept, review.id);
        const question = (await learner.app.contentRepository.getQuestionById(open.questionIds[0]))!;
        tick();
        await learner.app.sessionService.saveAnswer(open.id, {
          questionId: question.id, response: question.correctAnswer,
          answeredAt: new Date().toISOString(), inputMethod: "choice",
        });
        await learner.app.sessionService.setCurrentQuestionIndex(open.id, 1);
        unfinished.push((await learner.app.sessionService.getSession(open.id))!);
      }
    }
    await learner.manager.waitForIdle();
    expect(learner.manager.getDetails(student.studentId)).toMatchObject({ pending: true, status: "error" });
    expect(cloud.payloads.size).toBe(0);
    expect((await learner.app.dataTransferService.exportProgress()).data.attempts).toHaveLength(3);

    cloud.online = true;
    await learner.manager.syncNow();
    expect(learner.manager.getDetails(student.studentId)).toMatchObject({ status: "synced", pending: false, completedTests: 3 });
    const parent = await device(new MemoryStorageService(), cloud);
    expect((await parent.app.studentProfileService.getActiveProfile()).studentId).toBe(student.studentId);
    await parent.manager.initialize();
    expect(parent.manager.getDetails(student.studentId).status).toBe("synced");

    for (const { pack, attempt } of expected) {
      const recovered = await parent.app.progressService.getAttempt(attempt.attemptId);
      expect(recovered?.answers).toEqual(attempt.answers);
      expect(recovered?.answerHistory).toEqual(attempt.answerHistory);
      expect(recovered?.results).toEqual(attempt.results);
      expect(recovered?.testSetId).toBe(attempt.testSetId);
      expect(await parent.app.progressService.getConceptProgress(pack.concept)).toMatchObject({
        attemptCount: 1, latestScore: attempt.summary.percentage, bestScore: attempt.summary.percentage,
      });
    }
    for (const open of unfinished) {
      expect(await parent.app.sessionService.getSession(open.id)).toEqual(open);
    }
    expect((await parent.app.sessionService.getLatestInProgressSession())?.id).toBe(unfinished[unfinished.length - 1]?.id);

    const snapshot = await parent.app.dataTransferService.exportProgress();
    const courses = await parent.app.contentRepository.listCourses();
    tick();
    const options = { now: new Date().toISOString() };
    const daily = buildDailyParentReport(student, snapshot, courses, options);
    const weekly = buildWeeklyParentReport(student, snapshot, courses, options);
    expect(daily.subjects.map((subject) => subject.subjectId).sort()).toEqual(["math", "science", "spanish"]);
    for (const { pack, attempt } of expected) {
      for (const report of [daily, weekly]) {
        const subject = report.subjects.find((entry) => entry.subjectId === pack.subject)!;
        expect(subject.completedAttempts).toBe(1);
        expect(subject.averageScore).toBe(attempt.summary.percentage);
        expect(subject.inProgressSessionCount).toBe(pack.subject === "math" ? 0 : 1);
        expect(subject.conceptSummaries[0].understandingSignal?.answerChangeCount).toBe(1);
        expect(subject.conceptSummaries[0].understandingSignal?.correctAfterMultipleChoicesCount).toBe(1);
      }
    }

    // A later sync must preserve a fresh answer saved on the parent's device.
    const open = unfinished[0];
    const question = (await parent.app.contentRepository.getQuestionById(open.questionIds[1]))!;
    tick();
    await parent.app.sessionService.saveAnswer(open.id, {
      questionId: question.id, response: question.correctAnswer,
      answeredAt: new Date().toISOString(), inputMethod: "choice",
    });
    await parent.manager.waitForIdle();
    await learner.manager.syncNow();
    expect((await learner.app.sessionService.getSession(open.id))?.answers[question.id].response).toBe(question.correctAnswer);
    const other = await parent.app.studentProfileService.createProfile("Other learner");
    await parent.app.studentProfileService.setActiveStudent(other.studentId);
    expect(await parent.app.progressService.getProgress()).toEqual([]);
    expect(await parent.app.progressService.getAttempt(expected[0].attempt.attemptId)).toBeNull();
    const otherSnapshot = await parent.app.dataTransferService.exportProgress();
    expect(otherSnapshot.data.sessions).toEqual([]);
    expect(buildWeeklyParentReport(other, otherSnapshot, courses, options).subjects).toEqual([]);
  }, 30000);

  it("preserves Spanish text and Science work after reopening IndexedDB", async () => {
    disk = await IndexedDBStorageService.create();
    let app = await createAppServices(disk);
    const saved = [];
    for (const pack of packs.filter((entry) => entry.subject !== "math")) {
      const session = await app.testGenerationService.createConceptSession(pack.concept);
      const question = (await app.contentRepository.getQuestionById(session.questionIds[0]))!;
      await app.sessionService.saveAnswer(session.id, {
        questionId: question.id, response: question.correctAnswer,
        answeredAt: new Date().toISOString(), inputMethod: "choice",
      });
      await app.sessionService.setCurrentQuestionIndex(session.id, 1);
      saved.push((await app.sessionService.getSession(session.id))!);
    }
    disk.close();
    disk = await IndexedDBStorageService.create();
    app = await createAppServices(disk);
    for (const session of saved) expect(await app.sessionService.getSession(session.id)).toEqual(session);
  });

  it("links each subject's progress to its concept and attempt history", async () => {
    const app = await createAppServices(new MemoryStorageService());
    render(<AppServicesProvider services={app}><MemoryRouter><ProgressPage /></MemoryRouter></AppServicesProvider>);
    for (const pack of packs) {
      const concept = (await app.contentRepository.getConcept(pack.concept))!;
      expect(await screen.findByRole("link", { name: concept.title })).toHaveAttribute("href", "/concept/" + pack.concept);
    }
  });
});
