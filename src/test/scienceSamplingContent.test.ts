import { describe, expect, it } from "vitest";
import { createDefaultContentRepository } from "../services/contentRepository";

type Check = { kind: "core" | "review"; number: number; givens: RegExp; answer: (...n: number[]) => string };
const checks: Check[] = [
  { kind: "core", number: 5, givens: /(\d+) target plants in (\d+) square meters/,
    answer: (count, area) => `${count / area} plants per square meter.` },
  { kind: "core", number: 7, givens: /plots are (\d+), (\d+), (\d+), and (\d+)/,
    answer: (...n) => `${n.reduce((a, b) => a + b, 0) / n.length} plants.` },
  { kind: "core", number: 8, givens: /(\d+) plants per square meter in a (\d+)-square-meter meadow/,
    answer: (density, area) => `${density * area} plants.` },
  { kind: "core", number: 12, givens: /(\d+) plants in (\d+) square meters and (\d+) in (\d+) square meters/,
    answer: (a, b, c, d) => `The first: ${a / b} rather than ${c / d} plants per square meter.` },
  { kind: "core", number: 16, givens: /in (\d+) of (\d+) equal-sized plots/,
    answer: (present, total) => `${present / total * 100}%.` },
  { kind: "core", number: 21,
    givens: /(\d+)-square-meter wet zone estimated at (\d+) plants per square meter and an (\d+)-square-meter dry zone at (\d+)/,
    answer: (a, b, c, d) => `${a * b + c * d} plants.` },
  { kind: "core", number: 24, givens: /counts (\d+), (\d+), (\d+), (\d+), and (\d+)/,
    answer: (...n) => `${n.reduce((a, b) => a + b, 0) / n.length} plants per plot.` },
  { kind: "core", number: 28,
    givens: /(\d+) plants per square meter across (\d+) square meters, but a full census finds (\d+)/,
    answer: (density, area, census) => `${density * area - census} plants.` },
  { kind: "review", number: 3, givens: /(\d+) plants in (\d+) square meters/,
    answer: (count, area) => `${count / area} plants per square meter.` },
  { kind: "review", number: 5, givens: /plots are (\d+), (\d+), and (\d+).*a (\d+)-square-meter area/,
    answer: (a, b, c, area) => `${(a + b + c) / 3 * area} plants.` },
  { kind: "review", number: 8, givens: /in (\d+) of (\d+) plots/,
    answer: (present, total) => `${present / total * 100}%.` },
  { kind: "review", number: 11,
    givens: /(\d+) square meters at an estimated density of (\d+) plants per square meter and (\d+) square meters at (\d+)/,
    answer: (a, b, c, d) => `${a * b + c * d} plants.` },
  { kind: "review", number: 13, givens: /counts (\d+), (\d+), (\d+), and (\d+)/,
    answer: (...n) => `${n.reduce((a, b) => a + b, 0) / n.length} plants per plot.` },
];

function derive(check: Check, prompt: string) {
  const match = prompt.match(check.givens);
  if (!match) throw new Error("Missing visible sampling givens");
  return check.answer(...match.slice(1).map(Number));
}

function verify(check: Check, prompt: string, answer: string) {
  if (answer !== derive(check, prompt)) throw new Error("Incorrect quantity, units, or key");
}

describe("science sampling content", () => {
  it("independently derives every numerical answer from the visible sampling data", async () => {
    const repository = await createDefaultContentRepository();
    for (const check of checks) {
      const id = `science7-sampling-ecosystem-populations-${check.kind}`;
      const questions = await repository.getQuestionsForTestSet(id);
      const question = questions.find((item) => item.id === `${id}-q${check.number}`)!;
      expect(question).toBeDefined();
      const expected = derive(check, question.prompt);
      expect(question.correctAnswer, question.id).toBe(expected);
      expect(question.choices!.filter((choice) => choice.value === expected)).toHaveLength(1);
    }
  });

  it("rejects missing area, raw counts in place of density, and swapped keys", () => {
    const check = checks[0];
    const prompt = "A plot contains 12 target plants in 3 square meters. What is its density?";
    expect(() => verify(check, prompt, "4 plants per square meter.")).not.toThrow();
    expect(() => verify(check, prompt.replace("3 square meters", "an unspecified area"), "4 plants per square meter.")).toThrow("givens");
    expect(() => verify(check, prompt, "4 plants.")).toThrow("quantity");
    expect(() => verify(check, prompt, "12 plants per square meter.")).toThrow("key");
    expect(() => verify(check, prompt, "(4, 0)")).toThrow("units");
  });
});
