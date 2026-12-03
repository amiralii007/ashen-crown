import type { Difficulty } from "@ashen-crown/shared";

/**
 * Word content lives in an independent data module (spec §14), never hardcoded
 * in UI components. Extend by adding WordCard entries or, in production, a DB
 * table (see prisma/schema.prisma WordCard model).
 */

export interface WordCard {
  id: string;
  category: string;
  word: string;
  difficulty: Difficulty;
  locale: "fa";
  enabled: boolean;
}

// Original, common Persian-category words. No offensive / ambiguous entries.
const RAW: Array<[string, Difficulty, string[]]> = [
  ["حيوانات", "EASY", ["شیر", "گربه", "اسب", "گوسفند", "مار", "کبوتر", "روباه", "خرس"]],
  ["خوراکی‌ها", "EASY", ["نان", "پنیر", "سیب", "انگور", "برنج", "عدس", "هندوانه", "عسل"]],
  ["وسایل خانه", "EASY", ["میز", "چراغ", "قابلمه", "بالش", "قفل", "آینه", "میز", "کمد"]],
  ["شغل‌ها", "EASY", ["معلم", "آشپز", "راننده", "پزشک", "نجار", "کهربان", "نقاش", "نانوا"]],
  ["مکان‌ها", "EASY", ["مدرسه", "بازار", "کتابخانه", "بیمارستان", "پارک", "مسجد", "موزه", " فرودگاه"]],
  ["طبیعت", "EASY", ["دریا", "کوه", "جنگل", "رود", "آبشار", "غارش", "کویر", "جزیره"]],
  ["فناوری", "MEDIUM", ["رایانه", "گوشی", "اینترنت", "ربات", "صفحه‌نمایش", "مودم", "قفل هوشمند", "اپلیکیشن"]],
  ["ورزش", "MEDIUM", ["فوتبال", "کشتی", "والیبال", "شنا", "کوهنوردی", "تکواندو", "دوچرخه", "اسکی"]],
  ["فرهنگ عمومی", "MEDIUM", ["نوروز", "یاما", "مسابقه", "تعزیه", "شاهنامه", "بازی", "نقالی", "قالی"]],
  ["شخصیت‌های داستانی", "HARD", ["رستم", "هوشنگ", "ضحاک", "سیمرغ", "کاوله", "ارژنگ", "منیژه", "آرش"]],
];

let seq = 0;
function card(category: string, difficulty: Difficulty, word: string): WordCard {
  seq += 1;
  return {
    id: `w_${String(seq).padStart(4, "0")}`,
    category,
    word: word.trim(),
    difficulty,
    locale: "fa",
    enabled: true,
  };
}

export const WORD_CARDS: WordCard[] = RAW.flatMap(([category, difficulty, words]) =>
  words.map((w) => card(category, difficulty, w)),
);

export const CATEGORIES: string[] = Array.from(new Set(WORD_CARDS.map((c) => c.category)));

/** Pick a random enabled word in a category, avoiding recently used ids. */
export function pickWord(
  category: string,
  difficulty: Difficulty | null,
  usedIds: ReadonlySet<string>,
  rng: () => number = Math.random,
): WordCard | null {
  const pool = WORD_CARDS.filter(
    (c) =>
      c.enabled &&
      c.category === category &&
      !usedIds.has(c.id) &&
      (difficulty == null || c.difficulty === difficulty),
  );
  const fallback = WORD_CARDS.filter((c) => c.enabled && c.category === category);
  const list = pool.length > 0 ? pool : fallback;
  if (list.length === 0) return null;
  return list[Math.floor(rng() * list.length)] ?? null;
}
