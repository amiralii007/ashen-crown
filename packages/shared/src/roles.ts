/**
 * Core role definitions for THE ASHEN CROWN.
 * Roles are assigned only by the server; the client never chooses them.
 *
 * Phase 1 is cooperative: everyone tries to find the classified plan (هشیار helps subtly).
 * Phase 2: سیه‌دل + پیمان‌شکنان + تیغ‌سالار hunt هشیار alone. سیه‌دل and هشیار are NOT teammates.
 *
 * Display names come from identity.ts — do not hardcode labels here.
 */

import { ROLE_IDS, ROLE_NAMES, type RoleId } from "./identity";

export const ROLES = ROLE_IDS;
export type Role = RoleId;

export interface RoleMeta {
  role: Role;
  /** Persian display name */
  nameFa: string;
  /** Short description of the role's duty */
  dutyFa: string;
  /** Short behavioural hint */
  hintFa: string;
  /** Whether this role sees the secret word / plan */
  seesWord: boolean;
  /**
   * Whether this role is on the oathbreaker side in phase 2 (hunt هشیار).
   * هشیار is alone; سیه‌دل joins پیمان‌شکن / تیغ‌سالار against him.
   */
  oathbreakerSide: boolean;
}

export const ROLE_META: Record<Role, RoleMeta> = {
  SIAHDEL: {
    role: "SIAHDEL",
    nameFa: ROLE_NAMES.SIAHDEL.nameFa,
    dutyFa: ROLE_NAMES.SIAHDEL.dutyFa,
    hintFa: ROLE_NAMES.SIAHDEL.hintFa,
    seesWord: true,
    oathbreakerSide: true,
  },
  HOSHYAR: {
    role: "HOSHYAR",
    nameFa: ROLE_NAMES.HOSHYAR.nameFa,
    dutyFa: ROLE_NAMES.HOSHYAR.dutyFa,
    hintFa: ROLE_NAMES.HOSHYAR.hintFa,
    seesWord: true,
    oathbreakerSide: false,
  },
  OATHBREAKER: {
    role: "OATHBREAKER",
    nameFa: ROLE_NAMES.OATHBREAKER.nameFa,
    dutyFa: ROLE_NAMES.OATHBREAKER.dutyFa,
    hintFa: ROLE_NAMES.OATHBREAKER.hintFa,
    seesWord: false,
    oathbreakerSide: true,
  },
  BLADE_LORD: {
    role: "BLADE_LORD",
    nameFa: ROLE_NAMES.BLADE_LORD.nameFa,
    dutyFa: ROLE_NAMES.BLADE_LORD.dutyFa,
    hintFa: ROLE_NAMES.BLADE_LORD.hintFa,
    seesWord: false,
    oathbreakerSide: true,
  },
};

/**
 * Reference composition for 8 players:
 * 1 SIAHDEL, 1 HOSHYAR, 4 OATHBREAKER, 2 BLADE_LORD.
 */
export const REFERENCE_ROLE_COMPOSITION_8: Record<Role, number> = {
  SIAHDEL: 1,
  HOSHYAR: 1,
  OATHBREAKER: 4,
  BLADE_LORD: 2,
};

export { roleNameFa } from "./identity";
