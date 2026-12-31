import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { expect, it } from "vitest";
import { WinterPage } from "../routes/WinterPage";
import { AppServicesProvider, createAppServices } from "../state/AppServicesProvider";
import { MemoryStorageService } from "../storage/memoryStorageService";
import { getStudentScopedKey, STORE_NAMES } from "../storage/repositories";
import { amcPlan, notebookDue, notebookEntry } from "../services/winter";
import { reviewPriorities } from "../services/amcReview";

it("rebuilds corrections from saved attempts without double counting or inferring missing history", async () => {
  const store = new MemoryStorageService();
  const app = await createAppServices(store);
  const profile = await app.studentProfileService.getActiveProfile();
  const mock = amcPlan.find(t=>t.stage==="Mock")!;
  const session = await app.testGenerationService.createConceptSession(mock.conceptId, mock.testId);
  const answer = (i:number,response:string)=>app.sessionService.saveAnswer(session.id,{
    questionId:session.questionIds[i],response,inputMethod:"choice",committed:true,answeredAt:new Date().toISOString()
  });
  for(const response of ["23","33","37"]) await answer(0,response);
  for(const response of ["1700","1800","1700"]) await answer(1,response);
  await answer(2,"1/4");
  const attempt=await app.sessionService.submitSession(session.id);
  const [result]=attempt.results;
  const id=result.questionId;
  const entries=attempt.answerHistory![id];
  expect([...reviewPriorities([attempt])]).toEqual([["Data & coordinates",1]]);
  expect([...reviewPriorities([attempt],"reinforce")]).toEqual([["Arithmetic shortcuts",1]]);
  expect(notebookEntry(attempt,result)?.first).toBe("23");
  for(const history of [[],entries.slice(1),[...entries,...entries],
    [{...entries[0],inputMethod:"text" as const,committed:false},...entries.slice(1)]]) {
    expect(notebookEntry({...attempt,answerHistory:{[id]:history}},result)).toBeUndefined();
  }
  expect(notebookEntry({...attempt,testSetId:"ordinary"},result)).toBeUndefined();
  expect(notebookEntry(attempt,{...result,submittedAnswer:" "})).toBeUndefined();
  const retry=amcPlan.find(t=>t.stage==="Notebook" && t.title==="Arithmetic shortcuts")!;
  const open=()=>app.testGenerationService.createConceptSession(retry.conceptId,retry.testId);
  await expect(open()).rejects.toThrow("Opens");
  attempt.submittedAt=new Date(Date.now()-80*3600000).toISOString();
  expect(notebookDue(retry.title,[attempt])).toBe(Date.parse(attempt.submittedAt)+72*3600000);
  await store.set(STORE_NAMES.attempts,getStudentScopedKey(profile.studentId,attempt.attemptId),attempt);
  const user=userEvent.setup();
  render(<AppServicesProvider services={app}><MemoryRouter initialEntries={["/amc8?stage=Notebook"]}>
    <WinterPage competition />
  </MemoryRouter></AppServicesProvider>);
  await user.click(await screen.findByRole("link",{name:/Needs Reinforcement · 1/}));
  await user.click(screen.getByText(/1 corrected/));
  expect(screen.getByText("First choice: 23")).toBeInTheDocument();
  expect(screen.getByText("Final answer: 37")).toBeInTheDocument();
  expect(screen.getByRole("button",{name:"Start practice"})).toBeEnabled();
  expect((await open()).questionIds).toHaveLength(5);
});
