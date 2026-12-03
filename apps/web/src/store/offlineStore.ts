import { create } from "zustand";
import type { Role, Difficulty, WinnerSide } from "@ashen-crown/shared";
import { RESULT_MESSAGES } from "@ashen-crown/shared";
import {
  assignRoles,
  compositionForPlayerCount,
  tallyVotes,
  type Ballot,
} from "@ashen-crown/game-engine";
import { pickOfflineWord } from "../data/offlineWords";

export type OfflineStep =
  | "setup"
  | "reveal"
  | "leaderWord"
  | "leaderKnow"
  | "eyePeek"
  | "handToLeader"
  | "question"
  | "sealChance"
  | "accusation"
  | "voting"
  | "result";

export interface OfflinePlayer {
  index: number;
  name: string;
  role: Role;
}

export interface OfflineResult {
  wordFound: boolean;
  word: string;
  category: string;
  accusedIndex: number | null;
  winnerSide: WinnerSide;
  tally: Record<string, number>;
  messageFa: string;
}

interface OfflineState {
  step: OfflineStep;
  players: OfflinePlayer[];
  categories: string[];
  difficulty: Difficulty;

  revealIndex: number;
  category: string | null;
  word: string | null;
  usedWords: string[];

  passIndex: number;
  accusations: Ballot[];
  votes: Ballot[];

  result: OfflineResult | null;

  setup: (opts: { names: string[]; categories: string[]; difficulty: Difficulty }) => void;
  confirmRoleSeen: () => void;
  setWord: (category: string, word: string | null) => void;
  leaderKnowsWord: () => void;
  zirakConfirmed: () => void;
  divStartsRound: () => void;
  wordFound: () => void;
  timeUp: () => void;
  skipSeal: () => void;
  sealGuess: (targetIndex: number) => void;
  submitNomination: (targetIndex: number) => void;
  submitVote: (targetIndex: number) => void;
  finish: (r: OfflineResult) => void;
  playAgain: () => void;
  reset: () => void;
}

const pid = (i: number) => `p${i}`;

