/**
 * Future advertising foundation.
 * Ads stay OFF until you flip ADS_ENABLED (or set VITE_ADS_ENABLED=true).
 * Wire a real network later inside AdSlot without changing call sites.
 */

export type AdPlacement =
  | "landing-footer"
  | "menu-footer"
  | "lobby-banner"
  | "game-break"
  | "result-banner";

export interface AdConfig {
  /** Master switch — keep false until a real ad provider is connected. */
  enabled: boolean;
  /** Reserved height (px) so layout does not jump when ads go live. */
  reservedHeight: Record<AdPlacement, number>;
  /** Soft labels for debugging / design review. */
  labelsFa: Record<AdPlacement, string>;
}

const fromEnv = (import.meta.env.VITE_ADS_ENABLED as string | undefined) === "true";

export const adConfig: AdConfig = {
  enabled: fromEnv,
  reservedHeight: {
    "landing-footer": 72,
    "menu-footer": 64,
    "lobby-banner": 56,
    "game-break": 80,
    "result-banner": 72,
  },
  labelsFa: {
    "landing-footer": "جای تبلیغ — پایین صفحهٔ اصلی",
    "menu-footer": "جای تبلیغ — منوی اصلی",
    "lobby-banner": "جای تبلیغ — لابی",
    "game-break": "جای تبلیغ — بین مراحل",
    "result-banner": "جای تبلیغ — نتیجه",
  },
};
