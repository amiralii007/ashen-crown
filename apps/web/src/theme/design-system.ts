import { colors, semantic, roleColors } from "./ashen-crown-tokens";
import { fontFamily, typeScale } from "./typography";

export const designSystem = {
  colors,
  semantic,
  roleColors,
  fontFamily,
  typeScale,
  radius: {
    sm: "0.375rem",
    md: "0.75rem",
    lg: "1rem",
  },
  motion: {
    page: "0.45s ease-out",
    hover: "0.2s ease",
    reveal: "0.6s cubic-bezier(0.22, 1, 0.36, 1)",
  },
} as const;

export { colors, semantic, roleColors, fontFamily, typeScale };
