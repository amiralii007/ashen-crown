import type { Server, Socket } from "socket.io";
import { z } from "zod";
import { C2S, ERR, ERROR_MESSAGE_FA } from "@ashen-crown/shared";
import {
  createProfileSchema,
  createRoomSchema,
  updateSettingsSchema,
  joinRoomSchema,
  readySchema,
  wordSelectSchema,
  questionSchema,
  guessSchema,
  chatSchema,
  accusationSchema,
  voteSchema,
  sealBreakSchema,
} from "@ashen-crown/shared";
import type { RoomManager, Emitter, Profile } from "./roomManager";
import type { Room } from "./store/models";
import { verifyToken } from "./session";
import type { Store } from "./store/models";

type Ack = (res: { ok: boolean; error?: string; messageFa?: string; data?: unknown }) => void;

function fail(err: string): { ok: false; error: string; messageFa: string } {
  return { ok: false, error: err, messageFa: ERROR_MESSAGE_FA[err as keyof typeof ERROR_MESSAGE_FA] ?? err };
}

export class SocketEmitter implements Emitter {
  constructor(private io: Server) {}
  toSocket(socketId: string, event: string, payload: unknown): void {
    this.io.to(socketId).emit(event, payload);
  }
  toRoom(room: Room, event: string, payload: unknown): void {
    this.io.to(room.code).emit(event, payload);
  }
  toPlayers(room: Room, playerIds: string[], event: string, build: (playerId: string) => unknown): void {
    for (const pid of playerIds) {
      const socketId = room.players[pid]?.socketId;
      if (!socketId) continue;
      const payload = build(pid);
      if (payload == null) continue;
      this.io.to(socketId).emit(event, payload);
    }
  }
}

interface SocketData {
  uid: string;
  roomCode?: string;
  playerId?: string;
}

