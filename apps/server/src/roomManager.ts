import crypto from "node:crypto";
import type {
  GameSnapshot,
  PlayerPublic,
  PrivateView,
  RoundResult,
  RoomSettings,
  Role,
  Phase,
} from "@ashen-crown/shared";
import { DEFAULT_SETTINGS, ERR, RESULT_MESSAGES, type ErrorCode } from "@ashen-crown/shared";
import {
  assignRoles,
  canTransition,
  compositionForPlayerCount,
  validateComposition,
  tallyVotes,
  isExpired,
  canSeeWord,
} from "@ashen-crown/game-engine";
import type { Store, Room, Player, RoundState, PublicMessage } from "./store/models";

/** Implemented by the socket layer to deliver per-recipient payloads. */
export interface Emitter {
  toSocket(socketId: string, event: string, payload: unknown): void;
  toRoom(room: Room, event: string, payload: unknown): void;
  /** Send a payload only to the sockets of the given playerIds. */
  toPlayers(room: Room, playerIds: string[], event: string, build: (playerId: string) => unknown): void;
}

export interface Profile {
  displayName: string;
  avatarId: string;
  accent: string;
}

export interface CommandResult<T = undefined> {
  ok: boolean;
  error?: ErrorCode;
  data?: T;
}

function id(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(8).toString("hex")}`;
}

function genCode(store: Store): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  for (;;) {
    let c = "";
    for (let i = 0; i < 6; i++) c += alphabet[Math.floor(Math.random() * alphabet.length)];
    if (!store.getRoomByCode(c)) return c;
  }
}

export class RoomManager {
  constructor(private store: Store, private emit: Emitter) {}

  // ---------- helpers ----------

  private playerPublic(p: Player): PlayerPublic {
    return {
      playerId: p.playerId,
      displayName: p.displayName,
      avatarId: p.avatarId,
      accent: p.accent,
      seatIndex: p.seatIndex,
      isHost: p.isHost,
      ready: p.ready,
      connection: p.connection,
    };
  }

  private roomPlayers(room: Room): PlayerPublic[] {
    return Object.values(room.players)
      .sort((a, b) => a.seatIndex - b.seatIndex)
      .map((p) => this.playerPublic(p));
  }

  private eligibleAlive(room: Room): string[] {
    return (room.round?.alive ?? []).filter((pid) => room.players[pid]);
  }

  buildSnapshot(room: Room): GameSnapshot {
    const eligible = room.phase === "VOTING" || room.phase === "ACCUSATION_PHASE";
    return {
      gameId: room.gameId ?? "",
      roomCode: room.code,
      phase: room.phase,
      roundNumber: room.round?.roundNumber ?? 0,
      players: this.roomPlayers(room),
      settings: room.settings,
      topic: room.round?.category ?? null,
      phaseEndsAt: room.phaseEndsAt,
      serverNow: Date.now(),
      votesCast: eligible ? this.countBallots(room) : 0,
      eligibleVoters: eligible ? this.eligibleAlive(room).length : 0,
    };
  }

  private countBallots(room: Room): number {
    if (!room.round) return 0;
    const seen = new Set<string>();
    for (const b of room.round.ballots) if (!seen.has(b.voterId)) seen.add(b.voterId);
    return seen.size;
  }

  private emitRoomUpdate(room: Room, notice?: string): void {
    this.emit.toRoom(room, "room:update", {
      code: room.code,
      hostPlayerId: room.hostPlayerId,
      settings: room.settings,
      status: room.status,
      players: this.roomPlayers(room),
      capacity: room.settings.maxPlayers,
      canStart: this.canStart(room).ok,
      notice: notice ?? null,
      messages: room.messages.slice(-80),
    });
  }

  private emitPhase(room: Room): void {
    this.emit.toRoom(room, "phase:update", this.buildSnapshot(room));
  }

  /** Whether this role may receive the secret word payload right now. */
  private mayIncludeWord(round: RoundState, role: Role): boolean {
    if (!canSeeWord(role) || !round.word) return false;
    // سیه‌دل sees immediately after choosing; هشیار only after leader confirms.
    if (role === "SIAHDEL") return true;
    return round.wordSharedWithHoshyar;
  }

  /** Role/word disclosure ONLY to authorized recipients. */
  private sendPrivateViews(room: Room): void {
    if (!room.round) return;
    const round = room.round;
    this.emit.toPlayers(room, Object.keys(room.players), "role:private", (playerId) => {
      const role = round.roles[playerId] as Role | undefined;
      if (!role) return null;
      const sees = canSeeWord(role);
      const includeWord = this.mayIncludeWord(round, role);
      const view: PrivateView = {
        playerId,
        role,
        seesWord: sees,
        roomCode: room.code,
        ...(includeWord
          ? { word: round.word!, category: round.category ?? undefined }
          : sees && round.category
            ? { category: round.category }
            : {}),
      };
      return view;
    });
  }

  // ---------- lobby ----------

  createRoom(userId: string, profile: Profile, settings: Partial<RoomSettings> | undefined): CommandResult<{ code: string; playerId: string }> {
    const code = genCode(this.store);
    const playerId = id("p");
    const full: RoomSettings = { ...DEFAULT_SETTINGS, ...(settings ?? {}) };
    const host: Player = {
      playerId,
      userId,
      displayName: profile.displayName,
      avatarId: profile.avatarId,
      accent: profile.accent,
      seatIndex: 0,
      isHost: true,
      ready: true,
      connection: "ONLINE",
      socketId: null,
    };
    const room: Room = {
      code,
      hostPlayerId: playerId,
      settings: full,
      status: "LOBBY",
      players: { [playerId]: host },
      createdAt: Date.now(),
      gameId: null,
      phase: "WAITING_ROOM",
      phaseEndsAt: null,
      usedWordIds: [],
      round: null,
      messages: [],
      lastResult: null,
      timerHandle: null,
    };
    this.store.createRoom(room);
    this.store.addMembership(userId, code);
    return { ok: true, data: { code, playerId } };
  }

  findRoomForUser(userId: string): Room | undefined {
    return this.store.getRoomsForUser(userId).find((r) => r.status !== "CLOSED");
  }

  joinRoom(userId: string, profile: Profile, code: string): CommandResult<{ playerId: string; room: Room }> {
    const room = this.store.getRoomByCode(code);
    if (!room) return { ok: false, error: ERR.ROOM_NOT_FOUND };
    if (room.status === "CLOSED") return { ok: false, error: ERR.ROOM_NOT_FOUND };
    if (room.status === "IN_GAME") return { ok: false, error: ERR.WRONG_PHASE };
    // already a member? (rejoin)
    const existing = Object.values(room.players).find((p) => p.userId === userId);
    if (existing) return { ok: true, data: { playerId: existing.playerId, room } };

    const count = Object.keys(room.players).length;
    if (count >= room.settings.maxPlayers) return { ok: false, error: ERR.ROOM_FULL };

    const usedSeats = new Set(Object.values(room.players).map((p) => p.seatIndex));
    let seat = 0;
    while (usedSeats.has(seat)) seat++;
    const playerId = id("p");
    const player: Player = {
      playerId,
      userId,
      displayName: profile.displayName,
      avatarId: profile.avatarId,
      accent: profile.accent,
      seatIndex: seat,
      isHost: false,
      ready: false,
      connection: "ONLINE",
      socketId: null,
    };
    room.players[playerId] = player;
    this.store.addMembership(userId, room.code);
    this.emitRoomUpdate(room, `${profile.displayName} وارد اتاق شد`);
    return { ok: true, data: { playerId, room } };
  }

  leaveRoom(room: Room, playerId: string): void {
    const player = room.players[playerId];
    if (!player) return;
    const wasHost = player.isHost;
    this.store.removeMembership(player.userId, room.code);
    delete room.players[playerId];
    const remaining = Object.values(room.players);

    if (remaining.length === 0) {
      if (room.timerHandle) clearTimeout(room.timerHandle);
      this.store.deleteRoom(room.code);
      return;
    }

    if (wasHost) {
      // host migration to lowest-seat online player
      const next = remaining.sort((a, b) => a.seatIndex - b.seatIndex)[0]!;
      next.isHost = true;
      room.hostPlayerId = next.playerId;
    }

    if (room.status === "IN_GAME" && room.round) {
      // remove from alive / votes so the game can continue
      room.round.alive = room.round.alive.filter((pid) => pid !== playerId);
    }

    this.emitRoomUpdate(room, `${player.displayName} از اتاق خارج شد`);
    this.emitPhase(room);
  }

  setReady(room: Room, playerId: string, ready: boolean): CommandResult {
    const p = room.players[playerId];
    if (!p) return { ok: false, error: ERR.NOT_IN_ROOM };
    p.ready = ready;
    this.emitRoomUpdate(room);
    return { ok: true };
  }

  updateSettings(room: Room, byPlayerId: string, patch: Partial<RoomSettings>): CommandResult {
    if (room.hostPlayerId !== byPlayerId) return { ok: false, error: ERR.NOT_HOST };
    if (room.status === "IN_GAME") return { ok: false, error: ERR.WRONG_PHASE };
    room.settings = { ...room.settings, ...patch };
    this.emitRoomUpdate(room);
    return { ok: true };
  }

  private canStart(room: Room): CommandResult {
    if (room.status !== "LOBBY") return { ok: false, error: ERR.WRONG_PHASE };
    const players = Object.values(room.players);
    if (players.length < 4) return { ok: false, error: ERR.NOT_ENOUGH_PLAYERS };
    if (room.settings.maxPlayers < players.length) return { ok: false, error: ERR.INVALID_ROLES_CONFIG };
    const comp = compositionForPlayerCount(players.length);
    if (!comp) return { ok: false, error: ERR.INVALID_ROLES_CONFIG };
    const v = validateComposition(players.length, comp);
    if (!v.ok) return { ok: false, error: ERR.INVALID_ROLES_CONFIG };
    const notReady = players.filter((p) => !p.isHost && !p.ready);
    if (notReady.length > 0) return { ok: false, error: ERR.NOT_ENOUGH_PLAYERS };
    return { ok: true };
  }

  // ---------- game flow ----------

  startGame(room: Room, byPlayerId: string, nextRound: boolean): CommandResult {
    if (room.hostPlayerId !== byPlayerId) return { ok: false, error: ERR.NOT_HOST };
    const check = this.canStart(room);
    if (!check.ok) return check;

    const players = Object.values(room.players);
    const comp = compositionForPlayerCount(players.length)!;
    const roles = assignRoles(players.map((p) => p.playerId), comp);

    const round: RoundState = {
      roundNumber: nextRound && room.round ? room.round.roundNumber + 1 : 1,
      roles,
      category: null,
      wordId: null,
      word: null,
      wordRevealed: false,
      wordSharedWithHoshyar: false,
      guessConfirmed: false,
      alive: players.map((p) => p.playerId),
      accusations: [],
      ballots: [],
      accusedId: null,
      sealBreakUsed: false,
    };
    room.round = round;
    room.gameId = id("g");
    room.status = "IN_GAME";
    room.lastResult = null;

    // WAITING_ROOM -> ROLE_REVEAL
    this.setPhase(room, "ROLE_REVEAL", 20);
    this.sendPrivateViews(room);
    return { ok: true };
  }

  private setPhase(room: Room, phase: Phase, durationSec: number | null): void {
    // validate the transition from current phase
    if (!canTransition(room.phase, phase)) {
      console.error(`[ASHEN] illegal transition ${room.phase} -> ${phase}; forcing`);
    }
    if (room.timerHandle) {
      clearTimeout(room.timerHandle);
      room.timerHandle = null;
    }
    room.phase = phase;
    if (durationSec != null) {
      room.phaseEndsAt = Date.now() + durationSec * 1000;
      room.timerHandle = setTimeout(() => this.onPhaseTimeout(room), durationSec * 1000 + 50);
    } else {
      room.phaseEndsAt = null;
    }
    this.emitPhase(room);
  }

  private onPhaseTimeout(room: Room): void {
    if (room.status !== "IN_GAME") return;
    switch (room.phase) {
      case "ROLE_REVEAL":
        this.setPhase(room, "WORD_SELECTION", 45);
        break;
      case "WORD_SELECTION": {
        // No choice yet -> server picks; then share with knowers and start questions.
        if (!room.round?.word) this.autoSelectWord(room);
        if (room.round) room.round.wordSharedWithHoshyar = true;
        this.setPhase(room, "QUESTION_PHASE", room.settings.questionDurationSec);
        this.sendPrivateViews(room);
        break;
      }
      case "QUESTION_PHASE":
        if (room.round?.wordRevealed) {
          this.setPhase(room, "ACCUSATION_PHASE", room.settings.accusationDurationSec);
        } else {
          this.finishRound(room, false);
        }
        break;
      case "ACCUSATION_PHASE":
        this.setPhase(room, "VOTING", room.settings.votingDurationSec);
        break;
      case "VOTING":
        this.resolveVoting(room);
        break;
      default:
        break;
    }
  }

  private autoSelectWord(room: Room): void {
    if (!room.round || room.round.word) return;
    const cats = room.settings.categories.length ? room.settings.categories : ["حيوانات"];
    const category = cats[Math.floor(Math.random() * cats.length)]!;
    this.doSelectWord(room, category, null);
  }

  private doSelectWord(room: Room, category: string, manualWord: string | null): void {
    if (!room.round) return;
    // lazy import-free usage handled by caller passing the content fn via selection
    const chosen = this.pickWordFor(room, category, manualWord);
    room.round.category = category;
    if (chosen) {
      room.round.wordId = chosen.wordId;
      room.round.word = chosen.word;
      if (chosen.wordId) {
        room.usedWordIds.push(chosen.wordId);
        if (room.usedWordIds.length > 50) room.usedWordIds.splice(0, room.usedWordIds.length - 50);
      }
    }
  }

  // Word selection callback injected by index wiring (keeps content module decoupled).
  public wordPicker: (room: Room, category: string, manual: string | null) => { wordId: string | null; word: string } | null = () => null;
  private pickWordFor(room: Room, category: string, manual: string | null) {
    return this.wordPicker(room, category, manual);
  }

  selectWord(
    room: Room,
    byPlayerId: string,
    category: string,
    manual: string | null,
  ): CommandResult<{ word: string | null; category: string | null }> {
    if (room.phase !== "WORD_SELECTION") return { ok: false, error: ERR.WRONG_PHASE };
    if (!room.round) return { ok: false, error: ERR.GAME_NOT_STARTED };
    const role = room.round.roles[byPlayerId] as Role | undefined;
    if (role !== "SIAHDEL") return { ok: false, error: ERR.NOT_ELIGIBLE }; // only سیه‌دل chooses
    if (room.round.word) return { ok: false, error: ERR.DUPLICATE_ACTION };
    if (!room.settings.categories.includes(category)) return { ok: false, error: ERR.INVALID_INPUT };
    this.doSelectWord(room, category, manual);
    room.round.wordSharedWithHoshyar = false;
    // Stay in WORD_SELECTION so سیه‌دل can read/memorize (esp. random) before هشیار sees it.
    this.emitPhase(room);
    this.sendPrivateViews(room);
    return {
      ok: true,
      data: { word: room.round.word, category: room.round.category },
    };
  }

  /** سیه‌دل confirms they know the word → share with هشیار and start questions. */
  confirmWord(room: Room, byPlayerId: string): CommandResult {
    if (room.phase !== "WORD_SELECTION") return { ok: false, error: ERR.WRONG_PHASE };
    if (!room.round?.word) return { ok: false, error: ERR.WRONG_PHASE };
    const role = room.round.roles[byPlayerId] as Role | undefined;
    if (role !== "SIAHDEL") return { ok: false, error: ERR.NOT_ELIGIBLE };
    room.round.wordSharedWithHoshyar = true;
    this.setPhase(room, "QUESTION_PHASE", room.settings.questionDurationSec);
    this.sendPrivateViews(room);
    return { ok: true };
  }

  submitQuestion(room: Room, byPlayerId: string, text: string): CommandResult {
    if (room.phase !== "QUESTION_PHASE") return { ok: false, error: ERR.WRONG_PHASE };
    if (!room.players[byPlayerId]) return { ok: false, error: ERR.NOT_IN_ROOM };
    this.pushMessage(room, byPlayerId, "QUESTION", text);
    return { ok: true };
  }

  chat(room: Room, byPlayerId: string, text: string): CommandResult {
    if (!room.players[byPlayerId]) return { ok: false, error: ERR.NOT_IN_ROOM };
    if (room.phase === "WAITING_ROOM" || room.phase === "RESULT" || room.phase === "NEXT_ROUND" || room.phase === "QUESTION_PHASE") {
      this.pushMessage(room, byPlayerId, "CHAT", text);
      return { ok: true };
    }
    return { ok: false, error: ERR.WRONG_PHASE };
  }

  submitGuess(room: Room, byPlayerId: string, text: string): CommandResult {
    if (room.phase !== "QUESTION_PHASE" || !room.round) return { ok: false, error: ERR.WRONG_PHASE };
    const norm = (s: string) => s.trim().replace(/\u200c/g, " ").toLowerCase();
    const correct = room.round.word != null && norm(text) === norm(room.round.word);
    if (correct) {
      room.round.wordRevealed = true;
      room.round.guessConfirmed = true; // server-authoritative confirmation
      this.pushMessage(room, byPlayerId, "QUESTION", `حدس: ${text}`);
      this.setPhase(room, "WORD_RESOLVED", 6);
      // WORD_RESOLVED -> accusation
      setTimeout(() => {
        if (room.round?.wordRevealed && room.phase === "WORD_RESOLVED") {
          this.setPhase(room, "ACCUSATION_PHASE", room.settings.accusationDurationSec);
        }
      }, 6_000 + 50);
      return { ok: true, data: undefined };
    }
    // wrong guess: do not reveal the word; just record the attempt as a question
    this.pushMessage(room, byPlayerId, "QUESTION", `حدس: ${text}`);
    return { ok: true };
  }

  accuse(room: Room, byPlayerId: string, targetId: string, _reason?: string): CommandResult {
    if (room.phase !== "ACCUSATION_PHASE" || !room.round) return { ok: false, error: ERR.WRONG_PHASE };
    const alive = new Set(this.eligibleAlive(room));
    if (!alive.has(byPlayerId) || !alive.has(targetId)) return { ok: false, error: ERR.NOT_ELIGIBLE };
    const dupe = room.round.accusations.some((b) => b.voterId === byPlayerId);
    if (dupe) return { ok: false, error: ERR.DUPLICATE_ACTION };
    room.round.accusations.push({ voterId: byPlayerId, targetId });
    // Advance to voting once every living player has nominated.
    const accusedCount = new Set(room.round.accusations.map((b) => b.voterId)).size;
    if (accusedCount >= alive.size) this.setPhase(room, "VOTING", room.settings.votingDurationSec);
    return { ok: true };
  }

  castVote(room: Room, byPlayerId: string, targetId: string): CommandResult {
    if (room.phase !== "VOTING" || !room.round) return { ok: false, error: ERR.WRONG_PHASE };
    if (room.round.sealBreakUsed) return { ok: false, error: ERR.WRONG_PHASE };
    const alive = new Set(this.eligibleAlive(room));
    if (!alive.has(byPlayerId) || !alive.has(targetId)) return { ok: false, error: ERR.NOT_ELIGIBLE };
    const dupe = room.round.ballots.some((b) => b.voterId === byPlayerId);
    if (dupe) return { ok: false, error: ERR.DUPLICATE_ACTION };
    room.round.ballots.push({ voterId: byPlayerId, targetId });
    this.broadcastVotes(room);
    // If everyone has voted, end early.
    if (this.countBallots(room) >= alive.size) this.resolveVoting(room);
    return { ok: true };
  }

  /**
   * Blade Lord ability: before votes resolve, break the seal and name هشیار.
   * Correct guess → OATHBREAKER win; wrong guess → HOSHYAR alone wins. Skips remaining voting.
   * Socket event string remains `mardad:reveal` (wire contract frozen).
   */
  sealBreak(room: Room, byPlayerId: string, targetId: string): CommandResult {
    if (room.phase !== "ACCUSATION_PHASE" && room.phase !== "VOTING") {
      return { ok: false, error: ERR.WRONG_PHASE };
    }
    if (!room.round) return { ok: false, error: ERR.GAME_NOT_STARTED };
    if (room.round.sealBreakUsed) return { ok: false, error: ERR.DUPLICATE_ACTION };
    const role = room.round.roles[byPlayerId];
    if (role !== "BLADE_LORD") return { ok: false, error: ERR.NOT_ELIGIBLE };
    const alive = new Set(this.eligibleAlive(room));
    if (!alive.has(byPlayerId) || !alive.has(targetId)) return { ok: false, error: ERR.NOT_ELIGIBLE };
    if (targetId === byPlayerId) return { ok: false, error: ERR.INVALID_INPUT };

    room.round.sealBreakUsed = true;
    room.round.accusedId = targetId;
    const accusedRole = room.round.roles[targetId];
    const winnerSide = accusedRole === "HOSHYAR" ? "OATHBREAKER" : "HOSHYAR";
    this.finishRound(room, true, targetId, winnerSide, {}, "SEAL_BREAK");
    return { ok: true };
  }

  private broadcastVotes(room: Room): void {
    this.emit.toRoom(room, "vote:cast", {
      votesCast: this.countBallots(room),
      eligibleVoters: this.eligibleAlive(room).length,
    });
  }

  private resolveVoting(room: Room): void {
    if (!room.round) return;
    const alive = this.eligibleAlive(room);
    const voters = new Set(alive);
    const targets = new Set(alive);
    const bladeLordIds = new Set(
      alive.filter((pid) => room.round!.roles[pid] === "BLADE_LORD"),
    );
    const outcome = tallyVotes(room.round.ballots, voters, targets, { tieBreak: "NONE" });
    let accusedId = outcome.accusedId;
    if (outcome.tie && bladeLordIds.size > 0) {
      // optional custom rule reserved; default tieBreak remains NONE
    }
    room.round.accusedId = accusedId;
    // Phase 2: oathbreakers win only if the accused is HOSHYAR; otherwise HOSHYAR alone wins.
    const accusedRole = accusedId ? room.round.roles[accusedId] : null;
    const winnerSide = accusedRole === "HOSHYAR" ? "OATHBREAKER" : "HOSHYAR";
    this.finishRound(room, true, accusedId, winnerSide, outcome.tally, "VOTE");
  }

  private finishRound(
    room: Room,
    _advancedToResult: boolean,
    accusedId?: string | null,
    winnerSide?: RoundResult["winnerSide"],
    tally?: Record<string, number>,
    resolvedBy: "VOTE" | "SEAL_BREAK" | "TIMEOUT" = "VOTE",
  ): void {
    if (!room.round) return;
    const round = room.round;
    // Word never found → nobody wins (official rule). Word found → phase-2 outcome.
    const side: RoundResult["winnerSide"] = round.wordRevealed
      ? (winnerSide ?? "HOSHYAR")
      : "NONE";
    const result: RoundResult = {
      roundNumber: round.roundNumber,
      wordRevealed: round.wordRevealed,
      word: round.word ?? "",
      category: round.category ?? "",
      roles: round.roles,
      votes: tally ?? {},
      accusedPlayerId: accusedId ?? round.accusedId ?? null,
      winnerSide: side,
      messageFa: this.resultMessage(round.wordRevealed, side, accusedId ?? null, room, resolvedBy),
    };
    room.lastResult = result;
    if (room.timerHandle) {
      clearTimeout(room.timerHandle);
      room.timerHandle = null;
    }
    room.phase = "RESULT";
    room.phaseEndsAt = null;
    this.emit.toRoom(room, "game:result", result); // reveals roles + word now, legitimately
    this.emitPhase(room);
  }

  private resultMessage(
    found: boolean,
    winnerSide: RoundResult["winnerSide"],
    accused: string | null,
    room: Room,
    resolvedBy: "VOTE" | "SEAL_BREAK" | "TIMEOUT" = "VOTE",
  ): string {
    if (!found || winnerSide === "NONE") {
      return RESULT_MESSAGES.noneTimeout;
    }
    const who = accused ? room.players[accused]?.displayName : null;
    if (resolvedBy === "SEAL_BREAK") {
      if (winnerSide === "OATHBREAKER") {
        return RESULT_MESSAGES.bladeCorrect(who ?? "؟");
      }
      return RESULT_MESSAGES.bladeWrong;
    }
    if (winnerSide === "OATHBREAKER") {
      return RESULT_MESSAGES.oathbreakerFoundHoshyar(who ?? "؟");
    }
    return RESULT_MESSAGES.hoshyarEscaped;
  }

  private pushMessage(room: Room, playerId: string, kind: "CHAT" | "QUESTION", text: string): void {
    const player = room.players[playerId];
    if (!player) return;
    const msg: PublicMessage = {
      id: id("m"),
      playerId,
      displayName: player.displayName,
      kind,
      text,
      createdAt: Date.now(),
    };
    room.messages.push(msg);
    if (room.messages.length > 200) room.messages.splice(0, room.messages.length - 200);
    this.emit.toRoom(room, kind === "QUESTION" ? "question:new" : "chat:new", msg);
  }

  // ---------- connection lifecycle ----------

  attachSocket(room: Room, playerId: string, socketId: string): void {
    const p = room.players[playerId];
    if (!p) return;
    p.socketId = socketId;
    if (p.connection !== "ONLINE") {
      p.connection = "ONLINE";
      this.emit.toRoom(room, "player:reconnected", { playerId });
      this.emitRoomUpdate(room);
    }
  }

  markDisconnected(room: Room, playerId: string): void {
    const p = room.players[playerId];
    if (!p) return;
    p.socketId = null;
    p.connection = "OFFLINE";
    this.emit.toRoom(room, "player:disconnected", { playerId });
    this.emitRoomUpdate(room);
  }

  resume(room: Room, userId: string, socketId: string): CommandResult<{ playerId: string }> {
    const p = Object.values(room.players).find((pl) => pl.userId === userId);
    if (!p) return { ok: false, error: ERR.NOT_IN_ROOM };
    this.attachSocket(room, p.playerId, socketId);
    return { ok: true, data: { playerId: p.playerId } };
  }

  /** Full state a player needs on (re)connect. Only sends their own private view. */
  syncPlayer(room: Room, playerId: string, socketId: string): void {
    this.emit.toSocket(socketId, "phase:update", this.buildSnapshot(room));
    this.emit.toSocket(socketId, "room:update", {
      code: room.code,
      hostPlayerId: room.hostPlayerId,
      settings: room.settings,
      status: room.status,
      players: this.roomPlayers(room),
      capacity: room.settings.maxPlayers,
      canStart: this.canStart(room).ok,
      notice: null,
      messages: room.messages.slice(-80),
    });
    if (room.round && room.players[playerId]) this.sendPrivateViewsTo(room, [playerId]);
    if (room.phase === "RESULT" && room.lastResult) this.emit.toSocket(socketId, "game:result", room.lastResult);
  }

  private sendPrivateViewsTo(room: Room, playerIds: string[]): void {
    if (!room.round) return;
    const round = room.round;
    for (const playerId of playerIds) {
      const role = round.roles[playerId] as Role | undefined;
      if (!role) continue;
      const socketId = room.players[playerId]?.socketId;
      if (!socketId) continue;
      const sees = canSeeWord(role);
      const includeWord = this.mayIncludeWord(round, role);
      const view: PrivateView = {
        playerId,
        role,
        seesWord: sees,
        roomCode: room.code,
        ...(includeWord
          ? { word: round.word!, category: round.category ?? undefined }
          : sees && round.category
            ? { category: round.category }
            : {}),
      };
      this.emit.toSocket(socketId, "role:private", view);
    }
  }

  // used by timer sanity in tests
  static isExpiredNow(serverNow: number, endsAt: number | null): boolean {
    return isExpired(serverNow, endsAt);
  }
}
