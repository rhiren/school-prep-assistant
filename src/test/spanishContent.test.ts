import { describe, expect, it } from "vitest";
import { createDefaultContentRepository } from "../services/contentRepository";
import { DeterministicConceptTestEngine } from "../engines/deterministicConceptTestEngine";
import { StableSelectionStrategy } from "../engines/questionSelectionStrategy";
import { MemoryStorageService } from "../storage/memoryStorageService";
import { SessionRepository } from "../storage/repositories";
import { compareQuestionAnswer } from "../utils/answerNormalization";

describe("Spanish complete concept packs", () => {
  it("offers full core and review sessions with valid, balanced answer choices", async () => {
    const repository = await createDefaultContentRepository();
    const concepts = await repository.getCourseConcepts("spanish-7-beginner");
    const engine = new DeterministicConceptTestEngine(repository, new SessionRepository(new MemoryStorageService()), new StableSelectionStrategy());
    expect(concepts.length).toBeGreaterThanOrEqual(17);
    const ids = new Set<string>();
    for (const concept of concepts) {
      expect(await repository.getTutorialContent(concept.id)).toBeTruthy();
      const sets = await repository.getTestSetsForConcept(concept.id);
      expect(sets.some(s => s.type === "concept")).toBe(true);
      expect(sets.some(s => s.type === "review")).toBe(true);
      for (const set of sets.filter(s => s.type !== "understanding-check")) {
        const questions = await repository.getQuestionsForTestSet(set.id);
        expect(questions.length, set.id).toBeGreaterThanOrEqual(set.type === "review" ? 12 : 20);
        const session = await engine.createConceptSession(concept.id, set.id);
        expect(session.questionIds).toEqual(questions.map(q => q.id));
        const counts = [0, 0, 0, 0];
        const positions: number[] = [];
        const prompts = new Set<string>();
        for (const q of questions) {
          expect(ids.has(q.id), q.id).toBe(false);
          ids.add(q.id);
          expect(prompts.has(q.prompt), q.id).toBe(false);
          prompts.add(q.prompt);
          const choices = q.choices?.map(c => c.value) ?? [];
          expect(new Set(choices).size, q.id).toBe(4);
          const position = choices.indexOf(q.correctAnswer);
          expect(position, q.id).toBeGreaterThanOrEqual(0);
          counts[position] += 1;
          positions.push(position);
          for (const choice of choices) expect(compareQuestionAnswer(q, choice).isCorrect, q.id).toBe(choice === q.correctAnswer);
        }
        expect(Math.max(...counts) - Math.min(...counts), set.id).toBeLessThanOrEqual(1);
        expect(positions.some((p, i) => i > 1 && p === positions[i - 1] && p === positions[i - 2]), set.id).toBe(false);
      }
    }
  });

  it("scores independently reviewed Spanish answers and rejects plausible distractors", async () => {
    const repository = await createDefaultContentRepository();
    const cases = [
      ["spanish7-tener-needs-responsibilities-core-q03", "tenemos", "tienen"],
      ["spanish7-tener-needs-responsibilities-core-q16", "Tengo frío.", "Tengo fría."],
      ["spanish7-tener-needs-responsibilities-review-q08", "We do not have to write today.", "We must not write today."],
      ["spanish7-ir-places-plans-core-q11", "Vamos a comer.", "Vamos comer."],
      ["spanish7-ir-places-plans-core-q17", "At home", "At the park"],
      ["spanish7-ir-places-plans-review-q09", "Eva", "Luis"],
      ["spanish7-food-ordering-core-q11", "7 euros", "8 euros"],
      ["spanish7-food-ordering-core-q18", "Leche y una manzana", "Pan y leche"],
      ["spanish7-family-possessives-core-q06", "nuestra hermana", "nuestro hermana"],
      ["spanish7-family-possessives-core-q20", "It means someone's mother, but the owner needs context.", "It can only mean his mother."],
      ["spanish7-estar-feelings-locations-core-q13", "es; está", "está; es"],
      ["spanish7-estar-feelings-locations-core-q18", "Estar expresses location; it is not limited to temporary facts.", "Every permanent fact must use estar."],
      ["spanish7-time-and-dates-core-q18", "Son las siete menos cuarto.", "Son las seis menos cuarto."],
      ["spanish7-question-words-conversations-core-q15", "Soy de Perú.", "Vivo en California."],
    ];
    for (const [id, correct, incorrect] of cases) {
      const q = await repository.getQuestionById(id);
      expect(q, id).not.toBeNull();
      expect(compareQuestionAnswer(q!, correct).isCorrect, id).toBe(true);
      expect(compareQuestionAnswer(q!, incorrect).isCorrect, id).toBe(false);
    }
  });
});
