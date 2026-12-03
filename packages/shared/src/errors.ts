/**
 * Error codes returned to clients with a Persian, actionable message (spec §17).
 * The server never leaks secret data in errors.
 */

export const ERR = {
  INTERNAL: "INTERNAL",
  INVALID_INPUT: "INVALID_INPUT",
  NOT_AUTHENTICATED: "NOT_AUTHENTICATED",
  NOT_IN_ROOM: "NOT_IN_ROOM",
  ALREADY_IN_ROOM: "ALREADY_IN_ROOM",
  ROOM_NOT_FOUND: "ROOM_NOT_FOUND",
  ROOM_FULL: "ROOM_FULL",
  ROOM_PRIVATE: "ROOM_PRIVATE",
  WRONG_CODE: "WRONG_CODE",
  NOT_HOST: "NOT_HOST",
  NOT_ENOUGH_PLAYERS: "NOT_ENOUGH_PLAYERS",
  INVALID_ROLES_CONFIG: "INVALID_ROLES_CONFIG",
  GAME_NOT_STARTED: "GAME_NOT_STARTED",
  WRONG_PHASE: "WRONG_PHASE",
  DUPLICATE_ACTION: "DUPLICATE_ACTION",
  NOT_ELIGIBLE: "NOT_ELIGIBLE",
  HOST_LEFT: "HOST_LEFT",
  SERVER_UNAVAILABLE: "SERVER_UNAVAILABLE",
  GAME_CANCELLED: "GAME_CANCELLED",
  VOTE_TIE: "VOTE_TIE",
  NO_SUSPECT: "NO_SUSPECT",
} as const;

export type ErrorCode = (typeof ERR)[keyof typeof ERR];

export const ERROR_MESSAGE_FA: Record<ErrorCode, string> = {
  INTERNAL: "خطای داخلی سرور. لطفاً دوباره تلاش کنید.",
  INVALID_INPUT: "ورودی نامعتبر است. لطفاً فیلدها را بررسی کنید.",
  NOT_AUTHENTICATED: "نشست شما نامعتبر است. لطفاً دوباره وارد شوید.",
  NOT_IN_ROOM: "شما در هیچ اتاقی نیستید.",
  ALREADY_IN_ROOM: "شما از قبل در یک اتاق حضور دارید.",
  ROOM_NOT_FOUND: "اتاق پیدا نشد.",
  ROOM_FULL: "اتاق پر است. ظرفیت تکمیل شده است.",
  ROOM_PRIVATE: "این اتاق خصوصی است و فقط با کد معتبر قابل ورود است.",
  WRONG_CODE: "کد اتاق نامعتبر است.",
  NOT_HOST: "این کار فقط برای میزبان امکان‌پذیر است.",
  NOT_ENOUGH_PLAYERS: "برای شروع بازی حداقل ۴ بازیکن لازم است.",
  INVALID_ROLES_CONFIG: "ترکیب نقش‌ها برای تعداد بازیکنان فعلی معتبر نیست.",
  GAME_NOT_STARTED: "بازی هنوز آغاز نشده است.",
  WRONG_PHASE: "این اقدام در مرحلهٔ فعلی مجاز نیست.",
  DUPLICATE_ACTION: "این اقدام پیش‌تر ثبت شده است.",
  NOT_ELIGIBLE: "شما مجاز به انجام این کار نیستید.",
  HOST_LEFT: "میزبان از اتاق خارج شده است.",
  SERVER_UNAVAILABLE: "سرور موقتاً در دسترس نیست. در حال تلاش مجدد برای اتصال…",
  GAME_CANCELLED: "این بازی لغو شده است.",
  VOTE_TIE: "رأی‌گیری مساوی شد؛ قانون حل تساوی در حال اجرا است.",
  NO_SUSPECT: "هیچ مظنونی انتخاب نشده است.",
};
