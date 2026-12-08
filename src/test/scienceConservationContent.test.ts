import { describe, expect, it } from "vitest";
import { createDefaultContentRepository } from "../services/contentRepository";

type Check = {
  slug: string; kind: "core" | "review"; number: number;
  givens: RegExp; answer: (...values: number[]) => string;
};
const water = "nutrient-runoff-aquatic-oxygen";
const habitat = "habitat-fragmentation-corridors";

// Recalculate from the student's visible data, not a generator or explanation.
const checks: Check[] = [
  { slug: water, kind: "core", number: 7, givens: /from (\d+) mg\/L to (\d+) mg\/L/,
    answer: (a, b) => `${a - b} mg/L.` },
  { slug: water, kind: "core", number: 11, givens: /concentration (\d+) mg\/L and volume (\d+) L/,
    answer: (concentration, volume) => `${concentration * volume} mg.` },
  { slug: water, kind: "core", number: 15, givens: /adds (\d+) units and respiration uses (\d+)/,
    answer: (added, used) => `A decrease of ${used - added} units.` },
  { slug: water, kind: "core", number: 21,
    givens: /A has (\d+) mg\/L of a nutrient in (\d+) L; B has (\d+) mg\/L in (\d+) L/,
    answer: (a, b, c, d) => `B: ${c * d} mg rather than ${a * b} mg.` },
  { slug: water, kind: "core", number: 23,
    givens: /begins with (\d+) oxygen units, gains (\d+) per round, and loses (\d+) per round.*after four rounds/,
    answer: (start, added, used) => `${start + 4 * (added - used)} units.` },
  { slug: water, kind: "core", number: 26,
    givens: /from (\d+) mg\/L to (\d+) mg\/L.*from (\d+) L to (\d+) L/,
    answer: (before, after, volumeBefore, volumeAfter) => {
      if (before * volumeBefore !== after * volumeAfter) throw new Error("Amounts differ");
      return `It stays at ${before * volumeBefore} mg.`;
    } },
  { slug: water, kind: "review", number: 3, givens: /from (\d+) mg\/L to (\d+) mg\/L/,
    answer: (a, b) => `${a - b} mg/L.` },
  { slug: water, kind: "review", number: 5, givens: /concentration (\d+) mg\/L and volume (\d+) L/,
    answer: (concentration, volume) => `${concentration * volume} mg.` },
  { slug: water, kind: "review", number: 8, givens: /gains (\d+) oxygen units and uses (\d+)/,
    answer: (added, used) => `An increase of ${added - used} units.` },
  { slug: water, kind: "review", number: 11,
    givens: /X contains (\d+) mg\/L in (\d+) L; Y contains (\d+) mg\/L in (\d+) L/,
    answer: (a, b, c, d) => `X: ${a * b} mg rather than ${c * d} mg.` },
  { slug: water, kind: "review", number: 13,
    givens: /starts with (\d+) oxygen units, gains (\d+) per round, and uses (\d+) per round.*after three rounds/,
    answer: (start, added, used) => `${start + 3 * (added - used)} units.` },
  { slug: habitat, kind: "core", number: 7, givens: /has (\d+) hectares before clearing and (\d+) afterward/,
    answer: (before, after) => `${before - after} hectares.` },
  { slug: habitat, kind: "core", number: 11, givens: /side length (\d+) units.*perimeter = 4 x side/,
    answer: (side) => `${4 * side} units.` },
  { slug: habitat, kind: "core", number: 15, givens: /(\d+) crossings over six monitoring nights/,
    answer: (count) => `${count / 6} crossings per night.` },
  { slug: habitat, kind: "core", number: 21,
    givens: /One square habitat block is (\d+) by (\d+) units. Four separated square blocks are each (\d+) by (\d+) units/,
    answer: (a, b, c, d) => {
      if (a * b !== 4 * c * d) throw new Error("Areas differ");
      return `The separated blocks have ${4 * 2 * (c + d)} boundary units rather than ${2 * (a + b)}.`;
    } },
  { slug: habitat, kind: "core", number: 24,
    givens: /Plan A costs (\d+) budget tokens and meets a target species' cover requirement; Plan B costs (\d+) but lacks required cover. The budget is (\d+)/,
    answer: (a, _b, budget) => a <= budget ? "Plan A only." : "Neither plan." },
  { slug: habitat, kind: "core", number: 26,
    givens: /(\d+) crossings in ten nights before a change and (\d+) in six nights afterward/,
    answer: (before, after) => `They rise from ${before / 10} to ${after / 6} crossings per night.` },
  { slug: habitat, kind: "core", number: 29, givens: /retains (\d+) of its original (\d+) hectares/,
    answer: (remaining, original) => `${remaining / original * 100}%.` },
  { slug: habitat, kind: "review", number: 3, givens: /from (\d+) hectares to (\d+)/,
    answer: (before, after) => `${before - after} hectares.` },
  { slug: habitat, kind: "review", number: 6, givens: /(\d+) crossings in seven nights/,
    answer: (count) => `${count / 7} crossings per night.` },
  { slug: habitat, kind: "review", number: 10, givens: /side (\d+) units.*perimeter = 4 x side/,
    answer: (side) => `${4 * side} units.` },
  { slug: habitat, kind: "review", number: 11,
    givens: /Plan X costs (\d+) tokens and supplies required cover; Plan Y costs (\d+) and also supplies cover. With a budget of (\d+)/,
    answer: (x, y, budget) => x <= budget ? y <= budget ? "Both plans." : "Plan X only." : y <= budget ? "Plan Y only." : "Neither plan." },
  { slug: habitat, kind: "review", number: 13, givens: /retains (\d+) of an original (\d+) hectares/,
    answer: (remaining, original) => `${remaining / original * 100}%.` },
];

