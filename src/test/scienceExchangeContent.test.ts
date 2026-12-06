import { describe, expect, it } from "vitest";
import { createDefaultContentRepository } from "../services/contentRepository";

type Check = {
  slug: string;
  kind: "core" | "review";
  number: number;
  givens: RegExp;
  answer: (...values: number[]) => string;
};

// Derive from visible givens, independently of the authored keys and explanations.
const checks: Check[] = [
  { slug: "diffusion-exchange-surfaces", kind: "core", number: 7,
    givens: /(\d+) crossings into a compartment and (\d+) crossings out/,
    answer: (a, b) => `${a - b} particles.` },
  { slug: "diffusion-exchange-surfaces", kind: "core", number: 11,
    givens: /(\d+) particles in three minutes/,
    answer: (amount) => `${amount / 3} particles per minute.` },
  { slug: "diffusion-exchange-surfaces", kind: "core", number: 18,
    givens: /area (\d+) square units and serves volume (\d+) cubic units/,
    answer: (area, volume) => `${area / volume} square units per cubic unit.` },
  { slug: "diffusion-exchange-surfaces", kind: "core", number: 21,
    givens: /Equal-volume sides begin with (\d+) and (\d+) particles/,
    answer: (a, b) => `${(a + b) / 2} particles on each side.` },
  { slug: "diffusion-exchange-surfaces", kind: "review", number: 3,
    givens: /(\d+) particles enter a compartment and (\d+) leave/,
    answer: (a, b) => `${a - b} particles.` },
  { slug: "diffusion-exchange-surfaces", kind: "review", number: 11,
    givens: /Equal-volume compartments begin with (\d+) and (\d+) particles/,
    answer: (a, b) => `${(a + b) / 2} particles.` },
  { slug: "gas-exchange-circulation", kind: "core", number: 7,
    givens: /with (\d+) oxygen tokens and leaves with (\d+)/,
    answer: (a, b) => `${a - b} tokens.` },
  { slug: "gas-exchange-circulation", kind: "core", number: 11,
    givens: /(\d+) blood batches per minute, each delivering (\d+) oxygen tokens/,
    answer: (batches, delivery) => `${batches * delivery} tokens per minute.` },
  { slug: "gas-exchange-circulation", kind: "core", number: 21,
    givens: /A delivers (\d+) tokens per batch at (\d+) batches per minute; route B delivers (\d+) at (\d+) batches per minute/,
    answer: (a, b, c, d) => `A: ${a * b} rather than ${c * d} tokens per minute.` },
  { slug: "gas-exchange-circulation", kind: "core", number: 24,
    givens: /adds (\d+) carbon dioxide tokens from tissues each round but removes only (\d+).*over four rounds/,
    answer: (input, output) => `They increase by ${(input - output) * 4} tokens.` },
  { slug: "gas-exchange-circulation", kind: "core", number: 28,
    givens: /supply of (\d+) tokens. Each round it receives (\d+) and uses (\d+).*after three rounds/,
    answer: (start, input, used) => `${start + 3 * (input - used)} tokens.` },
  { slug: "gas-exchange-circulation", kind: "review", number: 3,
    givens: /with (\d+) oxygen tokens and leaves with (\d+)/,
    answer: (a, b) => `${a - b} tokens.` },
  { slug: "gas-exchange-circulation", kind: "review", number: 5,
    givens: /(\d+) batches per minute, delivering (\d+) tokens per batch/,
    answer: (batches, delivery) => `${batches * delivery} tokens per minute.` },
  { slug: "gas-exchange-circulation", kind: "review", number: 11,
    givens: /gains (\d+) tokens per round from tissues and loses (\d+).*over three rounds/,
    answer: (input, output) => `${(input - output) * 3} tokens.` },
  { slug: "gas-exchange-circulation", kind: "review", number: 13,
    givens: /begins at (\d+) tokens, receives (\d+) per round, and uses (\d+) per round.*after two rounds/,
    answer: (start, input, used) => `${start + 2 * (input - used)} tokens.` },
];

function verify(check: Check, prompt: string, key: string) {
  const match = prompt.match(check.givens);
  if (!match) throw new Error("Missing required visible givens");
  const expected = check.answer(...match.slice(1).map(Number));
  if (key !== expected) throw new Error("Incorrect value or answer format");
}

describe("science exchange quantitative reasoning", () => {
  it("derives transfer, rates, ratios, and conservation from visible questions", async () => {
    const repository = await createDefaultContentRepository();
    for (const check of checks) {
      const id = `science7-${check.slug}-${check.kind}`;
      const questions = await repository.getQuestionsForTestSet(id);
      const question = questions.find((item) => item.id === `${id}-q${check.number}`);
      expect(question, id).toBeDefined();
      expect(() => verify(check, question!.prompt, question!.correctAnswer)).not.toThrow();
      const values = question!.choices!.map((choice) => choice.value);
      expect(values.filter((value) => {
        try { verify(check, question!.prompt, value); return true; } catch { return false; }
      })).toHaveLength(1);
    }
  });

  it("rejects missing givens, mismatched representations, and swapped keys", () => {
    const check = checks[0];
    const prompt = "A model records 14 crossings into a compartment and 6 crossings out during one minute. What is the net inward transfer?";
    expect(() => verify(check, prompt, "8 particles.")).not.toThrow();
    expect(() => verify(check, prompt.replace("14", "?"), "8 particles.")).toThrow("givens");
    expect(() => verify(check, prompt, "(8, 0)")).toThrow("format");
    expect(() => verify(check, prompt, "8 particles per minute.")).toThrow("format");
    expect(() => verify(check, prompt, "20 particles.")).toThrow("Incorrect");
  });
});
