import { describe, expect, it } from "vitest";
import { createDefaultContentRepository } from "../services/contentRepository";
import { DeterministicConceptTestEngine } from "../engines/deterministicConceptTestEngine";
import { StableSelectionStrategy } from "../engines/questionSelectionStrategy";
import { MemoryStorageService } from "../storage/memoryStorageService";
import { SessionRepository } from "../storage/repositories";
import { compareQuestionAnswer } from "../utils/answerNormalization";

const writtenKeys: Record<string, string> = {
  "spanish7-gustar-writing-core": "gusta|gustan|gusta|gusta|gustan|gustan|le|les|te|nos|me|le|les|gusta|gusta|nos gustan|les gusta|le gustan|te gusta|me gustan",
  "spanish7-gustar-writing-review": "gustan|gusta|les|le|me|les|gusta|gusta|me gusta|le gustan|les gusta|nos gustan",
  "spanish7-agreement-writing-core": "hablo|bebes|vive|leemos|escriben|están|vamos|vas|tiene|tienen|está|son|llamas|llaman|estamos|trabaja|están|Vivimos|tengo|vamos a correr",
  "spanish7-agreement-writing-review": "lee|comemos|escribes|van|llama|tiene|somos|hablan|está|Voy|somos|tenemos que estudiar",
  "spanish7-written-recall-core": "días|tardes|mañana|tía|café|Nuestras|Nuestros|leo|tengo sueño|tiene frío|tenemos sed|voy a comer|tienes que leer|al|vamos a escribir|Yo no estudio hoy|Tú vas a leer|Nosotros tenemos hambre|Yo estoy en casa|Ellas están cansadas",
  "spanish7-written-recall-review": "gustan|vivimos|Nuestras|habla|les|lápiz|gusta|van|tío|es|me gusta|tengo calor|tenemos|le gustan|Estamos|va a cantar|nos gusta|llaman|Tú no tienes que escribir|te gustan|Nosotras vamos a bailar|les gusta|Ellas están en la biblioteca|A mí me gustan las canciones",
};

describe("Spanish complete concept packs", () => {
  it("offers full core and review sessions with valid, balanced answer choices", async () => {
    const repository = await createDefaultContentRepository();
    const concepts = await repository.getCourseConcepts("spanish-7-beginner");
    const engine = new DeterministicConceptTestEngine(repository, new SessionRepository(new MemoryStorageService()), new StableSelectionStrategy());
    expect(concepts.length).toBeGreaterThanOrEqual(21);
    const writtenPrompts = new Set<string>();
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
        const keys = writtenKeys[set.id]?.split("|");
        if (keys) expect(questions.map(q => q.correctAnswer)).toEqual(keys);
        const counts = [0, 0, 0, 0];
        const positions: number[] = [];
        const prompts = new Set<string>();
        for (const q of questions) {
          expect(ids.has(q.id), q.id).toBe(false);
          ids.add(q.id);
          expect(prompts.has(q.prompt), q.id).toBe(false);
          prompts.add(q.prompt);
          if (keys) {
            expect(q.questionType).toBe("short_text");
            expect(q.choices?.length ?? 0).toBe(0);
            expect(q.eligibleForMixed).toBe(false);
            expect(writtenPrompts.has(q.prompt), q.id).toBe(false);
            writtenPrompts.add(q.prompt);
            const answer = keys[prompts.size - 1];
            const formatted = answer.toUpperCase().normalize("NFD").replaceAll(" ", "  ");
            expect(compareQuestionAnswer(q, ` ¡${formatted}! `).isCorrect, q.id).toBe(true);
            const wrong = answer.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
            expect(compareQuestionAnswer(q, wrong === answer ? answer + "s" : wrong).isCorrect, q.id).toBe(false);
            continue;
          }
          const choices = q.choices?.map(c => c.value) ?? [];
          expect(new Set(choices).size, q.id).toBe(4);
          const position = choices.indexOf(q.correctAnswer);
          expect(position, q.id).toBeGreaterThanOrEqual(0);
          counts[position] += 1;
          positions.push(position);
          for (const choice of choices) expect(compareQuestionAnswer(q, choice).isCorrect, q.id).toBe(choice === q.correctAnswer);
        }
        if (keys) continue;
        expect(Math.max(...counts) - Math.min(...counts), set.id).toBeLessThanOrEqual(1);
        expect(positions.some((p, i) => i > 1 && p === positions[i - 1] && p === positions[i - 2]), set.id).toBe(false);
      }
    }
    expect(writtenPrompts.size).toBe(108);
  });

  it("delivers all 56 conjugation questions and scores their independently reviewed answers", async () => {
    const repository = await createDefaultContentRepository();
    const expected = {
      core: [
        "hablo", "comes", "vive", "estudiamos", "beben", "escribimos",
        "soy", "estás", "tenemos", "van", "Hablas", "bebemos", "viven", "habla",
        "Ustedes escriben.", "Nosotros comemos pan.", "Nosotras vivimos en California.",
        "Tengo sed.", "es; está", "vamos", "estudiar", "gusta", "gustan", "llamo",
        "Vivo en California.", "No tenemos que estudiar.", "Yo voy a escribir.",
        "Nos gustan los libros: libros is plural.", "son; están", "tiene; tienen",
        "María is one person; Pablo y yo means we.", "Me gusta leer y voy a escribir.",
      ],
      review: [
        "estudias", "comemos", "escribo", "viven", "eres", "voy", "estamos", "tienen", "Bebe",
        "Ellos hablan español.", "Sí, tengo un lápiz.", "Somos estudiantes y estamos en casa.",
        "gustan", "gusta", "¿Cómo te llamas?", "Mis hermanas se llaman Ana y Eva.",
        "Ellos tienen que comer.", "Ustedes van a estudiar.",
        "Use comemos: present-tense -er verbs take -emos for we.",
        "The first subject is I; the second is we.", "Tengo frío; ella está cansada.",
        "Nosotros vamos a estudiar porque tenemos un examen.", "gusta; gustan",
        "Vamos a clase y tenemos que leer.",
      ],
    };
    const allPrompts = new Set<string>();
    for (const [kind, answers] of Object.entries(expected)) {
      const questions = await repository.getQuestionsForTestSet(`spanish7-conjugation-checkpoint-${kind}`);
      expect(questions).toHaveLength(kind === "core" ? 32 : 24);
      let previousDifficulty = -1;
      for (const [i, q] of questions.entries()) {
        expect(q.id).toBe(`spanish7-conjugation-checkpoint-${kind}-q${String(i + 1).padStart(2, "0")}`);
        expect(q.correctAnswer, q.prompt).toBe(answers[i]);
        expect(compareQuestionAnswer(q, answers[i]).isCorrect, q.prompt).toBe(true);
        for (const choice of q.choices ?? []) {
          expect(compareQuestionAnswer(q, choice.value).isCorrect, q.prompt).toBe(choice.value === answers[i]);
        }
        expect(allPrompts.has(q.prompt), q.id).toBe(false);
        allPrompts.add(q.prompt);
        const difficulty = ["scaffold", "standard", "challenge"].indexOf(q.difficulty);
        expect(difficulty, q.id).toBeGreaterThanOrEqual(previousDifficulty);
        previousDifficulty = difficulty;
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
