import type { Role } from "@ashen-crown/shared";
import { REFERENCE_ROLE_COMPOSITION_8, roleNameFa } from "@ashen-crown/shared";

/**
 * Role composition table.
 * 8 players uses the official reference. Smaller counts are
 * documented COMPATIBILITY presets (not confirmed official rules).
 */
export const ROLE_COMPOSITIONS: Record<number, Record<Role, number>> = {
  4: { SIAHDEL: 1, HOSHYAR: 1, OATHBREAKER: 2, BLADE_LORD: 0 },
  5: { SIAHDEL: 1, HOSHYAR: 1, OATHBREAKER: 3, BLADE_LORD: 0 },
  6: { SIAHDEL: 1, HOSHYAR: 1, OATHBREAKER: 3, BLADE_LORD: 1 },
  7: { SIAHDEL: 1, HOSHYAR: 1, OATHBREAKER: 4, BLADE_LORD: 1 },
  8: REFERENCE_ROLE_COMPOSITION_8,
};

export const OFFICIAL_PLAYER_COUNT = 8;

export function isOfficialComposition(count: number): boolean {
  return count === OFFICIAL_PLAYER_COUNT;
}

export function compositionForPlayerCount(
  count: number,
  custom?: Record<Role, number>,
): Record<Role, number> | null {
  if (custom) return custom;
  return ROLE_COMPOSITIONS[count] ?? null;
}

export interface CompositionValidation {
  ok: boolean;
  errors: string[];
}

/** Validate that a composition sums to the player count and includes SIAHDEL+HOSHYAR. */
export function validateComposition(
  playerCount: number,
  composition: Record<Role, number>,
): CompositionValidation {
  const errors: string[] = [];
  const countOf = (role: Role) => composition[role] ?? 0;
  const total =
    countOf("SIAHDEL") + countOf("HOSHYAR") + countOf("OATHBREAKER") + countOf("BLADE_LORD");
  if (total !== playerCount) {
    errors.push(`مجموع نقش‌ها (${total}) با تعداد بازیکنان (${playerCount}) برابر نیست.`);
  }
  if (countOf("SIAHDEL") < 1) errors.push(`حداقل یک ${roleNameFa("SIAHDEL")} لازم است.`);
  if (countOf("HOSHYAR") < 1) errors.push(`حداقل یک ${roleNameFa("HOSHYAR")} لازم است.`);
  if (countOf("SIAHDEL") + countOf("HOSHYAR") >= playerCount)
    errors.push(
      `باید حداقل یک بازیکن ${roleNameFa("OATHBREAKER")} یا ${roleNameFa("BLADE_LORD")} باقی بماند.`,
    );
  for (const r of ["SIAHDEL", "HOSHYAR", "OATHBREAKER", "BLADE_LORD"] as Role[]) {
    const n = countOf(r);
    if (!Number.isInteger(n) || n < 0) errors.push(`تعداد نقش ${r} نامعتبر است.`);
  }
  return { ok: errors.length === 0, errors };
}

export type Rng = () => number;

/** Deterministic, dependency-free RNG (mulberry32) for tests/replay. */
export function makeSeededRng(seed: number): Rng {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const mathRandom: Rng = Math.random;

function shuffle<T>(arr: T[], rng: Rng): T[] {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

/**
 * Server-only role assignment. Builds the role pool from the composition,
 * shuffles it, and deals one role per player id. Never exposed to clients.
 */
export function assignRoles(
  playerIds: string[],
  composition: Record<Role, number>,
  rng: Rng = mathRandom,
): Record<string, Role> {
  const validation = validateComposition(playerIds.length, composition);
  if (!validation.ok) {
    throw new Error("INVALID_COMPOSITION: " + validation.errors.join(" "));
  }
  const pool: Role[] = [];
  (["SIAHDEL", "HOSHYAR", "OATHBREAKER", "BLADE_LORD"] as Role[]).forEach((r) => {
    const n = composition[r] ?? 0;
    for (let i = 0; i < n; i++) pool.push(r);
  });
  const ids = shuffle(playerIds, rng);
  const roles = shuffle(pool, rng);
  const result: Record<string, Role> = {};
  ids.forEach((id, idx) => {
    const role = roles[idx];
    if (role) result[id] = role;
  });
  return result;
}

/** Count how many of each role were assigned — used in tests & sanity checks. */
export function tallyRoles(assignment: Record<string, Role>): Record<Role, number> {
  const t: Record<Role, number> = {
    SIAHDEL: 0,
    HOSHYAR: 0,
    OATHBREAKER: 0,
    BLADE_LORD: 0,
  };
  for (const role of Object.values(assignment)) {
    t[role] = (t[role] ?? 0) + 1;
  }
  return t;
}
