import {render,screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {MemoryRouter} from "react-router-dom";
import {expect,it} from "vitest";
import {AppServicesProvider,createAppServices} from "../state/AppServicesProvider";
import {MemoryStorageService} from "../storage/memoryStorageService";
import {NotebookPage} from "../routes/NotebookPage";
import {classifyAnswer,subjectNotebook} from "../services/subjectNotebook";
import {getStudentScopedKey,STORE_NAMES} from "../storage/repositories";

it("includes historical and new work across subjects, without leaking profiles, drafts or stale scores",async()=>{
  const store=new MemoryStorageService();
  const app=await createAppServices(store);
  const repo=app.contentRepository;
  const student=await app.studentProfileService.getActiveProfile();
  const mock=await repo.getTestSet("amc8-27-mock");
  const session=await app.testGenerationService.createConceptSession(mock!.conceptId,mock!.id);
  const [math,science,spanish]=["winter26-extra-math-1-1","winter26-science-start-1","winter26-extra-sp-1-3"]
    .map(id=>repo.getQuestionByIdSync(id)!);
  const amc=repo.getQuestionByIdSync(session.questionIds[0])!;
  const wrong=amc.choices!.find(c=>c.value!==amc.correctAnswer)!.value;
  await app.sessionService.saveAnswer(session.id,{questionId:amc.id,response:wrong,inputMethod:"choice",committed:true,answeredAt:new Date().toISOString()});
  const submitted=await app.sessionService.submitSession(session.id);
  const fixture=(q:typeof math,first:string,final:string)=>{
    const record={questionId:q.id,response:final,answeredAt:submitted.submittedAt,committed:true,
      inputMethod:q.questionType==="multiple_choice"?"choice" as const:"text" as const};
    return {...submitted,attemptId:q.id,testSetId:undefined,questionIds:[q.id],
      answers:{[q.id]:record},answerHistory:{[q.id]:[
        {...record,response:first,previousResponse:null},{...record,previousResponse:first}
      ]}};
  };
  const number=fixture(math,"100.0","100");
  expect(classifyAnswer(number,math)).toBeUndefined();
  const miss=fixture(math,"100","101");
  expect(classifyAnswer(miss,math)?.kind).toBe("missed");
  const corrected=fixture(science,"Roots",science.correctAnswer);
  expect(classifyAnswer(corrected,science)?.first).toBe("Roots");
  const accent=fixture(spanish,"dias"," ¡DÍAS! ");
  expect(classifyAnswer(accent,spanish)?.kind).toBe("reinforce");
  expect(classifyAnswer({...accent,answerHistory:undefined},spanish)).toBeUndefined();
  expect(classifyAnswer({...miss,answerHistory:undefined},math)?.kind).toBe("missed");
  const draft=fixture(math,"50","100");
  draft.answerHistory[math.id][0].committed=false;
  expect(classifyAnswer(draft,math)).toBeUndefined();
  draft.answers[math.id].response="5";
  draft.answers[math.id].committed=false;
  expect(classifyAnswer(draft,math)).toBeUndefined();
  const old=[miss,corrected,accent];
  const book=await subjectNotebook(repo,student.studentId,[submitted,...old,miss,
    {...miss,attemptId:"repeat"},{...miss,studentId:"other",attemptId:"foreign"},
    {...miss,attemptId:"missing",questionIds:["retired"]}]);
  expect(book.unavailable).toBe(1);
  expect(book.items.map(i=>i.subject).sort()).toEqual(["math","math","math","science","spanish"]);
  expect(book.items.filter(i=>i.answer.kind==="reinforce")).toHaveLength(2);
  for(const a of old) await store.set(STORE_NAMES.attempts,getStudentScopedKey(student.studentId,a.attemptId),a);
  const user=userEvent.setup();
  render(<AppServicesProvider services={app}><MemoryRouter><NotebookPage/></MemoryRouter></AppServicesProvider>);
  expect(await screen.findByRole("link",{name:/Missed · 2/})).toBeInTheDocument();
  await user.click(screen.getByRole("link",{name:/Needs Reinforcement · 2/}));
  await user.click(screen.getByRole("link",{name:"Spanish"}));
  await user.click(screen.getByRole("button",{expanded:false}));
  expect(screen.getByText("First answer: dias")).toBeInTheDocument();
  expect(screen.queryByText("First answer: Roots")).not.toBeInTheDocument();
  expect(screen.getByRole("link",{name:/Needs Reinforcement · 1/})).toBeInTheDocument();
});
