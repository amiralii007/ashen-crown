/**
 * Socket.IO event-name contract (spec §12).
 * Names are the agreed convention; payloads are validated with zod schemas
 * in ./schemas.ts and every command is authorized server-side.
 */

/** client -> server */
export const C2S = {
  SESSION_RESUME: "session:resume",
  ROOM_CREATE: "room:create",
  ROOM_JOIN: "room:join",
  ROOM_LEAVE: "room:leave",
  ROOM_READY: "room:ready",
  ROOM_UPDATE_SETTINGS: "room:update",
  GAME_START: "game:start",
  WORD_SELECT: "word:select",
  /** سیه‌دل acknowledges the chosen word so هشیار may receive it. */
  WORD_CONFIRM: "word:confirm",
  QUESTION_SUBMIT: "question:submit",
  GUESS_SUBMIT: "guess:submit",
  CHAT_SEND: "chat:send",
  ACCUSATION_SUBMIT: "accusation:submit",
  VOTE_SUBMIT: "vote:submit",
  /**
   * Blade Lord seal-break. Wire string kept for protocol compatibility with deployed clients.
   * Do not change the string without a coordinated client/server migration.
   */
  SEAL_BREAK: "mardad:reveal",
} as const;

/** server -> client */
export const S2C = {
  SESSION: "session",
  ROOM_UPDATE: "room:update",
  ROLE_PRIVATE: "role:private",
  PHASE_UPDATE: "phase:update",
  WORD_SELECTED: "word:selected",
  QUESTION: "question:new",
  CHAT: "chat:new",
  VOTE_CAST: "vote:cast",
  GAME_RESULT: "game:result",
  ERROR: "app:error",
  PLAYER_DISCONNECTED: "player:disconnected",
  PLAYER_RECONNECTED: "player:reconnected",
  NOTICE: "room:notice",
} as const;

export type C2SName = (typeof C2S)[keyof typeof C2S];
export type S2CName = (typeof S2C)[keyof typeof S2C];
