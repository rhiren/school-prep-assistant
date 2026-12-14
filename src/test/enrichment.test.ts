import { expect, it } from "vitest";
import { createDefaultContentRepository } from "../services/contentRepository";
import { enrichmentPlan, winterPlan, winterState } from "../services/winter";
import { compareQuestionAnswer } from "../utils/answerNormalization";
import type { Question, TestAttempt } from "../domain/models";

// Each resolver works from the displayed numbers, not the bank key.
type Solve = (values: number[]) => number;
const math: Solve[][] = [
  [([a,b])=>a+b, ([a,b])=>a-b, ([a,b])=>a+b, ([a,b])=>a-b, ([a,b,c])=>a+b+c,
    ([a,b,c])=>a-b+c, ([a,b])=>b-a, ([a,b,c])=>a-b-c, ([a,b,c])=>c-2*a-b, ([a,b,c,d])=>a-b*(c-d)],
  [([a,b])=>a*b, ([a,b])=>a/b, ([a,b])=>a*b, ([a,b])=>a*b, ([a,b])=>a/b,
    ([a,b])=>a*b, ([a,b,c])=>a/b*c, ([a,b])=>a*b, ([a,b,c])=>a/b*c, ([a,b,c])=>a*(b+c)],
  [([a,b])=>a+b, ([a,b])=>a-b, ([a,b])=>a*b, ([a,b])=>a/b, ([a,b])=>a-b,
    ([a,b])=>a+b, ([a,b,c])=>a*(b-c), ([a,b,c])=>a-b+c, ([a,b,c,d,e])=>c+a*d-b*e, ([a,b])=>2*a-b],
  [([a])=>a/2, ([a])=>a/4, ([a])=>3*a/4, ([a])=>2*a/3, ([a,b])=>a/8+b/5,
    ([a])=>a/6, ([a])=>a*5/3, ([a])=>a/3, ([a])=>a/3, ([a])=>a*10/3],
  [([a,b])=>a+b, ([a,b])=>a-b, ([a,b])=>a*b, ([a,b])=>a/b, ([a,b])=>a*b,
    ([a])=>6*a, ([a,b])=>b/a, ([a,b,c])=>a-b*c, ([a,b])=>b/a, ([a,b,c,d,e])=>a-b*c-d*e],
  [([a,b])=>a*b/100, ([a,b])=>a*b/100, ([a,b])=>a*b/100, ([a,b])=>a*(1-b/100), ([a,b])=>a*(1+b/100),
    ([a,b])=>100*a/b, ([a,b])=>a*(1+b/100), ([a,b])=>b/(1-a/100), ([a,b,c])=>a*(1+b/100)*(1-c/100), ([a,b])=>100*(b-a)/a],
  [([a,b])=>a/b, ([a,b])=>b/a, ([a,b])=>a*b, ([a,b,c])=>c*b/a, ([a,b,c])=>b*c/a,
    ([a,b])=>60*a/b, ([a,b])=>a/b, ([a,b,c])=>c/(a+b), ([a,b,c,d])=>(a+c)/(b+d), ([a,b,c,d])=>100*c*a/(a+b)/(c+d)],
  [([a,b])=>b-a, ([a,b])=>b/a, ([a,b,c])=>(c+b)/a, ([a,b,c])=>c/a-b, ([a,b,c,d])=>(d-b)/(a-c),
    ([a,b,c])=>a*b+c, ([a,b])=>(b+a)/2, ([a])=>(a-1)/2, ([a,b])=>(a+b)/2, ([a])=>2*(a/6)**2],
];
const other: Record<string, Record<number,Solve>> = {
  "sci-1": {4: ([a,b])=>b-2*a, 5: ([,a,b])=>a/b},
  "sci-2": {3: ([a,b])=>60*a/b, 4: ([a,,b])=>b-a},
  "sci-3": {3: ([,,,,a,b])=>b-a, 4: ([a,b])=>100*(b-a)/a},
  "diag-1": {1: ([a,b])=>a+b, 2: ([a,b])=>a*b/100, 3: ([a,b,c,d])=>(d-b)/(c-a),
    4: ([a,b,c])=>(c+a*b)/(a-1), 7: ([a,b,c,d])=>d-a*c-b, 8: ([a,b,c,d])=>(d-c*b)/(a-b)},
  "diag-2": {5: ([a,b,c])=>(b-a)/c},
};
const recall = [
  "Hola Gracias días tardes noches mañana llamo llamas nada llaman",
  "estoy es eres están estamos soy está son estás somos",
  "mi mis tu sus nuestra nuestros tía tus su nuestras",
  "estudio comes vive abrimos escuchan aprendemos escribe hablan leo compran",
  "pan leche café favor mesa tés cuesta cuestan quiero queremos",
  "tengo vamos tienes va tenemos van voy estudiar vas tienen",
  "gusta gustan te nos Dónde Cuándo Cuántos le les gusta",
  "Eva Quito tres ocho martes cuatro cansada va tienen voy",
  "soy están nuestros tienes gustan tres va comemos",
];
const choices = [
  ["Diffusion","A to B","Particles move both ways","The center is closer","Use the same temperature","Slower oxygen transfer"],
  ["Heart rate","Oxygen","Respiration in muscle","It doubles","No, the exercise","First runner"],
  ["Hours of light","Carbon dioxide","Bubble sizes","Hold water temperature","Equal means","Water uptake"],
  ["(-1, 3), (0, 3), (1, 4)","y = -1.5x + 6"],
  ["Cell membrane","Sunlight","Aerobic cellular","Decomposers respiring","Vary water","Light-coated","Compare counts"],
];
function valid(q: Question, solve: Solve) {
  const nums = (q.prompt.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  const value = solve(nums);
  return q.questionType === "numeric" && !q.choices && Number.isFinite(value) &&
    Math.abs(value-Number(q.correctAnswer)) < 1e-8;
}
it("checks all enrichment keys, types, fresh prompts, choice order and progression", async () => {
  const repo = await createDefaultContentRepository();
  const normalize = (s:string) => s.toLowerCase().replace(/\s+/g," ").trim();
  const seen = new Set<string>();
  for (const task of winterPlan) for (const q of await repo.getQuestionsForTestSet(task.testId)) seen.add(normalize(q.prompt));
  let count=0, sequence="";
  for (const [i,t] of enrichmentPlan.entries()) {
    const set = await repo.getTestSet(t.testId);
    expect(set?.addedOn).toBeTruthy();
    expect(set?.conceptId).toBe(t.conceptId);
    const qs = await repo.getQuestionsForTestSet(t.testId);
    const keys = [...(choices[i-16] ?? [])];
    expect(qs.length).toBe(i<16 ? 10 : 8);
    let slots="";
    for (const [j,q] of qs.entries()) {
      count++;
      expect(seen.has(normalize(q.prompt)),q.id).toBe(false);
      seen.add(normalize(q.prompt));
      expect(q.eligibleForMixed).toBe(false);
      expect(q.explanation.length).toBeGreaterThan(9);
      expect(q.difficulty).toBe(j<2?"scaffold":j>=qs.length-2?"challenge":"standard");
      const solve = math[i]?.[j] ?? other[t.testId.replace("winter26-extra-","")]?.[j+1];
      if(solve) {
        expect(valid(q,solve),q.id).toBe(true);
        expect(valid({...q, prompt:"No numbers"},solve)).toBe(false);
        expect(valid({...q,correctAnswer:"9999"},solve)).toBe(false);
        expect(valid({...q,questionType:"multiple_choice"},solve)).toBe(false);
      } else if(t.subject==="Spanish") {
        const word = recall[i===21?8:i-8].split(" ")[j];
        expect(q.questionType).toBe("short_text");
        expect(q.correctAnswer).toBe(word);
        expect(compareQuestionAnswer(q," ¡"+word.toUpperCase().normalize("NFD")+"! ").isCorrect).toBe(true);
        expect(compareQuestionAnswer(q,word+"s").isCorrect).toBe(false);
        if (word==="tu") expect(compareQuestionAnswer(q,"tú").isCorrect).toBe(false);
      } else {
        const key = keys.shift()!;
        expect(q.questionType).toBe("multiple_choice");
        expect(q.choices).toHaveLength(4);
        expect(q.choices!.filter(c=>c.value.startsWith(key)).map(c=>c.value)).toEqual([q.correctAnswer]);
        for (const c of q.choices!) expect(compareQuestionAnswer(q,c.value).isCorrect).toBe(c.value===q.correctAnswer);
        slots+=q.choices!.findIndex(c=>c.value===q.correctAnswer);
      }
    }
    expect(keys).toHaveLength(0);
    const counts = [..."0123"].map(s=>slots.split(s).length-1);
    expect(Math.max(...counts)-Math.min(...counts)).toBeLessThanOrEqual(1);
    sequence+=slots;
  }
  expect(sequence).not.toMatch(/(.)\1\1|(.{2,4})\2|012|123|230|301|321|210|103|032/);
  expect(count).toBe(208);
});
it("keeps optional work out of Café prerequisites and delay calculations",()=>{
  const check = winterPlan.find(t=>t.stage==="Understanding Check" && t.subject==="Spanish")!;
  const attempt = (testSetId:string, days:number)=>({testSetId,conceptId:check.conceptId,submittedAt:new Date(Date.now()-days*86400000).toISOString()} as TestAttempt);
  const extra = attempt("winter26-extra-sp-2",0);
  expect(winterState(check,[extra],[]).locked).toContain("Workshop");
  expect(winterState(check,[extra,attempt("winter26-spanish-workshop",8)],[]).locked).toBe("");
});