function derive(check: Check, prompt: string) {
  const match = prompt.match(check.givens);
  if (!match) throw new Error("Missing visible givens");
  return check.answer(...match.slice(1).map(Number));
}

function verify(check: Check, prompt: string, key: string) {
  if (derive(check, prompt) !== key) throw new Error("Incorrect answer value or units");
}

function reachable(edges: string[], start: string) {
  const visited = new Set([start]);
  const queue = [start];
  while (queue.length) {
    const current = queue.shift()!;
    for (const edge of edges) {
      const [a, b] = edge.split("-");
      const next = a === current ? b : b === current ? a : undefined;
      if (next && !visited.has(next)) { visited.add(next); queue.push(next); }
    }
  }
  return [...visited].sort();
}

describe("science conservation investigations", () => {
  it("derives all quantitative answers from visible data and requested units", async () => {
    const repository = await createDefaultContentRepository();
    for (const check of checks) {
      const id = `science7-${check.slug}-${check.kind}`;
      const question = (await repository.getQuestionsForTestSet(id))
        .find((q) => q.id === `${id}-q${check.number}`)!;
      expect(question).toBeDefined();
      const answer = derive(check, question.prompt);
      expect(question.correctAnswer, question.id).toBe(answer);
      expect(question.choices!.filter((choice) => choice.value === answer)).toHaveLength(1);
    }
  });

  it("checks reachability from the authored network and blocked link", async () => {
    const id = `science7-${habitat}-core`;
    const repository = await createDefaultContentRepository();
    const question = (await repository.getQuestionsForTestSet(id)).find((q) => q.id === `${id}-q18`)!;
    const match = question.prompt.match(/links: ([A-D]-[A-D]), ([A-D]-[A-D]), and ([A-D]-[A-D]). If ([A-D]-[A-D]) is blocked/)!;
    expect(match).not.toBeNull();
    const edges = match.slice(1, 4);
    expect(reachable(edges, "A")).toEqual(["A", "B", "C", "D"]);
    const remaining = reachable(edges.filter((edge) => edge !== match[4]), "A");
    expect(remaining).toEqual(["A", "B"]);
    expect(question.correctAnswer).toBe(`${remaining.join(" and ")} only.`);
  });

  it("rejects omitted volume, concentration-as-amount, swapped keys, and inconsistent area", () => {
    const check = checks[1];
    const prompt = "A runoff sample has nutrient concentration 2 mg/L and volume 30 L. How much nutrient is carried in that sample?";
    expect(() => verify(check, prompt, "60 mg.")).not.toThrow();
    expect(() => verify(check, prompt.replace("30 L", "unknown"), "60 mg.")).toThrow("givens");
    expect(() => verify(check, prompt, "60 mg/L.")).toThrow("units");
    expect(() => verify(check, prompt, "32 mg.")).toThrow("Incorrect");
    const areaCheck = checks[14];
    expect(() => derive(areaCheck, "One square habitat block is 10 by 10 units. Four separated square blocks are each 4 by 4 units.")).toThrow("Areas differ");
  });
});
