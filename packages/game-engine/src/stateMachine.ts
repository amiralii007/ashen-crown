import type { Phase } from "@ashen-crown/shared";

/**
 * Authoritative forward-transition table (spec §7).
 * A client can NEVER force a phase by emitting an arbitrary event; the server
 * only applies transitions listed here.
 */
const TRANSITIONS: Record<Phase, Phase[]> = {
  WAITING_ROOM: ["ROLE_REVEAL", "CANCELLED", "ABORTED"],
  ROLE_REVEAL: ["WORD_SELECTION", "CANCELLED", "ABORTED"],
  WORD_SELECTION: ["QUESTION_PHASE", "CANCELLED", "ABORTED"],
  QUESTION_PHASE: ["WORD_RESOLVED", "RESULT", "CANCELLED", "ABORTED"],
  WORD_RESOLVED: ["ACCUSATION_PHASE", "RESULT", "CANCELLED", "ABORTED"],
  ACCUSATION_PHASE: ["VOTING", "RESULT", "CANCELLED", "ABORTED"],
  VOTING: ["RESULT", "CANCELLED", "ABORTED"],
  RESULT: ["NEXT_ROUND", "CANCELLED"],
  NEXT_ROUND: ["ROLE_REVEAL", "RESULT", "CANCELLED", "ABORTED"],
  CANCELLED: [],
  ABORTED: [],
};

export function allowedTransitions(from: Phase): Phase[] {
  return TRANSITIONS[from] ?? [];
}

export function canTransition(from: Phase, to: Phase): boolean {
  return (TRANSITIONS[from] ?? []).includes(to);
}

export class InvalidTransitionError extends Error {
  constructor(public readonly from: Phase, public readonly to: Phase) {
    super(`INVALID_TRANSITION: ${from} -> ${to}`);
    this.name = "InvalidTransitionError";
  }
}

/** Returns the next phase or throws InvalidTransitionError. */
export function transition(from: Phase, to: Phase): Phase {
  if (!canTransition(from, to)) throw new InvalidTransitionError(from, to);
  return to;
}

export function isTerminal(phase: Phase): boolean {
  return phase === "RESULT" || phase === "CANCELLED" || phase === "ABORTED";
}
