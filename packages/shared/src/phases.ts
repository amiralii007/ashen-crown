/**
 * Game phases and the authoritative state-machine ordering.
 * Phase IDs are mechanical and frozen; display labels come from identity.ts.
 */

import { PHASE_LABELS } from "./identity";

export const PHASES = [
  "WAITING_ROOM",
  "ROLE_REVEAL",
  "WORD_SELECTION",
  "QUESTION_PHASE",
  "WORD_RESOLVED",
  "ACCUSATION_PHASE",
  "VOTING",
  "RESULT",
  "NEXT_ROUND",
  "CANCELLED",
  "ABORTED",
] as const;

export type Phase = (typeof PHASES)[number];

export interface PhaseMeta {
  phase: Phase;
  nameFa: string;
  /** Whether a phase countdown timer is meaningful for this phase. */
  timed: boolean;
  /** Whether the phase ends the round / game flow. */
  terminal: boolean;
}

export const PHASE_META: Record<Phase, PhaseMeta> = {
  WAITING_ROOM: {
    phase: "WAITING_ROOM",
    nameFa: PHASE_LABELS.WAITING_ROOM,
    timed: false,
    terminal: false,
  },
  ROLE_REVEAL: {
    phase: "ROLE_REVEAL",
    nameFa: PHASE_LABELS.ROLE_REVEAL,
    timed: true,
    terminal: false,
  },
  WORD_SELECTION: {
    phase: "WORD_SELECTION",
    nameFa: PHASE_LABELS.WORD_SELECTION,
    timed: true,
    terminal: false,
  },
  QUESTION_PHASE: {
    phase: "QUESTION_PHASE",
    nameFa: PHASE_LABELS.QUESTION_PHASE,
    timed: true,
    terminal: false,
  },
  WORD_RESOLVED: {
    phase: "WORD_RESOLVED",
    nameFa: PHASE_LABELS.WORD_RESOLVED,
    timed: false,
    terminal: false,
  },
  ACCUSATION_PHASE: {
    phase: "ACCUSATION_PHASE",
    nameFa: PHASE_LABELS.ACCUSATION_PHASE,
    timed: true,
    terminal: false,
  },
  VOTING: {
    phase: "VOTING",
    nameFa: PHASE_LABELS.VOTING,
    timed: true,
    terminal: false,
  },
  RESULT: {
    phase: "RESULT",
    nameFa: PHASE_LABELS.RESULT,
    timed: false,
    terminal: true,
  },
  NEXT_ROUND: {
    phase: "NEXT_ROUND",
    nameFa: PHASE_LABELS.NEXT_ROUND,
    timed: false,
    terminal: false,
  },
  CANCELLED: {
    phase: "CANCELLED",
    nameFa: PHASE_LABELS.CANCELLED,
    timed: false,
    terminal: true,
  },
  ABORTED: {
    phase: "ABORTED",
    nameFa: PHASE_LABELS.ABORTED,
    timed: false,
    terminal: true,
  },
};

/**
 * Linear happy-path order used by the engine to validate forward transitions.
 * Terminal / control states (CANCELLED, ABORTED) are reachable from any
 * non-terminal phase and are handled specially, so they are excluded here.
 */
export const PHASE_ORDER: Phase[] = [
  "WAITING_ROOM",
  "ROLE_REVEAL",
  "WORD_SELECTION",
  "QUESTION_PHASE",
  "WORD_RESOLVED",
  "ACCUSATION_PHASE",
  "VOTING",
  "RESULT",
  "NEXT_ROUND",
];
