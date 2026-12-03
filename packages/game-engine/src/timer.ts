/**
 * Server-clock timer helpers (spec §8).
 * The server stores an absolute phaseEndsAt in its own epoch ms. Clients derive
 * remaining time from serverNow + phaseEndsAt, so refreshing or changing the
 * device clock cannot extend a phase.
 */

export function remainingMs(serverNow: number, phaseEndsAt: number | null): number {
  if (phaseEndsAt == null) return 0;
  return Math.max(0, phaseEndsAt - serverNow);
}

export function isExpired(serverNow: number, phaseEndsAt: number | null): boolean {
  if (phaseEndsAt == null) return false;
  return serverNow >= phaseEndsAt;
}

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

/** Convert ASCII digits in a string to Persian digits for display. */
export function toPersianDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)] as string);
}

/** Format milliseconds as mm:ss (Persian digits). */
export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return toPersianDigits(`${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`);
}
