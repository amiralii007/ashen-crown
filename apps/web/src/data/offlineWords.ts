import type { Difficulty } from "@ashen-crown/shared";

/**
 * Offline word bank — an independent data file (spec §14: content never lives
 * inside UI components). Mirrors the server content categories so the local
 * hot-seat mode can run with no network.
 */

export interface OfflineWord {
  category: string;
  word: string;
  difficulty: Difficulty;
}

const RAW: Array<[string, Difficulty, string[]]> = [
  ["حيوانات", "EASY", ["شیر", "گربه", "اسب", "گوسفند", "مار", "کبوتر", "روباه", "خرس", "خرگوش", "شترمرغ"]],
  ["خوراکی‌ها", "EASY", ["نان", "پنیر", "سیب", "انگور", "برنج", "عدس", "هندوانه", "عسل", "پیتزا", "بستنی"]],
  ["وسایل خانه", "EASY", ["میز", "چراغ", "قابلمه", "بالش", "قفل", "آینه", "کمد", "یخچال", "مبلمان", "فرش"]],
  ["شغل‌ها", "EASY", ["معلم", "آشپز", "راننده", "پزشک", "نجار", "کهربان", "نقاش", "نانوا", "وکیل", "خبرنگار"]],
  ["مکان‌ها", "EASY", ["مدرسه", "بازار", "کتابخانه", "بیمارستان", "پارک", "مسجد", "موزه", "فرودگاه", "سینما", "موزه"]],
  ["طبیعت", "EASY", ["دریا", "کوه", "جنگل", "رود", "آبشار", "غار", "کویر", "جزیره", "آتشفشان", "دریاچه"]],
  ["فناوری", "MEDIUM", ["رایانه", "گوشی", "اینترنت", "ربات", "صفحه‌نمایش", "مودم", "هدفون", "اپلیکیشن", "پردازنده", "ماهواره"]],
  ["ورزش", "MEDIUM", ["فوتبال", "کشتی", "والیبال", "شنا", "کوهنوردی", "تکواندو", "دوچرخه", "اسکی", "بسکتبال", "تنیس"]],
  ["فرهنگ عمومی", "MEDIUM", ["نوروز", "یالش", "مسابقه", "تعزیه", "شاهنامه", "بازی", "نقالی", "قالی", "موسیقی", "سینما"]],
  ["شخصیت‌های داستانی", "HARD", ["رستم", "هوشنگ", "ضحاک", "سیمرغ", "کاوه", "ارژنگ", "منیژه", "آرش", "زال", "رودابه"]],
];

export const OFFLINE_WORDS: OfflineWord[] = RAW.flatMap(([category, difficulty, words]) =>
  words.map((word) => ({ category, word, difficulty })),
);

export const OFFLINE_CATEGORIES: string[] = Array.from(new Set(OFFLINE_WORDS.map((w) => w.category)));

/** Random word in a category, avoiding recently used words. */
export function pickOfflineWord(
  category: string,
  difficulty: Difficulty | null,
  usedWords: ReadonlySet<string>,
  rng: () => number = Math.random,
): OfflineWord | null {
  const fresh = OFFLINE_WORDS.filter(
    (w) =>
      w.category === category &&
      !usedWords.has(w.word) &&
      (difficulty == null || w.difficulty === difficulty),
  );
  const pool = fresh.length ? fresh : OFFLINE_WORDS.filter((w) => w.category === category);
  if (!pool.length) return null;
  return pool[Math.floor(rng() * pool.length)] ?? null;
}
