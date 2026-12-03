/**
 * Allowed avatar ids and accent colours for guest profiles.
 * The server validates that submitted avatarId/accent come from these sets.
 */

export const AVATAR_IDS = [
  "simorgh",
  "siahdel",
  "hoshyar",
  "oathbreaker",
  "bladelord",
  "cypress",
  "lion",
  "eagle",
  "fox",
  "owl",
  "wolf",
  "ram",
] as const;
export type AvatarId = (typeof AVATAR_IDS)[number];

/** Short symbols for each avatar id (UI may replace with art). */
export const AVATAR_GLYPH: Record<AvatarId, string> = {
  simorgh: "🦚",
  siahdel: "🖤",
  hoshyar: "👁",
  oathbreaker: "📜",
  bladelord: "⚔",
  cypress: "🌴",
  lion: "🦁",
  eagle: "🦅",
  fox: "🦊",
  owl: "🦉",
  wolf: "🐺",
  ram: "🐏",
};

/** Short Persian labels shown under avatar pickers. */
export const AVATAR_LABEL_FA: Record<AvatarId, string> = {
  simorgh: "سیمرغ",
  siahdel: "سیه‌دل",
  hoshyar: "هشیار",
  oathbreaker: "پیمان‌شکن",
  bladelord: "تیغ‌سالار",
  cypress: "سرو",
  lion: "شیر",
  eagle: "عقاب",
  fox: "روباه",
  owl: "جغد",
  wolf: "گرگ",
  ram: "قوچ",
};

export const ACCENT_COLORS = [
  "#C5A15B", // imperial gold
  "#782B32", // blood crimson
  "#66503A", // deep bronze
  "#B4A58D", // ancient stone
  "#77736D", // ash gray
  "#8A6A4A", // warm bronze
] as const;

export const ACCENT_LABEL_FA: Record<(typeof ACCENT_COLORS)[number], string> = {
  "#C5A15B": "طلایی امپراتوری",
  "#782B32": "سرخ خونین",
  "#66503A": "برنز ژرف",
  "#B4A58D": "سنگ کهن",
  "#77736D": "خاکستری خاکستر",
  "#8A6A4A": "برنز گرم",
};

export const DEFAULT_AVATAR: AvatarId = "simorgh";
export const DEFAULT_ACCENT = ACCENT_COLORS[0];

/** Map older accent hex values onto the current set. */
const LEGACY_ACCENT_MAP: Record<string, string> = {
  "#8B5CF6": "#77736D",
  "#43E0D0": "#B4A58D",
  "#D8B36A": "#C5A15B",
  "#C9A227": "#C5A15B",
  "#E65365": "#782B32",
  "#E07A5F": "#782B32",
  "#6EA8FE": "#B4A58D",
  "#7ED957": "#66503A",
  "#2EC4B6": "#B4A58D",
  "#9B6B9E": "#77736D",
  "#6BAA75": "#66503A",
  "#7C9CBF": "#B4A58D",
};

const LEGACY_AVATAR_MAP: Record<string, AvatarId> = {
  div: "siahdel",
  zirak: "hoshyar",
  dad: "oathbreaker",
  mardad: "bladelord",
};

/** Ensure accent is one of the currently allowed colours. */
export function normalizeAccent(accent: string | null | undefined): string {
  if (!accent) return DEFAULT_ACCENT;
  if ((ACCENT_COLORS as readonly string[]).includes(accent)) return accent;
  return LEGACY_ACCENT_MAP[accent] ?? DEFAULT_ACCENT;
}

export function normalizeAvatarId(id: string | null | undefined): AvatarId {
  if (id && (AVATAR_IDS as readonly string[]).includes(id)) return id as AvatarId;
  if (id && LEGACY_AVATAR_MAP[id]) return LEGACY_AVATAR_MAP[id]!;
  return DEFAULT_AVATAR;
}
