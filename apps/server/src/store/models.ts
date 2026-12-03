import type { Phase, Role, RoomSettings, ConnectionStatus, RoomStatus } from "@ashen-crown/shared";
import type { Ballot } from "@ashen-crown/game-engine";

/** Internal (server-only) models. These hold secrets and are NEVER broadcast. */

export interface Player {
  playerId: string; // stable across reconnect within a room
  userId: string; // session identity
  displayName: string;
  avatarId: string;
  accent: string;
  seatIndex: number;
  isHost: boolean;
  ready: boolean;
  connection: ConnectionStatus;
  socketId: string | null; // null when disconnected
}

export interface RoundState {
  roundNumber: number;
  roles: Record<string, Role>; // SECRET
  category: string | null;
  wordId: string | null; // SECRET
  word: string | null; // SECRET
  wordRevealed: boolean;
  /**
   * False until سیه‌دل acknowledges the chosen word.
   * Until then only SIAHDEL receives the secret word in private view; HOSHYAR waits.
   */
  wordSharedWithHoshyar: boolean;
  guessConfirmed: boolean;
  /** playerIds still "in" the phase-2 vote (alive). */
  alive: string[];
  /** Phase-2 nominations (one per alive player). Kept separate from final votes. */
  accusations: Ballot[];
  ballots: Ballot[]; // SECRET final votes, until reveal
  accusedId: string | null;
  /** Set when a BLADE_LORD has already broken the seal this round. */
  sealBreakUsed: boolean;
}

export interface PublicMessage {
  id: string;
  playerId: string;
  displayName: string;
  kind: "CHAT" | "QUESTION";
  text: string;
  createdAt: number;
}

export interface Room {
  code: string;
  hostPlayerId: string;
  settings: RoomSettings;
  status: RoomStatus;
  players: Record<string, Player>;
  createdAt: number;
  // active game
  gameId: string | null;
  phase: Phase;
  phaseEndsAt: number | null;
  usedWordIds: string[];
  round: RoundState | null;
  messages: PublicMessage[];
  /** last result broadcast */
  lastResult: unknown | null;
  timerHandle: NodeJS.Timeout | null;
}

export interface Store {
  createRoom(room: Room): void;
  getRoomByCode(code: string): Room | undefined;
  deleteRoom(code: string): void;
  /** reverse index: userId -> room codes they belong to */
  addMembership(userId: string, code: string): void;
  removeMembership(userId: string, code: string): void;
  getRoomsForUser(userId: string): Room[];
  listRooms(): Room[];
}
