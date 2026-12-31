import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { reviewPriorities } from "../services/amcReview";
import { timedMinutes, notebookEntry } from "../services/winter";
import { TestSetDates, latestNewCheckId } from "../components/TestSetDates";
import type { StudentProfile } from "../domain/models";
import { amcPlan, enrichmentPlan, winterPlan, winterState, type Assignment } from "../services/winter";
import { summarizeUnderstandingCheck } from "../services/understandingChecks";
import { useAppServices, useStudentProfiles, useProgressSyncStatus } from "../state/AppServicesProvider";

function useAssignments(student: StudentProfile, extra: boolean, competition = false) {
  const { contentRepository, dataTransferService } = useAppServices();
  const sync = useProgressSyncStatus();
  async function load() {
    const { data } = await dataTransferService.exportProgressForStudent(student);
    const attempts = data.attempts.filter(a => a.studentId === student.studentId);
    const sessions = data.sessions.filter(s => s.studentId === student.studentId);
    return Promise.all((competition ? amcPlan : extra ? enrichmentPlan : winterPlan).map(async task => {
      const test = await contentRepository.getTestSet(task.testId);
      if (!test) throw new Error("Missing assignment");
      const state = winterState(task, attempts, sessions);
      const questions = state.completed ? await contentRepository.getQuestionsForTestSet(task.testId) : [];
      const evidence = state.completed && summarizeUnderstandingCheck(state.completed, questions);
      return { task, test, questions, evidence, ...state };
    }));
  }
  const [rows, setRows] = useState<Awaited<ReturnType<typeof load>> | null>(null);
  useEffect(() => {
    let active = true;
    function refresh() {
      void load().then(value => { if (active) setRows(value); })
        .catch(() => { if (active) setRows([]); });
    }
    refresh();
    const timer = setInterval(refresh, 60000);
    return () => { active = false; clearInterval(timer); };
  }, [student.studentId, extra, competition, sync, contentRepository, dataTransferService]);
  return rows;
}

export function WinterPage({extra = false, competition = false}: {extra?: boolean; competition?: boolean}) {
  const { activeProfile } = useStudentProfiles();
  return activeProfile ? <Challenge competition={competition} key={activeProfile.studentId + String(extra) + String(competition)} student={activeProfile} extra={extra} /> :
    <Link to="/">Choose a student</Link>;
}

