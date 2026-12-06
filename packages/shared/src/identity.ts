/**
 * THE ASHEN CROWN — single source of truth for all display names.
 * Change a label here to update it across the entire product.
 */

export const PRODUCT = {
  nameFa: "تاج خاکستر",
  nameEn: "THE ASHEN CROWN",
  titleCombined: "تاج خاکستر | THE ASHEN CROWN",
  taglineFa: "امپراتوری بر وفاداری بنا شد. مجمع بر خیانت. یک راز همه را نابود می‌کند.",
  descriptionFa:
    "تاج خاکستر — مجمع مخفی خیانت‌کاران. یک نفوذی وفادار. یک نقشه که می‌تواند امپراتوری را نابود کند.",
  covenantFa: "مجمع خاکستر",
  covenantEn: "The Ashen Covenant",
  guestSubtitleFa: "مهمان مجمع",
  defaultRoomNameFa: "تالار مجمع",
  storagePrefix: "ashen",
  storageIdentityKey: "ashen:identity",
  storageRoomCodeKey: "ashen:roomCode",
  copyrightFa: "© تاج خاکستر — مجمع مخفی امپراتوری",
  siteUrl: "https://ashgames.ir",
  privacyUrl: "https://ashgames.ir/privacy",
  contentReserveUrl: "https://ashgames.ir/content-reserve",
  contactEmail: "support@ashgames.ir",
} as const;

/** Technical role IDs — behavior lives in roles.ts; labels live here. */
export const ROLE_IDS = ["SIAHDEL", "HOSHYAR", "OATHBREAKER", "BLADE_LORD"] as const;
export type RoleId = (typeof ROLE_IDS)[number];

export const ROLE_NAMES: Record<
  RoleId,
  { nameFa: string; nameEn: string; dutyFa: string; hintFa: string }
> = {
  SIAHDEL: {
    nameFa: "سیه‌دل",
    nameEn: "Siahdel",
    dutyFa:
      "نقشه و موضوع را می‌دانی و فقط با بله/خیر/شاید جواب می‌دهی. در نیمهٔ دوم همراه پیمان‌شکنان، هشیار را پیدا کن.",
    hintFa:
      "اگر نقشه پیدا نشود همه می‌بازند. راهنمایی نکن؛ فقط پاسخ بده. بعد از کشف نقشه، هشیار دشمن توست.",
  },
  HOSHYAR: {
    nameFa: "هشیار",
    nameEn: "Hoshyar",
    dutyFa:
      "نقشه را می‌دانی ولی هم‌تیم سیه‌دل نیستی. در نیمهٔ اول نامحسوس کمک کن نقشه پیدا شود؛ در نیمهٔ دوم هویتت را پنهان نگه دار.",
    hintFa:
      "اگر نقشه پیدا نشود کسی برنده نیست. اگر لو نروی، به‌تنهایی برنده‌ای؛ سیه‌دل و پیمان‌شکنان در پی تو هستند.",
  },
  OATHBREAKER: {
    nameFa: "پیمان‌شکن",
    nameEn: "Oathbreaker",
    dutyFa:
      "نقشه را نمی‌دانی. سؤال بپرس و نقشه را کشف کن. در نیمهٔ دوم، همراه سیه‌دل، هشیار را پیدا کن.",
    hintFa: "هدف فقط یافتن نقشه نیست؛ شناسایی هشیار هم لازم است تا پیمان‌شکنان ببرند.",
  },
  BLADE_LORD: {
    nameFa: "تیغ‌سالار",
    nameEn: "Blade Lord",
    dutyFa:
      "نقشه را نمی‌دانی. در نیمهٔ دوم می‌توانی قبل از رأی‌گیری مُهر را بشکنی و یک‌بار هشیار را حدس بزنی؛ حدس تو جایگزین رأی جمع می‌شود.",
    hintFa:
      "اگر درست بگویی پیمان‌شکنان می‌برند؛ اگر اشتباه بگویی هشیار برنده است. مطمئن نبودی مُهر را نشکن.",
  },
};

export const WINNER_IDS = ["HOSHYAR", "OATHBREAKER", "NONE"] as const;
export type WinnerId = (typeof WINNER_IDS)[number];

