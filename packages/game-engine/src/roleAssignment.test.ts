import { describe, it, expect } from "vitest";
import type { Role } from "@ashen-crown/shared";
import { REFERENCE_ROLE_COMPOSITION_8 } from "@ashen-crown/shared";
import {
  assignRoles,
  tallyRoles,
  validateComposition,
  compositionForPlayerCount,
  isOfficialComposition,
  makeSeededRng,
  ROLE_COMPOSITIONS,
} from "./roleAssignment";

const ids = (n: number) => Array.from({ length: n }, (_, i) => `p${i}`);

describe("role assignment", () => {
  it("8-player reference composition is 1 SIAHDEL / 1 HOSHYAR / 4 OATHBREAKER / 2 BLADE_LORD", () => {
    expect(REFERENCE_ROLE_COMPOSITION_8).toEqual({
      SIAHDEL: 1,
      HOSHYAR: 1,
      OATHBREAKER: 4,
      BLADE_LORD: 2,
    });
    const res = assignRoles(ids(8), REFERENCE_ROLE_COMPOSITION_8, makeSeededRng(42));
    expect(tallyRoles(res)).toEqual(REFERENCE_ROLE_COMPOSITION_8);
  });

  it("assigns exactly the composition for every supported count", () => {
    for (const count of Object.keys(ROLE_COMPOSITIONS).map(Number)) {
      const comp = compositionForPlayerCount(count) as Record<Role, number>;
      const res = assignRoles(ids(count), comp, makeSeededRng(count));
      expect(tallyRoles(res)).toEqual(comp);
      expect(Object.keys(res)).toHaveLength(count);
    }
  });

  it("only marks 8 players as the official composition", () => {
    expect(isOfficialComposition(8)).toBe(true);
    expect(isOfficialComposition(4)).toBe(false);
  });

  it("is deterministic with a seeded rng (replayable)", () => {
    const a = assignRoles(ids(8), REFERENCE_ROLE_COMPOSITION_8, makeSeededRng(7));
    const b = assignRoles(ids(8), REFERENCE_ROLE_COMPOSITION_8, makeSeededRng(7));
    expect(a).toEqual(b);
  });

  it("rejects invalid composition (wrong total / no SIAHDEL)", () => {
    expect(
      validateComposition(4, { SIAHDEL: 1, HOSHYAR: 1, OATHBREAKER: 3, BLADE_LORD: 0 }).ok,
    ).toBe(false);
    expect(
      validateComposition(4, { SIAHDEL: 0, HOSHYAR: 1, OATHBREAKER: 2, BLADE_LORD: 1 }).ok,
    ).toBe(false);
    expect(() =>
      assignRoles(
        ids(4),
        { SIAHDEL: 1, HOSHYAR: 1, OATHBREAKER: 3, BLADE_LORD: 0 },
        makeSeededRng(1),
      ),
    ).toThrow(/INVALID_COMPOSITION/);
  });

  it("does not reveal roles to clients: returns a map the caller can filter", () => {
    const res = assignRoles(ids(4), ROLE_COMPOSITIONS[4]!, makeSeededRng(3));
    for (const r of Object.values(res))
      expect(["SIAHDEL", "HOSHYAR", "OATHBREAKER", "BLADE_LORD"]).toContain(r);
  });
});
