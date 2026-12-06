import { create } from "zustand";
import type {
  GameSnapshot,
  PrivateView,
  PlayerPublic,
  RoundResult,
  RoomSettings,
  RoomStatus,
} from "@ashen-crown/shared";
import type { AvatarId } from "@ashen-crown/shared";

export interface RoomUpdate {
  code: string;
  hostPlayerId: string;
  settings: RoomSettings;
  status: RoomStatus;
  players: PlayerPublic[];
  capacity: number;
  canStart: boolean;
  notice: string | null;
  messages: ChatEntry[];
}

export interface ChatEntry {
  id: string;
  playerId: string;
  displayName: string;
  kind: "CHAT" | "QUESTION";
  text: string;
  createdAt: number;
}

export interface Toast {
  id: string;
  text: string;
  kind: "info" | "error" | "success";
}

export interface Profile {
  displayName: string;
  avatarId: AvatarId;
  accent: string;
}

interface State {
  // identity
  token: string | null;
  uid: string | null;
  profile: Profile | null;
  playerId: string | null;
  roomCode: string | null;

  // connection
  connected: boolean;

  // room / game state (server-sourced)
  room: RoomUpdate | null;
  snapshot: GameSnapshot | null;
  priv: PrivateView | null;
  result: RoundResult | null;

  toasts: Toast[];

  setIdentity: (p: { token: string; uid: string; profile: Profile }) => void;
  setConnected: (v: boolean) => void;
  applyRoomUpdate: (r: RoomUpdate) => void;
  applySnapshot: (s: GameSnapshot) => void;
  applyPrivate: (p: PrivateView) => void;
  pushMessage: (m: ChatEntry) => void;
  setResult: (r: RoundResult | null) => void;
  setActiveRoom: (roomCode: string, playerId: string) => void;
  clearActiveRoom: () => void;
  toast: (text: string, kind?: Toast["kind"]) => void;
  dismissToast: (id: string) => void;
}

let toastSeq = 0;

export const useGame = create<State>((set, get) => ({
  token: null,
  uid: null,
  profile: null,
  playerId: null,
  roomCode: null,
  connected: false,
  room: null,
  snapshot: null,
  priv: null,
  result: null,
  toasts: [],

  setIdentity: (p) =>
    set({ token: p.token, uid: p.uid, profile: p.profile }),

  setConnected: (v) => set({ connected: v }),

  applyRoomUpdate: (r) => {
    // keep our own playerId reference from server payload if present
    set({ room: r, roomCode: r.code });
  },

  applySnapshot: (s) => {
    // Drop stale result when a new round begins so RESULT never shows the previous crown line.
    if (s.phase === "ROLE_REVEAL" || s.phase === "WAITING_ROOM") {
      set({ snapshot: s, result: null });
    } else {
      set({ snapshot: s });
    }
  },

  applyPrivate: (p) => {
    const mine = p.playerId === get().playerId;
    if (!mine) return;
    set({ priv: p });
  },

  pushMessage: (m) => {
    const room = get().room;
    if (!room) return;
    set({ room: { ...room, messages: [...room.messages, m].slice(-200) } });
  },

  setResult: (r) => set({ result: r }),

  setActiveRoom: (roomCode, playerId) => set({ roomCode, playerId }),

  clearActiveRoom: () => set({ room: null, snapshot: null, priv: null, result: null, roomCode: null, playerId: null }),

  toast: (text, kind = "info") => {
    const id = `t_${Date.now()}_${toastSeq++}`;
    set({ toasts: [...get().toasts, { id, text, kind }] });
    setTimeout(() => get().dismissToast(id), 4200);
  },

  dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}));
