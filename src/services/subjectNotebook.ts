import type { Question, TestAttempt } from "../domain/models";
import type { ContentRepository } from "./contracts";
import { compareQuestionAnswer } from "../utils/answerNormalization";
import { firstRecordedAnswer } from "./understandingChecks";
import { amcTopics, isAmc, isEnrichment, winterTask } from "./winter";

export function classifyAnswer(attempt: TestAttempt, q: Question) {
  const answer = attempt.answers[q.id];
  if (!answer?.response.trim() || answer.committed === false) return;
  // A submitted legacy answer can establish a miss even without a first-answer log.
  const first = firstRecordedAnswer(attempt, q.id);
  const choice = q.questionType === "multiple_choice";
  const reliable = first && (choice
    ? first.inputMethod === "choice" && q.choices?.some(c=>c.value.trim()===first.response.trim())
    : first.inputMethod !== "choice" && first.committed === true);
  const final = answer.response;
  if (!compareQuestionAnswer(q, final).isCorrect) return {kind:"missed" as const, final};
  if (reliable && !compareQuestionAnswer(q, first.response).isCorrect) {
    return {kind:"reinforce" as const, first:first.response, final};
  }
}

export interface NotebookItem {
  question: Question;
  answer: NonNullable<ReturnType<typeof classifyAnswer>>;
  subject: string;
  group: string;
  title: string;
  course: string;
  source: string;
  attemptId: string;
  submittedAt: string;
  practice: string;
}

export async function subjectNotebook(repo: ContentRepository, studentId: string, attempts: TestAttempt[]) {
  const courses = await repo.listCourses();
  const byCourse = new Map(courses.map(c=>[c.id,c]));
  const titles = new Map(courses.flatMap(c=>c.units.flatMap(u=>u.concepts.map(k=>[k.id,k.title] as const))));
  const subjects = new Map(courses.map(c=>[c.subjectId,c.subjectTitle]));
  const items: NotebookItem[] = [];
  const seen = new Set<string>();
  let unavailable = 0;
  for (const a of attempts.filter(a=>a.studentId===studentId).sort((a,b)=>b.submittedAt.localeCompare(a.submittedAt))) {
    if (seen.has(a.attemptId)) continue;
    seen.add(a.attemptId);
    const task = winterTask(a.testSetId);
    const amc = isAmc(a.testSetId);
    const set = a.testSetId && await repo.getTestSet(a.testSetId);
    for (const id of new Set(a.questionIds)) {
      const q = repo.getQuestionByIdSync(id);
      const course = q && byCourse.get(q.courseId);
      if (!q || !course) { unavailable++; continue; }
      const answer = classifyAnswer(a,q);
      if (!answer) continue;
      // Special assignments use anchor concepts for storage, not their teaching topic.
      const title = amc ? amcTopics[id] : task?.title ?? titles.get(q.conceptId);
      const source = task ? task.title : set ? set.title : "Mixed practice";
      items.push({
        question:q, answer, subject:course.subjectId,
        group:amc ? "amc:"+title : task?.testId ?? course.id+":"+q.conceptId,
        title:title ?? source, source, attemptId:a.attemptId, submittedAt:a.submittedAt,
        course:amc ? "AMC 8" : isEnrichment(a.testSetId) ? "Enrichment" : task ? "Winter Café" : course.title,
        practice:amc ? "/amc8?stage=Notebook&view="+answer.kind : isEnrichment(a.testSetId) ? "/enrichment" :
          task ? "/winter" : "/concept/"+q.conceptId,
      });
    }
  }
  return {items, subjects, unavailable};
}