const tracks = [...new Set(enrichmentPlan.map(t => t.stage))];
function Challenge({student, extra, competition}: {student: StudentProfile; extra: boolean; competition: boolean}) {
  const rows = useAssignments(student, extra, competition);
  const [track, setTrack] = useState(tracks[0]);
  const [search] = useSearchParams();
  const { testGenerationService } = useAppServices();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function start(task: Assignment) {
    setBusy(true);
    try {
      const session = await testGenerationService.createConceptSession(task.conceptId, task.testId);
      if (session.studentId === student.studentId) navigate("/test/" + session.id);
    } catch {
      setError("Could not open this assignment. Refresh to check your saved progress.");
    } finally { setBusy(false); }
  }
  if (!rows?.length) return <p role="status">{rows ? "Could not load assignments. Please refresh." : "Loading assignments..."}</p>;
  const done = rows.filter(r => r.completed).length;
  if (competition) {
    const groups = [["Topic","Lessons"],["Advanced","Number theory"],["Notebook","Mistake notebook"],["Challenge","Challenge exams"],["Speed","Daily sprints"],["Mock","Mock exams"],["Review","Targeted review"],["Practice","Warmups"]];
    const attempts = rows.flatMap(r => r.completed ? [r.completed] : []);
    const missed = reviewPriorities(attempts);
    const corrected = reviewPriorities(attempts, "reinforce");
    const total = (counts: Map<string,number>) => [...counts.values()].reduce((sum,n)=>sum+n,0);
    const reinforce = search.get("view")==="reinforce" || (!search.has("view") && !missed.size && corrected.size>0);
    const priority = (title: string) => missed.get(title) ?? 0;
    const suggested = rows.filter(r => r.task.stage === "Review" && !r.completed && priority(r.task.title))
      .sort((a,b) => priority(b.task.title)-priority(a.task.title))[0];
    const active = groups.find(([stage]) => stage === search.get("stage"))?.[0] ??
      rows.find(r => r.saved && !r.completed)?.task.stage ?? "Topic";
    const available = rows.filter(r=>r.task.stage!=="Notebook" || priority(r.task.title) || corrected.has(r.task.title) || r.saved || r.completed);
    const count = (title:string) => (reinforce ? corrected : missed).get(title) ?? 0;
    const visible = available.filter(r => r.task.stage === active && (active!=="Notebook" || count(r.task.title)));
    if(active==="Notebook") visible.sort((a,b)=>Number(!!a.locked)-Number(!!b.locked)||count(b.task.title)-count(a.task.title));
    if (active === "Review") visible.sort((a,b) => priority(b.task.title)-priority(a.task.title));
    const next = visible.find(r=>r.saved && !r.completed) ?? visible.find(r=>!r.completed && !r.locked);
    return <main className="mx-auto max-w-4xl space-y-5">
      <Link to="/" className="text-accent">Back to dashboard</Link>
      <header className="space-y-2">
        <p className="font-semibold text-indigo-800">January 21–27, 2027 · {student.displayName} · {done}/{available.length} complete</p>
        <h2 className="text-3xl font-semibold">AMC 8 competition prep</h2>
        <p>Exam: 25 questions · 40 minutes · Five choices · No calculator</p>
        <p className="text-sm">One point per correct answer. No penalty for a wrong answer. Original practice, one submission per set.</p>
        {suggested && active !== "Review" && <Link to="?stage=Review" className="block border-l-4 border-teal-700 bg-teal-50 p-3 font-semibold text-teal-900">
          Suggested review: {suggested.task.title} · 5 fresh questions
        </Link>}
        {error && <p role="alert">{error}</p>}
      </header>
      <nav aria-label="Practice tracks" className="flex flex-wrap gap-2">
        {groups.map(([stage,label]) => {
          const group = available.filter(r=>r.task.stage===stage);
          return <Link key={stage} to={"?stage="+stage} aria-current={active===stage?"page":undefined}
            className={"rounded-md px-3 py-2 text-sm font-semibold "+(active===stage?"bg-teal-800 text-white":"bg-white text-teal-900 hover:bg-teal-50")}>
            {label} {group.filter(r=>r.completed).length}/{group.length}
          </Link>;
        })}
      </nav>
      {active==="Notebook" && <>
        <nav aria-label="Notebook category" className="flex flex-wrap gap-3 border-b border-stone-300">
          {([false,true] as const).map(flag=><Link key={String(flag)}
            to={"?stage=Notebook&view="+(flag?"reinforce":"missed")}
            aria-current={reinforce===flag?"page":undefined}
            className={"border-b-2 px-1 pb-2 font-semibold "+(reinforce===flag?"border-teal-700 text-teal-800":"border-transparent text-stone-600")}>
            {flag?"Needs Reinforcement":"Missed"} · {total(flag?corrected:missed)}
          </Link>)}
        </nav>
        <p>{reinforce ? "You corrected these before submitting. Can you explain what changed?" : "These answers were incorrect at submission."}</p>
        <p className="text-sm text-stone-600">{visible.length ? "Both lists share one practice set per topic. It opens 72 hours after the first missed or corrected submission." : reinforce ? "No recorded corrections yet." : "No missed answers yet."}</p>
      </>}
      {active==="Challenge" && <details>
        <summary className="cursor-pointer font-semibold text-teal-800">Compare with past AMC 8 papers</summary>
        <p className="mt-2">Try a released paper in 40 minutes without a calculator. Compare the first 15 and last 10 separately. These original exams follow the format but scores are not interchangeable.</p>
        <p className="mt-2"><a className="text-accent underline" href="https://www.wukongsch.com/learn-math/knowledge/past-papers/amc-8/2022/paper/" target="_blank" rel="noreferrer">2022 paper</a> · Compare timing and case counting in questions 22–25 with Challenge 2.</p>
        <p><a className="text-accent underline" href="https://maa.org/wp-content/uploads/2024/08/2023-Problems-AMC8-PDF.pdf" target="_blank" rel="noreferrer">2023 paper</a> · Compare spatial reasoning and data constraints in questions 17–20 with Challenge 1.</p>
      </details>}
      {active==="Speed" && <p>One mixed sprint per study day. Flag hard problems and return before time runs out.</p>}
      {active==="Review" && <p>Topics with the most missed answers come first. Skipped questions don’t count toward this order.</p>}
      {[...visible].sort((a,b)=>Number(Boolean(a.completed))-Number(Boolean(b.completed))).map(row=>{
        const {task,test,saved,completed,locked}=row;
        const minutes=timedMinutes(task.testId);
        const lesson=active==="Review" || active==="Notebook" ? amcPlan.find(t=>t.stage==="Topic" && t.title===task.title) : undefined;
        return <section key={task.testId} className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-5">
          <div className="min-w-0 flex-1 basis-80 space-y-1">
            <p className="text-sm font-semibold text-indigo-800">{row===next ? "Up next · " : ""}{test.questionCount} questions · {minutes ? minutes+" minutes" : "Untimed"}</p>
            <h3 className="text-xl font-semibold">{task.title}</h3>
            {active==="Notebook" && <details>
              <summary className="cursor-pointer font-semibold text-teal-800">{count(task.title)} {reinforce?"corrected":"missed"} · Review solutions</summary>
              {rows.flatMap(({completed:a,questions,task:source})=>a ? a.results.flatMap((result,i)=>{
                const entry=notebookEntry(a,result);
                if(entry?.topic!==task.title || entry.kind!==(reinforce?"reinforce":"missed")) return [];
                const q=questions.find(q=>q.id===result.questionId);
                return <article key={result.questionId} className="space-y-2 border-l-2 border-amber-500 pl-3 my-4">
                  <p className="text-sm text-stone-600">{source.title} · Q{i+1} · {new Date(a.submittedAt).toLocaleDateString()}</p>
                  <p>{q?.prompt}</p>
                  {entry.kind==="reinforce" && <p>First choice: {entry.first}</p>}
                  <p>Final answer: {result.submittedAnswer}</p>
                  <details><summary className="cursor-pointer text-accent">Check your reasoning</summary>
                    <p>Answer: {result.correctAnswer}. {q?.explanation}</p>
                  </details>
                </article>;
              }) : [])}
            </details>}
            {active==="Challenge" && completed && <p>First 15: {completed.results.slice(0,15).filter(r=>r.isCorrect).length}/15 · Final 10: {completed.results.slice(15).filter(r=>r.isCorrect).length}/10</p>}
            {active==="Topic" || active==="Advanced" || lesson ? <details open={row===next}>
              <summary className="cursor-pointer text-accent">Strategy &amp; worked example</summary>
              <p className="my-2">{lesson?.guide ?? task.guide}</p>
              <p className="border-l-2 border-amber-500 pl-3">{lesson?.task ?? task.task}</p>
              {active==="Notebook" && <p className="mt-3">{task.guide}</p>}
            </details> : active==="Practice" ? <details><summary>{task.task}</summary>{task.guide}</details> : null}
            {saved && !completed && <p>{Object.values(saved.answers).filter(a=>a.response.trim()).length}/{test.questionCount} saved</p>}
            <TestSetDates testSet={test} />
          </div>
          {completed ? <Link className="secondary-link" to={"/results/"+completed.attemptId}>Review · {completed.summary.correctCount}/{test.questionCount}</Link> :
            locked ? <span className="text-sm font-semibold text-stone-600">{locked}</span> :
            <button type="button" className="action-link" disabled={busy} onClick={()=>{
              if (!minutes || saved || window.confirm("Start the "+minutes+"-minute clock? It continues if you leave. Answers lock when time runs out.")) void start(task);
            }}>{saved?"Resume":minutes?"Start timer":"Start practice"}</button>}
        </section>;
      })}
    </main>;
  }
  return <main className="mx-auto max-w-4xl space-y-6">
    <Link to="/" className="text-accent">Back to dashboard</Link>
    <header className="space-y-3">
      <h2 className="text-3xl font-semibold">{extra ? "Christmas Break Enrichment" : "Winter Café"}</h2>
      <Link className="inline-block text-accent underline" to={extra ? "/winter" : "/enrichment"}>{extra ? "Winter Café" : "Optional enrichment"}</Link>
      <p>{student.displayName} · {done} of {rows.length} assignments complete</p>
      <progress className="w-full accent-teal-700" aria-label="Challenge progress" max={rows.length} value={done} />
      {extra ? <>
        <p>{done === rows.length ? "All sets complete! Which strategy would you teach a friend?" :
          "Pick a short set on a study day. Save Grade 8 Readiness for the end of break. These optional sets are separate from Winter Café."}</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {tracks.map(name => {
            const group = rows.filter(r => r.task.stage === name);
            return <button key={name} type="button" aria-pressed={track === name}
              className={"rounded-lg border px-3 py-3 text-left text-sm font-semibold " + (track === name ? "bg-teal-800 text-white" : "bg-white text-ink hover:border-teal-700")}
              onClick={() => setTrack(name)}>{name}<span className="block font-normal">{group.filter(r => r.completed).length}/{group.length} complete</span></button>;
          })}
        </div>
      </> : done === rows.length ? <p className="font-semibold text-teal-800">Café open! Take a guest’s order in Spanish, explain a price plan and share a science discovery.</p> :
        <div className="space-y-2">
          <p>Start with three short sets. Finish the workshops by the sixth day of break. Each check opens seven days after the workshop or later practice on the same concept.</p>
          <p className="text-sm text-stone-600">Suggested study dates: Dec 21, 22, 23, 24 and Dec 29, 30, 31, Jan 2. Save the three finals for opening day. One submission per set.</p>
        </div>}
      {error && <p role="alert">{error}</p>}
    </header>
    {(extra ? [0] : [1,2]).map(week => <section key={week}>
      <h3 className="text-xl font-semibold">{extra ? track : week === 1 ? "Week 1 · Set up the café" : "Week 2 · Open for business"}</h3>
      {extra && track === "Grade 8 Readiness" && <p className="mt-2 text-sm">Three sections, one submission each. Try them without notes. This is a practice snapshot, not a placement test.</p>}
      {rows.filter(r => extra ? r.task.stage === track : Math.ceil(r.task.day / 4) === week).map(({task,test,completed,saved,locked}) =>
        <article key={task.testId} className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 py-5">
          <div className="min-w-0 flex-1 basis-72">
            <p className="text-sm font-semibold text-teal-800">Day {task.day} · {task.title}
              {latestNewCheckId([test]) && <span className="ml-2 bg-amber-100 px-2 text-amber-900">New</span>}</p>
            <h4 className="mt-1 font-semibold">{task.task}</h4>
            <p className="text-sm">{saved && !completed ? Object.values(saved.answers).filter(a => a.response.trim()).length + " of " : ""}{test.questionCount} questions</p>
            <TestSetDates testSet={test} />
            {task.guide && !locked && <details className="mt-2 text-sm" open={!completed}>
              <summary className="cursor-pointer font-medium">Worked example</summary>
              <p className="my-2 leading-6">{task.guide}</p>
              <Link className="text-accent underline" to={"/concept/" + task.tutorial + "/tutorial"}>Related lesson</Link>
            </details>}
          </div>
          {completed ? <Link className="secondary-link" to={"/results/" + completed.attemptId}>Completed · Results</Link>
            : locked ? <span className="text-sm text-stone-600">{locked}</span> :
            <button className="action-link" aria-label={extra ? (saved ? "Resume " : "Start ") + task.task : undefined} disabled={busy} onClick={() => void start(task)}>{saved ? "Resume" : "Start"} {task.subject}</button>}
        </article>)}
    </section>)}
  </main>;
}

