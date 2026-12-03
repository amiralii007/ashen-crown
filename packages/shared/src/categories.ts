/**
 * Canonical, selectable topic categories shared by client (create-room form)
 * and server (word content). Kept in @ashen-crown/shared so the UI never hardcodes them.
 */
export const WORD_CATEGORIES = [
  "حيوانات",
  "خوراکی‌ها",
  "وسایل خانه",
  "شغل‌ها",
  "مکان‌ها",
  "طبیعت",
  "فناوری",
  "ورزش",
  "فرهنگ عمومی",
  "شخصیت‌های داستانی",
] as const;

export type WordCategory = (typeof WORD_CATEGORIES)[number];
