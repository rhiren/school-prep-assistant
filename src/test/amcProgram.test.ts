import { expect,it } from "vitest";
import { amcPlan, timedMinutes, holidayPlan } from "../services/winter";
import { createDefaultContentRepository } from "../services/contentRepository";
import { compareQuestionAnswer } from "../utils/answerNormalization";
import { closingKeys,solutions, extensionKeys } from "./amcSolutions";
import topics from "../../public/content/amc8/topics.json";

const shape = (s:string)=>s.replace(/\d+/g,"#").toLowerCase();
const topicMap:Record<string,string>=topics;
const getStage=(name:string)=>amcPlan.filter(t=>t.stage===name);

function digitProblem(prompt:string, key:string) {
  const match=/smallest digit replaces \? in (\d)\?(\d) to make a multiple of (\d+)/.exec(prompt);
  if (!match || !/^\d$/.test(key)) return false;
  const digit=Array.from({length:10},(_,i)=>i).find(i=>
    (Number(match[1])*100+i*10+Number(match[2]))%Number(match[3])===0);
  return digit===Number(key);
}

it("rejects missing givens, swapped keys and incorrect answer formats",()=>{
  const prompt="Which smallest digit replaces ? in 8?1 to make a multiple of 9?";
  expect(digitProblem(prompt,"0")).toBe(true);
  expect(digitProblem(prompt,"9")).toBe(false);
  expect(digitProblem(prompt,"(0,0)")).toBe(false);
  expect(digitProblem(prompt.replace("8?1","?1"),"0")).toBe(false);
});

it("validates all AMC banks, independent keys, choices, progression and topic routing",async()=>{
  const repo=await createDefaultContentRepository();
  const lessons=getStage("Topic");
  expect(["Advanced","Notebook","Challenge"].map(s=>getStage(s).length)).toEqual([5,12,2]);
  expect(new Set(getStage("Advanced").map(t=>shape(t.guide!))).size).toBe(5);
  expect(getStage("Notebook").map(t=>t.title)).toEqual(lessons.map(t=>t.title));
  expect(["Practice","Topic","Review","Speed","Mock"].map(s=>getStage(s).length)).toEqual([3,12,12,28,5]);
  expect(new Set(lessons.map(t=>shape(t.guide!))).size).toBe(12);
  const templates=new Map<string,[number,number]>();
  for(const [i,t] of lessons.entries()){
    expect(t.guide!.length).toBeGreaterThan(120);
    const qs=await repo.getQuestionsForTestSet(t.testId);
    qs.forEach((q,j)=>templates.set(shape(q.prompt),[i,j]));
  }
  expect(templates.size).toBe(180);
  const prompts=new Set<string>();
  const variants=[3,4,5,6,7,8].map(solutions);
  const mockForms=new Set<string>();
  let sequence="";
  for(const [i,t] of amcPlan.entries()){
    const qs=await repo.getQuestionsForTestSet(t.testId);
    const mock=t.stage==="Mock" || t.stage==="Challenge";
    expect(qs.length).toBe(mock?25:t.stage==="Topic"?15:5);
    expect(timedMinutes(t.testId)).toBe(mock?40:t.stage==="Speed"?10:0);
    expect(holidayPlan.some(h=>h.testId===t.testId)).toBe(false);
    expect((await repo.getTestSet(t.testId))?.addedOn).toBeTruthy();
    expect((await repo.getTestSetsForConcept(t.conceptId)).some(b=>b.id===t.testId)).toBe(false);
    const slots=[0,0,0,0,0];
    expect(new Set(qs.map(q=>shape(q.prompt))).size).toBe(qs.length);
    for(const [j,q] of qs.entries()){
      prompts.add(q.prompt);
      expect(lessons.some(l=>l.title===topicMap[q.id]),q.id).toBe(true);
      if(i<4) continue;
      const [easy,hard]=t.stage==="Challenge"?[6,15]:mock?[7,17]:t.stage==="Topic"?[5,10]:t.stage==="Speed"?[2,4]:[1,3];
      expect(q.difficulty,q.id).toBe(j<easy?"scaffold":j<hard?"standard":"challenge");
      expect(q.eligibleForMixed).toBe(false);
      expect(q.explanation.length).toBeGreaterThan(25);
      if(mock){
        expect(mockForms.has(shape(q.prompt)),q.id).toBe(false);
        mockForms.add(shape(q.prompt));
      }
      const variant=mock?2:t.stage==="Topic"?0:t.stage==="Review"?1:3+Math.floor((t.day-1)/10);
      let answer:number|undefined;
      if(extensionKeys[t.stage]) {
        answer=extensionKeys[t.stage][t.day-1][j];
        if(t.stage==="Notebook") expect(topicMap[q.id]).toBe(t.title);
      } else if(mock && j>=17) answer=closingKeys[t.day-2][j-17];
      else {
        const [unit,item]=templates.get(shape(q.prompt))!;
        if(unit===1 && item===4) expect(digitProblem(q.prompt,q.correctAnswer)).toBe(true);
        expect(topicMap[q.id]).toBe(lessons[unit].title);
        const version=(variant+3*unit+5*item+(unit===2 && item===1 ? 2 : 0))%6;
        answer=variants[version][unit][item];
      }
      expect(q.correctAnswer,q.id).toBe(String(answer));
      expect(q.choices!.map(c=>c.label).join("")).toBe("ABCDE");
      expect(new Set(q.choices!.map(c=>Number(c.value))).size).toBe(5);
      for(const [k,c] of q.choices!.entries()){
        expect(compareQuestionAnswer(q,c.value).isCorrect).toBe(c.value===String(answer));
        if(c.value===String(answer)){slots[k]++;sequence+=k;}
      }
    }
    if(i>=4)expect(slots).toEqual(Array(5).fill(qs.length/5));
  }
  expect(prompts.size).toBe(655);
  expect(sequence).not.toMatch(/012|123|234|340|401|432|321|210|104|043|(.{1,4})\1\1|(.{2,4})\2/);
});