export function WinterReport({student,extra = false}: {student: StudentProfile; extra?: boolean}) {
  const rows = useAssignments(student, extra);
  if (!rows?.length) return <p>{rows ? "Winter report unavailable." : "Loading Winter Café..."}</p>;
  return <details className="sm:col-span-2 border-t py-4">
    <summary className="cursor-pointer font-semibold">{extra ? "Christmas Break Enrichment" : "Winter Café"} · {student.displayName} · {rows.filter(r => r.completed).length}/{rows.length} complete</summary>
    <p className="my-3 text-sm">First answers count only recorded choices or committed entries. {extra ? "Help is self-reported. Readiness scores are not placement decisions." : "Compare the starting set with the first eight final questions. The last four are extra challenges."}</p>
    {(extra ? tracks : winterPlan.filter(t => t.stage === "Start").map(t => t.subject)).map(name => {
      const group = rows.filter(r => (extra ? r.task.stage : r.task.subject) === name);
      const [start,,,end] = group.map(r => r.completed);
      const score = (a: NonNullable<typeof start>) => a.results.slice(0,8).filter(r => r.isCorrect).length;
      return <section key={name} className="border-t py-3 text-sm">
        <h4 className="font-semibold">{name} · {extra ? group.filter(r => r.completed).length + "/" + group.length + " complete" :
          (start ? score(start) + "/8" : "Not started") + " to " + (end ? score(end) + "/8" : "Final pending")}</h4>
        {group.map(({task, completed, saved, locked, evidence, test, questions}) =>
          <div key={task.testId} className="mt-2">
            <strong>{extra ? task.task : task.stage}: </strong>
            {completed && evidence ? <>
              {completed.summary.correctCount}/{test.questionCount} submitted · First answers: {evidence.observed ? evidence.firstCorrect + "/" + evidence.observed + " correct" : "unavailable"} · {new Date(completed.submittedAt).toLocaleDateString()}
              {completed.understandingCheck && " · " + (evidence.support === "help" ? "Reported help" : evidence.support === "independent" ? "Reported independent" : "Help unknown")}
              {extra && " · " + (completed.enrichmentSupport === "independent" ? "Reported independent" : completed.enrichmentSupport === "help" ? "Reported help" : "Help unknown")}
              {completed.results.filter(r => !r.isCorrect).map(r => <details key={r.questionId} className="text-stone-600">
                <summary className="cursor-pointer">Revisit: {questions.find(q => q.id === r.questionId)?.prompt}</summary>
                <p className="break-words">Answer: {r.submittedAnswer} · Expected: {r.correctAnswer}</p>
                <p>{questions.find(q => q.id === r.questionId)?.explanation}</p>
              </details>)}
            </> : saved ? Object.values(saved.answers).filter(a => a.response.trim()).length + "/" + test.questionCount + " answered" : locked || "Ready"}
          </div>)}
      </section>;
    })}
  </details>;
}
