import { describe, it, expect } from "vitest";
import { tallyVotes, bladeLordDecidesTieBreak } from "./voting";

const set = (...xs: string[]) => new Set(xs);

describe("voting", () => {
  const voters = set("a", "b", "c", "d");
  const targets = set("a", "b", "c", "d");

  it("counts a clean majority", () => {
    const r = tallyVotes(
      [
        { voterId: "a", targetId: "b" },
        { voterId: "c", targetId: "b" },
        { voterId: "d", targetId: "a" },
      ],
      voters,
      targets,
      { tieBreak: "NONE" },
    );
    expect(r.tally).toEqual({ a: 1, b: 2, c: 0, d: 0 });
    expect(r.accusedId).toBe("b");
    expect(r.tie).toBe(false);
  });

  it("ignores duplicate ballots from the same voter (idempotent)", () => {
    const r = tallyVotes(
      [
        { voterId: "a", targetId: "b" },
        { voterId: "a", targetId: "b" },
        { voterId: "a", targetId: "c" },
      ],
      voters,
      targets,
      { tieBreak: "NONE" },
    );
    expect(r.votesCast).toBe(1);
  });

  it("rejects ineligible voters and targets", () => {
    const r = tallyVotes(
      [
        { voterId: "x", targetId: "b" },
        { voterId: "a", targetId: "z" },
      ],
      voters,
      targets,
      { tieBreak: "NONE" },
    );
    expect(r.votesCast).toBe(0);
    expect(r.accusedId).toBeNull();
  });

  it("detects a tie and eliminates nobody under the NONE rule", () => {
    const r = tallyVotes(
      [
        { voterId: "a", targetId: "b" },
        { voterId: "c", targetId: "d" },
      ],
      voters,
      targets,
      { tieBreak: "NONE" },
    );
    expect(r.tie).toBe(true);
    expect(r.accusedId).toBeNull();
    expect(r.tiedCandidates.sort()).toEqual(["b", "d"]);
  });

  it("breaks a tie by BLADE_LORD ballots when configured", () => {
    const ballots = [
      { voterId: "a", targetId: "b" },
      { voterId: "c", targetId: "d" },
    ];
    const picked = bladeLordDecidesTieBreak(
      [...ballots, { voterId: "m1", targetId: "d" }],
      set("m1"),
      ["b", "d"],
    );
    expect(picked).toBe("d");
  });

  it("returns null when BLADE_LORD ballots are also tied", () => {
    const picked = bladeLordDecidesTieBreak(
      [
        { voterId: "m1", targetId: "b" },
        { voterId: "m2", targetId: "d" },
      ],
      set("m1", "m2"),
      ["b", "d"],
    );
    expect(picked).toBeNull();
  });
});
