import { expect, it } from "vitest";
import { createDefaultContentRepository } from "../services/contentRepository";
import { amcPlan, holidayPlan } from "../services/winter";
import { compareQuestionAnswer } from "../utils/answerNormalization";

const range = (n:number) => Array.from({length:n}, (_,i)=>i+1);
const keys = [
  [25*36,60/.75,3,3,17+52],
  [4*3,8*7/2,"1/9",10-6,6+4],
  [7**2,21-15,100-4*12.5,12*2,30-11],
  [60-48+25,100*17,"3/10",28*2/7,Math.round(Math.sqrt(150)),16+24-8,"Green",
   5*14-4*12,120*.8,3*18,range(60).filter(n=>!(n%4)||!(n%6)).length,"-1/3",
   "2/5",24/3,120-100,9,5*12,66-11,15,125-13,3*24,
   range(20).filter(n=>n*(n+5)<200 && n*(n+5)%6===0).length,70-80+24,"1/9",
   range(999).filter(n=>range(n).filter(k=>n%k===0).length===3).length],
];

it("scores all five options against independent solutions and keeps AMC practice separate", async () => {
  const repo = await createDefaultContentRepository();
  const seen = new Set<string>();
  for (const [i,t] of amcPlan.slice(0,4).entries()) {
    expect(holidayPlan.some(h=>h.testId===t.testId)).toBe(false);
    expect((await repo.getTestSet(t.testId))?.addedOn).toBeTruthy();
    expect((await repo.getTestSetsForConcept(t.conceptId)).some(b=>b.id===t.testId)).toBe(false);
    const qs = await repo.getQuestionsForTestSet(t.testId);
    expect(qs.length).toBe(i===3 ? 25 : 5);
    const slots = [0,0,0,0,0];
    for (const [j,q] of qs.entries()) {
      const expected = String(keys[i][j]);
      expect(q.correctAnswer,q.id).toBe(expected);
      expect(q.choices?.map(c=>c.label).join("")).toBe("ABCDE");
      expect(q.eligibleForMixed).toBe(false);
      expect(q.difficulty).toBe(j<(i===3?7:2)?"scaffold":j<(i===3?17:4)?"standard":"challenge");
      expect(q.explanation.length).toBeGreaterThan(20);
      seen.add(q.prompt.replace(/\d+/g,"#"));
      for (const [k,c] of q.choices!.entries()) {
        expect(compareQuestionAnswer(q,c.value).isCorrect).toBe(c.value===expected);
        if (c.value===expected) slots[k]++;
      }
    }
    expect(slots).toEqual(Array(5).fill(qs.length/5));
  }
  expect(seen.size).toBe(40);
});
