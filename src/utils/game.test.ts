import { describe, it, expect } from "vitest";
import { evaluateGuess } from "./evaluateGuess";
import { getDailyWord } from "./dailyWord";
import { WORDS } from "../data/words";
import { ALL_LETTERS } from "../data/keys";
describe("evaluateGuess", () => {
  it("marks an exact match as all correct", () => {
    expect(evaluateGuess("کتاب", "کتاب")).toEqual([
      "correct",
      "correct",
      "correct",
      "correct",
    ]);
  });

  it("marks letters that are not in the word as absent", () => {
    expect(evaluateGuess("پھول", "کتاب")).toEqual([
      "absent",
      "absent",
      "absent",
      "absent",
    ]);
  });

  it("handles repeated letters", () => {
    // answer ب ل ب ل, guess ب ب ل ل
    expect(evaluateGuess("ببلل", "بلبل")).toEqual([
      "correct",
      "present",
      "present",
      "correct",
    ]);
  });
});

describe("getDailyWord", () => {
  it("gives the same word for the same day", () => {
    expect(getDailyWord(new Date(2026, 11, 5, 9))).toBe(
      getDailyWord(new Date(2026, 11, 5, 22)),
    );
  });

  it("changes on the next day", () => {
    expect(getDailyWord(new Date(2026, 11, 5))).not.toBe(
      getDailyWord(new Date(2026, 11, 6)),
    );
  });
});

describe("word list", () => {
  it("has only 4-letter words", () => {
    const bad = WORDS.filter((w) => Array.from(w).length !== 4);
    expect(bad).toEqual([]);
  });

  it("only uses letters that are on the keyboard", () => {
    const bad = WORDS.filter((w) =>
      Array.from(w).some((c) => !ALL_LETTERS.has(c)),
    );
    expect(bad).toEqual([]);
  });

  it("has no duplicates", () => {
    expect(new Set(WORDS).size).toBe(WORDS.length);
  });
});
