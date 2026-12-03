import { describe, it, expect } from "vitest";
import { canSeeWord, canSelectWord, canConfirmGuess, mayReceiveWord } from "./wordAccess";

describe("word / role disclosure", () => {
  it("only SIAHDEL and HOSHYAR see the word", () => {
    expect(canSeeWord("SIAHDEL")).toBe(true);
    expect(canSeeWord("HOSHYAR")).toBe(true);
    expect(canSeeWord("OATHBREAKER")).toBe(false);
    expect(canSeeWord("BLADE_LORD")).toBe(false);
  });

  it("only SIAHDEL selects the word and confirms guesses", () => {
    expect(canSelectWord("SIAHDEL")).toBe(true);
    expect(canSelectWord("HOSHYAR")).toBe(false);
    expect(canConfirmGuess("SIAHDEL")).toBe(true);
    expect(canConfirmGuess("OATHBREAKER")).toBe(false);
  });

  it("mayReceiveWord never leaks to unauthorized or unknown recipients", () => {
    expect(mayReceiveWord("OATHBREAKER")).toBe(false);
    expect(mayReceiveWord(undefined)).toBe(false);
    expect(mayReceiveWord("SIAHDEL")).toBe(true);
  });
});
