import { ROLE_META, type Role } from "@ashen-crown/shared";
import { ASSETS } from "../assets/asset-manifest";
import { roleColors } from "../theme/ashen-crown-tokens";

export function characterDef(role: Role) {
  return {
    role,
    nameFa: ROLE_META[role].nameFa,
    dutyFa: ROLE_META[role].dutyFa,
    hintFa: ROLE_META[role].hintFa,
    color: roleColors[role],
    portrait: ASSETS.portraits[role],
  };
}

export const CHARACTERS = (["SIAHDEL", "HOSHYAR", "OATHBREAKER", "BLADE_LORD"] as Role[]).map(
  characterDef,
);
