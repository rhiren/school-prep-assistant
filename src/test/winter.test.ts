import { expect, it } from "vitest";
import { createDefaultContentRepository } from "../services/contentRepository";
import { winterPlan } from "../services/winter";
import { compareQuestionAnswer } from "../utils/answerNormalization";
import type { Question } from "../domain/models";

// Solve numeric prompts from their displayed givens, independently of the stored keys.
const solve: Record<string, (n: number[]) => number> = {
  "math-start-1": ([p,n]) => p*n,
  "math-start-3": ([x,y,u,v]) => (v-y)/(u-x),
  "math-start-5": ([a,b,c]) => c/(a-b),
  "math-start-7": ([x,y,u,v,t]) => y+(t-x)*(v-y)/(u-x),
  "math-workshop-1": ([p,n]) => p*n,
  "math-workshop-3": ([x,m,b]) => m*x+b,
  "math-workshop-5": ([x,m,b,a]) => a*x-m*x-b,
  "math-workshop-8": ([m,b,d,a]) => (b+d)/(a-m),
  "math-understanding-check-1": ([b,m,n]) => b+m*n,
  "math-understanding-check-3": ([x,y,u,v]) => (v-y)/(u-x),
  "math-understanding-check-5": ([b,m,a]) => b/(a-m),
  "math-understanding-check-7": ([a,b,m,c]) => a===m && b!==c ? 0 : NaN,
  "math-final-1": ([p,n]) => p*n,
  "math-final-3": ([x,y,u,v]) => (v-y)/(u-x),
  "math-final-5": ([a,m,b]) => b/(a-m),
  "math-final-7": ([y,x,v,u]) => y-x*(v-y)/(u-x),
  "math-final-9": ([budget,p,b]) => Math.floor((budget-b)/p),
  "math-final-11": ([b,m,c,a]) => b+m*(b-c)/(a-m),
  "math-final-12": ([x,y,t]) => x===t ? 2*y : NaN,
  "science-start-4": ([a,b]) => a-b,
  "science-workshop-3": ([a,b,c,d]) => c-d-(a-b),
  "science-understanding-check-3": ([a,b]) => a/b,
  "science-understanding-check-8": ([a,b,c,d,e,f]) => (a+b+c-d-e-f)/3,
  "science-final-4": ([a,b,t]) => (a-b)/t,
  "science-final-10": ([a,b,c,d,e,f]) => (a+b+c-d-e-f)/3,
};
function validNumeric(q: Question) {
  const answer = solve[q.id.slice("winter26-".length)](q.prompt.match(/\d+/g)?.map(Number) ?? []);
  return q.questionType === "numeric" && !q.choices && Number.isFinite(answer) && String(answer) === q.correctAnswer;
}

// Independently reviewed identifying text for each non-numeric answer, in plan order.
const keys = [
  "Fixed cost|1:4, 1:5|2y = 8x + 10|y = 2x and y = 2x + 1",
  "Alveoli|Xylem|Respiring muscle|Same plants|Transpiration|No extra mean|Oxygen delivery",
  "estoy|Un té|mis dos hermanas|¿Cómo estás?|tenemos|Voy a preparar té.|Está en casa y está cansada.|Son ocho",
  "y = 2x + 6|Six drinks|One line|Each input",
  "Roots|Alveoli to blood|Reduce evaporation|It removes humid|From blood into|Leaf area|Larger average",
  "Buenos días|tengo|Están en la mesa|su café|¿Qué desea usted?|vamos|Están nerviosas|Son ocho",
  "y = 3x + 9|2:7, 3:7|The constant should be -6|A second shared",
  "At alveoli|Stomata|More oxygen|Exposed soil|Very humid|No, hours",
  "estás|Tenemos agua|Está cansado|Mis padres están|Quisiera dos|comprar|Vamos a estudiar.|Dos dólares",
  "8 dollars|3:11, 4:12, 3:14|3y = 15x + 6|y = 7x + 2 and y = 7x - 2|Discounts",
  "Aerobic respiration|Stomata|Thin walls|Blood carries|Vary intensity|Less water|The last two|An identical bag|Too little blood|Match temperatures",
  "soy|Buenas tardes|Las cucharas están|nuestras primas|¿Cuánto cuesta|gustan|Quisiera un|Tenemos que limpiar|Están contentas|Voy a comprar|Cinco dólares|Estamos en casa y vamos",
];
it("checks winter question math, answer identity, coverage, variety and order", async () => {
  const repo = await createDefaultContentRepository();
  const seen = new Set<string>();
  let sequence = "";
  for (const [i,t] of winterPlan.entries()) {
    const questions = await repo.getQuestionsForTestSet(t.testId);
    expect((await repo.getTestSet(t.testId))?.addedOn).toBeTruthy();
    expect(await repo.getTestSetsForConcept(t.conceptId)).not.toContainEqual(expect.objectContaining({id:t.testId}));
    expect(questions).toHaveLength(i < 9 ? 8 : 12);
    const answers = keys[i].split("|");
    let slots = "";
    for (const [j,q] of questions.entries()) {
      expect(q.difficulty).toBe(j<2 ? "scaffold" : j<(i<9 ? 6 : 8) ? "standard" : "challenge");
      expect(q.eligibleForMixed).toBe(false);
      expect(q.explanation.trim().length).toBeGreaterThan(10);
      const template = q.prompt.toLowerCase().replace(/\d+/g,"#");
      expect(seen.has(template),q.id).toBe(false);
      seen.add(template);
      if (q.choices) {
        expect(q.choices).toHaveLength(4);
        expect(q.correctAnswer,q.id).toMatch(new RegExp("^"+answers.shift()!.replace(/[.*+?^$()|[\]\\]/g,"\\$&")));
        slots += q.choices.findIndex(c => c.value === q.correctAnswer);
        for (const c of q.choices) expect(compareQuestionAnswer(q,c.value).isCorrect).toBe(c.value===q.correctAnswer);
      } else {
        expect(validNumeric(q),q.id).toBe(true);
        expect(validNumeric({...q,correctAnswer:"999"})).toBe(false);
        expect(validNumeric({...q,prompt:"Missing givens"})).toBe(false);
        expect(validNumeric({...q,questionType:"multiple_choice"})).toBe(false);
      }
    }
    expect(answers).toHaveLength(0);
    const counts = [..."0123"].map(s => slots.split(s).length-1);
    expect(Math.max(...counts)-Math.min(...counts)).toBeLessThanOrEqual(1);
    sequence += slots;
  }
  expect(sequence).not.toMatch(/(.)\1\1|(.{2,4})\2|012|123|230|301|321|210|103|032/);
  expect(seen.size).toBe(108);
});
