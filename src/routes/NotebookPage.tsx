import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { QuestionImage } from "../components/QuestionImage";
import { subjectNotebook, type NotebookItem } from "../services/subjectNotebook";
import { useAppServices, useStudentProfiles, useProgressSyncStatus } from "../state/AppServicesProvider";
import { formatDate } from "../utils/format";

type Notebook = Awaited<ReturnType<typeof subjectNotebook>>;

export function NotebookPage() {
  const { activeProfile } = useStudentProfiles();
  const { contentRepository, listNotebookAttempts } = useAppServices();
  const sync = useProgressSyncStatus();
  const [search] = useSearchParams();
  const [expanded,setExpanded] = useState("");
  const [state,setState] = useState<{id:string; book?:Notebook}>();
  useEffect(()=>{
    if (!activeProfile) return;
    let current = true;
    const id = activeProfile.studentId;
    void listNotebookAttempts()
      .then(attempts=>subjectNotebook(contentRepository,id,attempts))
      .then(book=>{if(current) setState({id,book});})
      .catch(()=>{if(current) setState({id});});
    return ()=>{current=false;};
  },[activeProfile,contentRepository,listNotebookAttempts,sync]);

  if (!activeProfile) return <Link to="/">Choose a student</Link>;
  if (state?.id!==activeProfile.studentId) return <p role="status">Loading notebook...</p>;
  if (!state.book) return <p role="alert">Notebook unavailable. Refresh to try again.</p>;
  const {items,subjects,unavailable} = state.book;
  const subject = search.get("subject") ?? "";
  const kind = search.get("view")==="reinforce" ? "reinforce" : "missed";
  const selected = items.filter(i=>!subjects.has(subject)||i.subject===subject);
  const groups = new Map<string,NotebookItem[]>();
  for (const item of selected) {
    if (item.answer.kind!==kind) continue;
    const group = groups.get(item.group) ?? [];
    group.push(item);
    groups.set(item.group,group);
  }
  return <main className="mx-auto max-w-4xl space-y-5">
    <Link to="/" className="text-accent">Back to dashboard</Link>
    <header>
      <p className="font-semibold text-teal-800">{activeProfile.displayName}</p>
      <h2 className="text-3xl font-semibold">Mistake Notebook</h2>
    </header>
    <nav aria-label="Subject" className="flex flex-wrap gap-2">
      {[["","All subjects"],...subjects].map(([id,name])=>
        <Link key={id} to={"?subject="+id+"&view="+kind} aria-current={subject===id?"page":undefined}
          className={"rounded-md px-3 py-2 font-semibold "+(subject===id?"bg-teal-800 text-white":"bg-white text-teal-900 hover:bg-teal-50")}>
          {name}
        </Link>)}
    </nav>
    <nav aria-label="Notebook category" className="flex flex-wrap gap-4 border-b border-stone-300">
      {["missed","reinforce"].map(view=>
        <Link key={view} to={"?subject="+subject+"&view="+view} aria-current={view===kind?"page":undefined}
          className={"border-b-2 pb-2 font-semibold "+(view===kind?"border-teal-700 text-teal-800":"border-transparent text-stone-600")}>
          {view==="missed"?"Missed":"Needs Reinforcement"} · {selected.filter(i=>i.answer.kind===view).length}
        </Link>)}
    </nav>
    {unavailable>0 && <p role="status">{unavailable} older questions are unavailable.</p>}
    {!groups.size && <p>{kind==="missed"?"No missed answers recorded.":"No recorded corrections yet."}</p>}
    <div className="divide-y divide-stone-300">
      {[...groups].map(([group,entries])=>{
        const first=entries[0];
        const key = [activeProfile.studentId,subject,kind,group].join(":");
        const open = expanded===key;
        return <section key={key} className="py-4">
          <button type="button" aria-expanded={open} className="flex w-full items-center justify-between gap-3 text-left text-lg font-semibold"
            onClick={()=>setExpanded(open?"":key)}>
            <span>
            {first.title} · {entries.length}
            <span className="block text-sm font-normal text-stone-600">{first.course} · {formatDate(first.submittedAt)}</span>
            </span>
            <span aria-hidden="true">{open?"−":"+"}</span>
          </button>
          {open && <>
          <Link className="my-3 inline-block text-accent underline" to={first.practice}>
            {first.practice.startsWith("/concept/")?"Review concept":"Open "+first.course}
          </Link>
          {entries.map(({question:q,answer,submittedAt,source,attemptId})=>
            <article key={attemptId+":"+q.id} className="my-4 space-y-2 border-l-2 border-amber-500 pl-4 break-words">
              <Link className="text-sm text-accent" to={"/results/"+attemptId}>{source} · {formatDate(submittedAt)}</Link>
              <p className="font-semibold">{q.prompt}</p>
              <QuestionImage question={q}/>
              {q.choices && <ul className="grid gap-1 text-sm sm:grid-cols-2">
                {q.choices.map(c=><li key={c.id}>{c.label}. {c.value}</li>)}
              </ul>}
              {answer.kind==="reinforce" && <p>First answer: {answer.first}</p>}
              <p>Final answer: {answer.final}</p>
              <details>
                <summary className="cursor-pointer font-semibold text-teal-800">Check your reasoning</summary>
                <p>Correct answer: {q.correctAnswer}</p>
                <p>{q.explanation}</p>
              </details>
            </article>)}
          </>}
        </section>;
      })}
    </div>
  </main>;
}
