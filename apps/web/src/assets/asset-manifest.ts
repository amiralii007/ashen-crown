/** Asset registry for THE ASHEN CROWN — see docs/ART_DIRECTION_BIBLE.md */

export const ASSETS = {
  emblem: {
    path: "/brand/emblem.svg",
    purpose: "Primary emblem / favicon",
    format: "svg",
  },
  palaceEntrance: {
    path: "/environments/palace-entrance.jpg",
    purpose: "Main menu / landing background",
    format: "jpg",
  },
  assemblyHall: {
    path: "/environments/assembly-hall.jpg",
    purpose: "Gameplay / lobby atmosphere",
    format: "jpg",
  },
  portraits: {
    HOSHYAR: "/characters/hoshyar.jpg",
    SIAHDEL: "/characters/siahdel.jpg",
    OATHBREAKER: "/characters/oathbreaker.jpg",
    BLADE_LORD: "/characters/bladelord.jpg",
  },
} as const;
