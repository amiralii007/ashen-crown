/** Design tokens for THE ASHEN CROWN — mirrors docs/ART_DIRECTION_BIBLE.md */

export const colors = {
  obsidian: "#171514",
  imperialGold: "#C5A15B",
  ashGray: "#77736D",
  bloodCrimson: "#782B32",
  ancientStone: "#B4A58D",
  deepBronze: "#66503A",
  parchment: "#D7C8A9",
  ivory: "#EFE7D8",
  surface: "#1E1B19",
  surface2: "#2A2521",
} as const;

export const semantic = {
  primary: colors.imperialGold,
  primaryHover: "#D4B46E",
  secondary: colors.deepBronze,
  selected: colors.bloodCrimson,
  disabled: "#4A4540",
  warning: "#A67C3A",
  error: colors.bloodCrimson,
  success: "#6B8F71",
  highlight: colors.parchment,
  focus: colors.imperialGold,
  text: colors.ivory,
  textMuted: colors.ashGray,
  background: colors.obsidian,
} as const;

export const roleColors: Record<string, string> = {
  SIAHDEL: colors.imperialGold,
  HOSHYAR: colors.parchment,
  OATHBREAKER: colors.bloodCrimson,
  BLADE_LORD: colors.deepBronze,
};