export const useOffline = create<OfflineState>((set, get) => ({
  step: "setup",
  players: [],
  categories: [],
  difficulty: "EASY",
  revealIndex: 0,
  category: null,
  word: null,
  usedWords: [],
  passIndex: 0,
  accusations: [],
  votes: [],
  result: null,

  setup: ({ names, categories, difficulty }) => {
    const count = names.length;
    const comp = compositionForPlayerCount(count);
    if (!comp) return;
    const roleMap = assignRoles(
      names.map((_, i) => pid(i)),
      comp,
    );
    const players: OfflinePlayer[] = names.map((name, i) => ({
      index: i,
      name: name.trim() || `بازیکن ${i + 1}`,
      role: roleMap[pid(i)] as Role,
    }));
    set({
      players,
      categories,
      difficulty,
      step: "reveal",
      revealIndex: 0,
      category: null,
      word: null,
      passIndex: 0,
      accusations: [],
      votes: [],
      result: null,
    });
  },

  confirmRoleSeen: () => {
    const { revealIndex, players } = get();
    if (revealIndex + 1 < players.length) {
      set({ revealIndex: revealIndex + 1 });
    } else {
      set({ step: "leaderWord" });
    }
  },

  setWord: (category, manual) => {
    const { difficulty, usedWords } = get();
    let word = manual?.trim() || null;
    if (!word) {
      const chosen = pickOfflineWord(category, difficulty, new Set(usedWords));
      word = chosen?.word ?? null;
    }
    if (!word) return;
    set((s) => ({
      category,
      word,
      usedWords: [...s.usedWords, word as string].slice(-50),
      // سیه‌دل must see/memorize the word (esp. random) before هشیار peeks
      step: "leaderKnow",
    }));
  },

  leaderKnowsWord: () => set({ step: "eyePeek" }),

  zirakConfirmed: () => set({ step: "handToLeader" }),

  divStartsRound: () => set({ step: "question" }),

  wordFound: () => {
    const hasBlade = get().players.some((p) => p.role === "BLADE_LORD");
    if (hasBlade) {
      set({ step: "sealChance", passIndex: 0, accusations: [], votes: [] });
    } else {
      set({ step: "voting", passIndex: 0, accusations: [], votes: [] });
    }
  },

  timeUp: () => {
    const { word, category } = get();
    get().finish({
      wordFound: false,
      word: word ?? "",
      category: category ?? "",
      accusedIndex: null,
      winnerSide: "NONE",
      tally: {},
      messageFa: RESULT_MESSAGES.noneTimeout,
    });
  },

  skipSeal: () => set({ step: "voting", passIndex: 0, accusations: [], votes: [] }),

  sealGuess: (targetIndex) => {
    const { players, word, category } = get();
    const target = players[targetIndex];
    if (!target) return;
    const winnerSide: WinnerSide = target.role === "HOSHYAR" ? "OATHBREAKER" : "HOSHYAR";
    get().finish({
      wordFound: true,
      word: word ?? "",
      category: category ?? "",
      accusedIndex: targetIndex,
      winnerSide,
      tally: {},
      messageFa:
        winnerSide === "OATHBREAKER"
          ? RESULT_MESSAGES.bladeCorrect(target.name)
          : RESULT_MESSAGES.bladeWrong,
    });
  },

  submitNomination: (targetIndex) => {
    const { passIndex, players, accusations } = get();
    const next = [...accusations, { voterId: pid(passIndex), targetId: pid(targetIndex) }];
    const done = passIndex + 1 >= players.length;
    if (done) {
      set({ accusations: next, step: "voting", passIndex: 0, votes: [] });
    } else {
      set({ accusations: next, passIndex: passIndex + 1 });
    }
  },

  submitVote: (targetIndex) => {
    const { passIndex, players, votes } = get();
    const next = [...votes, { voterId: pid(passIndex), targetId: pid(targetIndex) }];
    const done = passIndex + 1 >= players.length;
    if (done) {
      set({ votes: next });
      computeResult(get, set);
    } else {
      set({ votes: next, passIndex: passIndex + 1 });
    }
  },

  finish: (r) => set({ step: "result", result: r }),

  playAgain: () => {
    const { players, categories, difficulty } = get();
    get().setup({ names: players.map((p) => p.name), categories, difficulty });
  },

  reset: () =>
    set({
      step: "setup",
      players: [],
      revealIndex: 0,
      category: null,
      word: null,
      passIndex: 0,
      accusations: [],
      votes: [],
      result: null,
    }),
}));

function computeResult(
  get: () => OfflineState,
  set: (partial: Partial<OfflineState>) => void,
) {
  const { players, votes, word, category } = get();
  const voters = new Set(players.map((p) => pid(p.index)));
  const targets = new Set(players.map((p) => pid(p.index)));
  const outcome = tallyVotes(votes, voters, targets, { tieBreak: "NONE" });
  const accused = outcome.accusedId ? Number(outcome.accusedId.slice(1)) : null;
  const accusedRole = accused != null ? players[accused]?.role : null;
  const winnerSide: WinnerSide = accusedRole === "HOSHYAR" ? "OATHBREAKER" : "HOSHYAR";
  const tally: Record<string, number> = {};
  for (const [key, count] of Object.entries(outcome.tally)) tally[key.slice(1)] = count;

  const messageFa = outcome.tie
    ? RESULT_MESSAGES.voteTieHoshyar
    : winnerSide === "OATHBREAKER"
      ? RESULT_MESSAGES.oathbreakerFoundHoshyar(players[accused as number]?.name ?? "؟")
      : RESULT_MESSAGES.hoshyarEscaped;

  set({
    step: "result",
    result: {
      wordFound: true,
      word: word ?? "",
      category: category ?? "",
      accusedIndex: accused,
      winnerSide,
      tally,
      messageFa,
    },
  });
}
