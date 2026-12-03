import type { Role } from "./roles";
import type { Phase } from "./phases";
import { PRODUCT } from "./identity";

export type Visibility = "PUBLIC" | "PRIVATE";
export type ConnectionStatus = "ONLINE" | "OFFLINE";
export type RoomStatus = "LOBBY" | "IN_GAME" | "FINISHED" | "CLOSED";
export type Difficulty = "EASY" | "MEDIUM" | "HARD";

/** Server-side canonical room configuration. */
export interface RoomSettings {
  name: string;
  maxPlayers: number; // 4..8
  visibility: Visibility;
  /** QUESTION_PHASE duration in seconds (server-authoritative timer). */
  questionDurationSec: number;
  /** VOTING phase duration in seconds. */
  votingDurationSec: number;
  /** ACCUSATION phase duration in seconds. */
  accusationDurationSec: number;
  allowVoting: boolean;
  allowScoring: boolean;
  allowSpectators: boolean;
  categories: string[];
  difficulty: Difficulty;
}

export const DEFAULT_SETTINGS: RoomSettings = {
  name: PRODUCT.defaultRoomNameFa,
  maxPlayers: 8,
  visibility: "PUBLIC",
  questionDurationSec: 300,
  votingDurationSec: 60,
  accusationDurationSec: 60,
  allowVoting: true,
  allowScoring: false,
  allowSpectators: false,
  categories: ["حيوانات", "خوراکی‌ها", "وسایل خانه", "شغل‌ها", "مکان‌ها"],
  difficulty: "EASY",
};

/** Player identity as broadcast to the whole room. NEVER contains a role or word. */
export interface PlayerPublic {
  playerId: string;
  displayName: string;
  avatarId: string;
  accent: string;
  seatIndex: number;
  isHost: boolean;
  ready: boolean;
  connection: ConnectionStatus;
}

/** Per-player secret view (only ever sent to that one player). */
export interface PrivateView {
  playerId: string;
  role: Role;
  seesWord: boolean;
  /** Only populated when seesWord is true. */
  word?: string;
  /** Category chosen by SIAHDEL; visible to knowers. */
  category?: string;
  /** Room code for convenience during reconnect. */
  roomCode: string;
}

/** Public, room-wide game snapshot broadcast to everyone. */
export interface GameSnapshot {
  gameId: string;
  roomCode: string;
  phase: Phase;
  roundNumber: number;
  players: PlayerPublic[];
  settings: RoomSettings;
  /** Topic name only (never the word). Null until WORD_SELECTION completes. */
  topic: string | null;
  /** Epoch ms when the current timed phase ends. Server clock is authoritative. */
  phaseEndsAt: number | null;
  /** Server epoch ms, so clients can compute remaining time without trusting local clocks. */
  serverNow: number;
  /** Number of votes recorded so far (never reveals who voted for whom). */
  votesCast: number;
  eligibleVoters: number;
}

/** A single chat message or question shown to authorized recipients. */
export interface ChatMessage {
  id: string;
  playerId: string;
  displayName: string;
  kind: "CHAT" | "QUESTION";
  text: string;
  createdAt: number;
}

/** Result payload sent to everyone at RESULT phase. */
export interface RoundResult {
  roundNumber: number;
  wordRevealed: boolean;
  word: string;
  category: string;
  /** playerId -> final role, revealed only at the very end. */
  roles: Record<string, Role>;
  /** playerId -> votes received (phase-2 outcome). */
  votes: Record<string, number>;
  /** playerId that was accused/out-voted, if any. */
  accusedPlayerId: string | null;
  /**
   * Round winner:
   * - NONE         — plan never found; nobody wins
   * - OATHBREAKER  — plan found and هشیار identified (سیه‌دل + پیمان‌شکنان + تیغ‌سالار)
   * - HOSHYAR      — plan found but هشیار escaped (هشیار alone)
   */
  winnerSide: WinnerSide;
  messageFa: string;
}

/** Who won the round under official alignment. */
export type WinnerSide = "HOSHYAR" | "OATHBREAKER" | "NONE";
