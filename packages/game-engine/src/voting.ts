import type { Rng } from "./roleAssignment";
import { mathRandom } from "./roleAssignment";

export interface Ballot {
  voterId: string;
  targetId: string;
}

export type TieBreakMode = "NONE" | "BLADE_LORD_DECIDES" | "RANDOM";

export interface VotingOptions {
  tieBreak: TieBreakMode;
  rng?: Rng;
}

export interface VotingOutcome {
  /** target playerId -> vote count */
  tally: Record<string, number>;
  votesCast: number;
  maxCount: number;
  /** Players tied for the top (length > 1 means a tie). */
  tiedCandidates: string[];
  tie: boolean;
  /** The eliminated player, or null if no clean elimination / tie unresolved. */
  accusedId: string | null;
  tieBreakApplied: TieBreakMode;
}

/**
 * Count accusation votes.
 * Default/official behaviour on a tie is NONE (nobody is eliminated).
 */
export function tallyVotes(
  ballots: Ballot[],
  eligibleVoters: ReadonlySet<string>,
  eligibleTargets: ReadonlySet<string>,
  options: VotingOptions,
): VotingOutcome {
  const tally: Record<string, number> = {};
  for (const t of eligibleTargets) tally[t] = 0;

  const seenVoters = new Set<string>();
  let votesCast = 0;

  for (const b of ballots) {
    if (!eligibleVoters.has(b.voterId)) continue;
    if (!eligibleTargets.has(b.targetId)) continue;
    if (seenVoters.has(b.voterId)) continue;
    seenVoters.add(b.voterId);
    tally[b.targetId] = (tally[b.targetId] ?? 0) + 1;
    votesCast++;
  }

  let maxCount = 0;
  for (const c of Object.values(tally)) if (c > maxCount) maxCount = c;

  const tiedCandidates =
    maxCount === 0 ? [] : Object.keys(tally).filter((k) => tally[k] === maxCount);
  const tie = tiedCandidates.length > 1;

  let accusedId: string | null = null;
  if (maxCount > 0 && !tie) {
    accusedId = tiedCandidates[0] as string;
  } else if (tie && options.tieBreak === "RANDOM") {
    const rng = options.rng ?? mathRandom;
    const idx = Math.floor(rng() * tiedCandidates.length);
    accusedId = tiedCandidates[idx] as string;
  }

  return {
    tally,
    votesCast,
    maxCount,
    tiedCandidates,
    tie,
    accusedId,
    tieBreakApplied: options.tieBreak,
  };
}

/**
 * Tie-break helper: among tied candidates, pick the one that received the most
 * votes cast BY BLADE_LORD players. If those are also tied, returns null.
 */
export function bladeLordDecidesTieBreak(
  ballots: Ballot[],
  bladeLordIds: ReadonlySet<string>,
  tiedCandidates: ReadonlyArray<string>,
): string | null {
  const counts: Record<string, number> = {};
  for (const c of tiedCandidates) counts[c] = 0;
  for (const b of ballots) {
    if (!bladeLordIds.has(b.voterId)) continue;
    if (b.targetId in counts) counts[b.targetId] = (counts[b.targetId] ?? 0) + 1;
  }
  let max = 0;
  for (const c of Object.values(counts)) if (c > max) max = c;
  if (max === 0) return null;
  const top = tiedCandidates.filter((c) => counts[c] === max);
  return top.length === 1 ? (top[0] as string) : null;
}