export const WINNER_LABELS: Record<
  WinnerId,
  { titleFa: string; titleEn: string; shortFa: string }
> = {
  HOSHYAR: {
    titleFa: "تاج برقرار خواهد ماند",
    titleEn: "THE CROWN ENDURES",
    shortFa: "هشیار برنده شد",
  },
  OATHBREAKER: {
    titleFa: "تاج خاکستر خواهد شد",
    titleEn: "THE CROWN TURNS TO ASH",
    shortFa: "پیمان‌شکنان برنده شدند",
  },
  NONE: {
    titleFa: "نقشه کشف نشد",
    titleEn: "THE PLAN REMAINS HIDDEN",
    shortFa: "هیچ‌کس برنده نشد",
  },
};

export const PHASE_LABELS = {
  WAITING_ROOM: "تالار مجمع",
  ROLE_REVEAL: "تعیین هویت",
  WORD_SELECTION: "انتخاب نقشه محرمانه",
  QUESTION_PHASE: "نشست محرمانه",
  WORD_RESOLVED: "پردهٔ نقشه",
  ACCUSATION_PHASE: "اتهام خیانت",
  VOTING: "حکم مجمع",
  RESULT: "سرنوشت امپراتوری",
  NEXT_ROUND: "تشکیل مجدد مجمع",
  CANCELLED: "لغو شده",
  ABORTED: "متوقف شده",
} as const;

export const UI_TERMS = {
  startGame: "فراخوان مجمع",
  playerSetup: "ثبت اعضا",
  roleAssignment: "تعیین هویت",
  lobby: "تالار مجمع",
  gameplay: "نشست محرمانه",
  secretInfo: "نقشه محرمانه",
  question: "پرسش در مجمع",
  voting: "حکم مجمع",
  accusation: "اتهام خیانت",
  reveal: "پرده‌برداری",
  results: "سرنوشت امپراتوری",
  restart: "تشکیل مجدد مجمع",
  createRoom: "گشایش مجمع",
  joinRoom: "پیوستن با مُهر",
  offline: "مجمع آفلاین",
  online: "مجمع آنلاین",
  rules: "دستورالعمل امپراتوری",
  settings: "تنظیمات",
  profile: "پروندهٔ عضو",
  login: "ورود به کاخ",
  menu: "آستانهٔ امپراتوری",
  about: "دربارهٔ تاج خاکستر",
  privacy: "حریم خصوصی",
  contentReserve: "حق‌التحفظ محتوا",
  word: "نقشه",
  category: "موضوع",
  ready: "آماده‌ام",
  leave: "ترک مجمع",
  invite: "دعوت‌نامه",
  nextRound: "دور بعد",
  guess: "حدس نقشه",
  submitQuestion: "ثبت پرسش",
  castVote: "ثبت حکم",
  accuse: "ثبت اتهام",
  breakSeal: "شکستن مُهر",
  playOnline: "ورود به مجمع آنلاین",
  playOffline: "مجمع آفلاین (دست‌به‌دست)",
  back: "بازگشت",
} as const;

export const RESULT_MESSAGES = {
  noneTimeout: "زمان نشست به پایان رسید و نقشه کشف نشد. برنده‌ای نیست.",
  oathbreakerFoundHoshyar: (name: string) =>
    `هشیار (${name}) شناسایی شد. تاج خاکستر خواهد شد.`,
  hoshyarEscaped: "هشیار لو نرفت. تاج برقرار خواهد ماند.",
  bladeCorrect: (name: string) =>
    `تیغ‌سالار مُهر را شکست و هشیار (${name}) را درست نام برد. تاج خاکستر خواهد شد.`,
  bladeWrong: "تیغ‌سالار اشتباه کرد. تاج برقرار خواهد ماند.",
  voteTieHoshyar: "رأی‌ها مساوی شد؛ هشیار برنده است. تاج برقرار خواهد ماند.",
} as const;

export function roleNameFa(role: RoleId): string {
  return ROLE_NAMES[role].nameFa;
}

export function winnerTitleFa(side: WinnerId): string {
  return WINNER_LABELS[side].titleFa;
}
