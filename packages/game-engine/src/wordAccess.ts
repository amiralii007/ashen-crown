import type { Role } from "@ashen-crown/shared";
import { ROLE_META } from "@ashen-crown/shared";

/**
 * Word / role disclosure authorization.
 * Centralizes the single question: "may this recipient see secret X?".
 */

export function canSeeWord(role: Role): boolean {
  return ROLE_META[role].seesWord;
}

/** Only SIAHDEL chooses the category/word at WORD_SELECTION. */
export function canSelectWord(role: Role): boolean {
  return role === "SIAHDEL";
}

/** Only SIAHDEL confirms a guess result (engine helper; server may auto-match). */
export function canConfirmGuess(role: Role): boolean {
  return role === "SIAHDEL";
}

/**
 * Whether a secret word may be included in a payload for a given recipient role.
 * Any non-claimer (OATHBREAKER/BLADE_LORD) and any public broadcast must pass false.
 */
export function mayReceiveWord(recipientRole: Role | undefined): boolean {
  if (!recipientRole) return false;
  return canSeeWord(recipientRole);
}
