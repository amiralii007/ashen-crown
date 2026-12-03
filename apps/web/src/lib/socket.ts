import { io, type Socket } from "socket.io-client";
import { C2S, S2C } from "@ashen-crown/shared";
import { SERVER_URL } from "./config";
import { readRoomCode, writeRoomCode } from "./storage";
import { useGame, type RoomUpdate, type ChatEntry } from "../store/gameStore";
import type { GameSnapshot, PrivateView, RoundResult } from "@ashen-crown/shared";

let socket: Socket | null = null;

type AckShape = {
  ok: boolean;
  error?: string;
  messageFa?: string;
  data?: { roomCode?: string; playerId?: string; code?: string; resumed?: boolean };
};

export function getSocket(): Socket | null {
  return socket;
}

/** Tear down the socket so a fresh one is created with a new auth token. */
export function resetSocket(): void {
  socket?.removeAllListeners();
  socket?.disconnect();
  socket = null;
}

export function connectSocket(): Socket {
  if (socket) return socket;
  const g = useGame.getState();
  socket = io(SERVER_URL, {
    autoConnect: true,
    transports: ["websocket", "polling"],
    auth: { token: g.token ?? "" },
  });

  socket.on("connect", () => {
    useGame.getState().setConnected(true);
    // Try to resume any active room we were a member of (page refresh / reconnect).
    const stored = readRoomCode();
    socket!.emit(C2S.SESSION_RESUME, { roomCode: stored ?? undefined }, (res: AckShape) => {
      if (res?.data?.roomCode && res?.data?.playerId) {
        writeRoomCode(res.data.roomCode);
        useGame.getState().setActiveRoom(res.data.roomCode, res.data.playerId);
      }
    });
  });

  socket.on("disconnect", () => useGame.getState().setConnected(false));
  socket.on("connect_error", () => {
    useGame.getState().setConnected(false);
    useGame.getState().toast("ارتباط با سرور برقرار نیست. در حال تلاش مجدد…", "error");
  });

  socket.on(S2C.ROOM_UPDATE, (r: RoomUpdate) => useGame.getState().applyRoomUpdate(r));
  socket.on(S2C.PHASE_UPDATE, (s: GameSnapshot) => useGame.getState().applySnapshot(s));
  socket.on(S2C.ROLE_PRIVATE, (p: PrivateView) => useGame.getState().applyPrivate(p));
  socket.on(S2C.GAME_RESULT, (r: RoundResult) => useGame.getState().setResult(r));
  socket.on(S2C.QUESTION, (m: ChatEntry) => useGame.getState().pushMessage(m));
  socket.on(S2C.CHAT, (m: ChatEntry) => useGame.getState().pushMessage(m));
  socket.on(S2C.VOTE_CAST, (v: { votesCast: number; eligibleVoters: number }) => {
    const s = useGame.getState().snapshot;
    if (s) useGame.getState().applySnapshot({ ...s, votesCast: v.votesCast, eligibleVoters: v.eligibleVoters });
  });
  socket.on(S2C.NOTICE, (n: { textFa: string }) => useGame.getState().toast(n.textFa, "info"));
  socket.on(S2C.PLAYER_DISCONNECTED, (p: { playerId: string }) => {
    useGame.getState().toast("یکی از بازیکنان موقتاً قطع شد.", "info");
    void p;
  });
  socket.on(S2C.PLAYER_RECONNECTED, () => useGame.getState().toast("بازیکن دوباره متصل شد.", "info"));

  return socket;
}

/** Emit a command and surface server errors as toasts. */
export function command(
  event: string,
  payload: unknown,
  onOk?: (data: AckShape["data"]) => void,
): void {
  if (!socket) {
    useGame.getState().toast("اتصال برقرار نیست.", "error");
    return;
  }
  socket.emit(event, payload, (res: AckShape) => {
    if (res?.ok) {
      onOk?.(res.data);
    } else {
      useGame.getState().toast(res?.messageFa ?? "درخواست ناموفق بود.", "error");
      onOk?.(undefined);
    }
  });
}