export function registerSocketHandlers(io: Server, mgr: RoomManager, store: Store): void {
  io.use((socket, next) => {
    const token = (socket.handshake.auth?.token as string) ?? (socket.handshake.headers.authorization ?? "").replace("Bearer ", "");
    const uid = verifyToken(token);
    if (!uid) return next(new Error("UNAUTHENTICATED"));
    (socket.data as SocketData).uid = uid;
    next();
  });

  io.on("connection", (socket: Socket) => {
    const data = socket.data as SocketData;
    const uid = data.uid;

    const currentRoom = (): Room | undefined =>
      data.roomCode ? store.getRoomByCode(data.roomCode) : undefined;

    const requirePlayer = (s: Ack): { room: Room; playerId: string } | null => {
      const room = currentRoom();
      if (!room || !data.playerId || !room.players[data.playerId]) {
        s(fail(ERR.NOT_IN_ROOM));
        return null;
      }
      return { room, playerId: data.playerId };
    };

    const bindProfile = (raw: unknown): Profile | null => {
      const parsed = createProfileSchema.safeParse(raw);
      if (!parsed.success) return null;
      return parsed.data as Profile;
    };

    const enterRoom = (room: Room, playerId: string) => {
      data.roomCode = room.code;
      data.playerId = playerId;
      void socket.join(room.code);
      mgr.attachSocket(room, playerId, socket.id);
      mgr.syncPlayer(room, playerId, socket.id);
    };

    socket.on(C2S.SESSION_RESUME, (payload: unknown, ack: Ack = () => {}) => {
      const p = z.object({ roomCode: z.string().optional() }).safeParse(payload ?? {});
      if (!p.success) return ack(fail(ERR.INVALID_INPUT));
      const room = p.data.roomCode ? store.getRoomByCode(p.data.roomCode) : mgr.findRoomForUser(uid);
      if (!room) return ack({ ok: true, data: { resumed: false } });
      const r = mgr.resume(room, uid, socket.id);
      if (!r.ok) return ack(fail(r.error!));
      enterRoom(room, r.data!.playerId);
      ack({ ok: true, data: { resumed: true, roomCode: room.code, playerId: r.data!.playerId } });
    });

    socket.on(C2S.ROOM_CREATE, (payload: unknown, ack: Ack = () => {}) => {
      const p = (payload ?? {}) as Record<string, unknown>;
      const profile = bindProfile(p.profile);
      if (!profile) return ack(fail(ERR.INVALID_INPUT));
      const settings = p.settings ? createRoomSchema.partial().safeParse(p.settings) : null;
      if (settings && !settings.success) return ack(fail(ERR.INVALID_INPUT));
      const res = mgr.createRoom(uid, profile, settings?.data);
      if (!res.ok) return ack(fail(res.error!));
      const room = store.getRoomByCode(res.data!.code)!;
      enterRoom(room, res.data!.playerId);
      ack({ ok: true, data: { code: res.data!.code, playerId: res.data!.playerId } });
    });

    socket.on(C2S.ROOM_JOIN, (payload: unknown, ack: Ack = () => {}) => {
      const p = (payload ?? {}) as Record<string, unknown>;
      const profile = bindProfile(p.profile);
      const code = joinRoomSchema.safeParse({ code: p.code });
      if (!profile || !code.success) return ack(fail(ERR.INVALID_INPUT));
      const res = mgr.joinRoom(uid, profile, code.data.code);
      if (!res.ok) return ack(fail(res.error!));
      enterRoom(res.data!.room, res.data!.playerId);
      ack({ ok: true, data: { code: res.data!.room.code, playerId: res.data!.playerId } });
    });

    socket.on(C2S.ROOM_LEAVE, (_p: unknown, ack: Ack = () => {}) => {
      const ctx = requirePlayer(ack);
      if (!ctx) return ack({ ok: true });
      mgr.leaveRoom(ctx.room, ctx.playerId);
      void socket.leave(ctx.room.code);
      data.roomCode = undefined;
      data.playerId = undefined;
      ack({ ok: true });
    });

    socket.on(C2S.ROOM_READY, (payload: unknown, ack: Ack = () => {}) => {
      const ctx = requirePlayer(ack);
      if (!ctx) return;
      const r = readySchema.safeParse(payload);
      if (!r.success) return ack(fail(ERR.INVALID_INPUT));
      const res = mgr.setReady(ctx.room, ctx.playerId, r.data.ready);
      ack(res.ok ? { ok: true } : fail(res.error!));
    });

    socket.on(C2S.ROOM_UPDATE_SETTINGS, (payload: unknown, ack: Ack = () => {}) => {
      const ctx = requirePlayer(ack);
      if (!ctx) return;
      const r = updateSettingsSchema.safeParse(payload);
      if (!r.success) return ack(fail(ERR.INVALID_INPUT));
      const res = mgr.updateSettings(ctx.room, ctx.playerId, r.data);
      ack(res.ok ? { ok: true } : fail(res.error!));
    });

    socket.on(C2S.GAME_START, (payload: unknown, ack: Ack = () => {}) => {
      const ctx = requirePlayer(ack);
      if (!ctx) return;
      const nextRound = Boolean((payload as { nextRound?: boolean })?.nextRound);
      const res = mgr.startGame(ctx.room, ctx.playerId, nextRound);
      ack(res.ok ? { ok: true } : fail(res.error!));
    });

    socket.on(C2S.WORD_SELECT, (payload: unknown, ack: Ack = () => {}) => {
      const ctx = requirePlayer(ack);
      if (!ctx) return;
      const r = wordSelectSchema.safeParse(payload);
      if (!r.success) return ack(fail(ERR.INVALID_INPUT));
      const res = mgr.selectWord(ctx.room, ctx.playerId, r.data.category, r.data.word ?? null);
      ack(res.ok ? { ok: true, data: res.data } : fail(res.error!));
    });

    socket.on(C2S.WORD_CONFIRM, (_payload: unknown, ack: Ack = () => {}) => {
      const ctx = requirePlayer(ack);
      if (!ctx) return;
      const res = mgr.confirmWord(ctx.room, ctx.playerId);
      ack(res.ok ? { ok: true } : fail(res.error!));
    });

    socket.on(C2S.QUESTION_SUBMIT, (payload: unknown, ack: Ack = () => {}) => {
      const ctx = requirePlayer(ack);
      if (!ctx) return;
      const r = questionSchema.safeParse(payload);
      if (!r.success) return ack(fail(ERR.INVALID_INPUT));
      const res = mgr.submitQuestion(ctx.room, ctx.playerId, r.data.text);
      ack(res.ok ? { ok: true } : fail(res.error!));
    });

    socket.on(C2S.GUESS_SUBMIT, (payload: unknown, ack: Ack = () => {}) => {
      const ctx = requirePlayer(ack);
      if (!ctx) return;
      const r = guessSchema.safeParse(payload);
      if (!r.success) return ack(fail(ERR.INVALID_INPUT));
      const res = mgr.submitGuess(ctx.room, ctx.playerId, r.data.text);
      ack(res.ok ? { ok: true } : fail(res.error!));
    });

    socket.on(C2S.CHAT_SEND, (payload: unknown, ack: Ack = () => {}) => {
      const ctx = requirePlayer(ack);
      if (!ctx) return;
      const r = chatSchema.safeParse(payload);
      if (!r.success) return ack(fail(ERR.INVALID_INPUT));
      const res = mgr.chat(ctx.room, ctx.playerId, r.data.text);
      ack(res.ok ? { ok: true } : fail(res.error!));
    });

    socket.on(C2S.ACCUSATION_SUBMIT, (payload: unknown, ack: Ack = () => {}) => {
      const ctx = requirePlayer(ack);
      if (!ctx) return;
      const r = accusationSchema.safeParse(payload);
      if (!r.success) return ack(fail(ERR.INVALID_INPUT));
      const res = mgr.accuse(ctx.room, ctx.playerId, r.data.targetPlayerId, r.data.reason);
      ack(res.ok ? { ok: true } : fail(res.error!));
    });

    socket.on(C2S.VOTE_SUBMIT, (payload: unknown, ack: Ack = () => {}) => {
      const ctx = requirePlayer(ack);
      if (!ctx) return;
      const r = voteSchema.safeParse(payload);
      if (!r.success) return ack(fail(ERR.INVALID_INPUT));
      const res = mgr.castVote(ctx.room, ctx.playerId, r.data.targetPlayerId);
      ack(res.ok ? { ok: true } : fail(res.error!));
    });

    socket.on(C2S.SEAL_BREAK, (payload: unknown, ack: Ack = () => {}) => {
      const ctx = requirePlayer(ack);
      if (!ctx) return;
      const r = sealBreakSchema.safeParse(payload);
      if (!r.success) return ack(fail(ERR.INVALID_INPUT));
      const res = mgr.sealBreak(ctx.room, ctx.playerId, r.data.targetPlayerId);
      ack(res.ok ? { ok: true } : fail(res.error!));
    });

    socket.on("disconnect", () => {
      const room = currentRoom();
      if (room && data.playerId) mgr.markDisconnected(room, data.playerId);
    });
  });
}
