import { describe, it, expect } from "vitest";
import { canTransition, transition, allowedTransitions, isTerminal, InvalidTransitionError } from "./stateMachine";

describe("state machine", () => {
  it("allows the documented happy path", () => {
    expect(canTransition("WAITING_ROOM", "ROLE_REVEAL")).toBe(true);
    expect(canTransition("ROLE_REVEAL", "WORD_SELECTION")).toBe(true);
    expect(canTransition("WORD_SELECTION", "QUESTION_PHASE")).toBe(true);
    expect(canTransition("QUESTION_PHASE", "WORD_RESOLVED")).toBe(true);
    expect(canTransition("WORD_RESOLVED", "ACCUSATION_PHASE")).toBe(true);
    expect(canTransition("ACCUSATION_PHASE", "VOTING")).toBe(true);
    expect(canTransition("VOTING", "RESULT")).toBe(true);
    expect(canTransition("RESULT", "NEXT_ROUND")).toBe(true);
    expect(canTransition("NEXT_ROUND", "ROLE_REVEAL")).toBe(true);
  });

  it("forbids skipping phases", () => {
    expect(canTransition("WAITING_ROOM", "VOTING")).toBe(false);
    expect(canTransition("ROLE_REVEAL", "RESULT")).toBe(false);
    expect(canTransition("QUESTION_PHASE", "VOTING")).toBe(false);
  });

  it("lets any live phase be cancelled or aborted", () => {
    for (const p of ["ROLE_REVEAL", "WORD_SELECTION", "QUESTION_PHASE", "VOTING"] as const) {
      expect(allowedTransitions(p)).toContain("CANCELLED");
      expect(allowedTransitions(p)).toContain("ABORTED");
    }
  });

  it("terminal states cannot transition onward", () => {
    expect(allowedTransitions("CANCELLED")).toEqual([]);
    expect(isTerminal("ABORTED")).toBe(true);
  });

  it("transition() throws on invalid jumps", () => {
    expect(() => transition("WAITING_ROOM", "RESULT")).toThrow(InvalidTransitionError);
  });
});
