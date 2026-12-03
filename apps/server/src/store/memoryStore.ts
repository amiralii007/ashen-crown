import type { Store, Room } from "./models";

/**
 * Authoritative IN-MEMORY store (default for MVP).
 * Behind the `Store` interface so a Prisma/Postgres implementation can be
 * dropped in without touching the game logic. See prisma/schema.prisma + README.
 */
export class MemoryStore implements Store {
  private rooms = new Map<string, Room>();
  private userRooms = new Map<string, Set<string>>();

  createRoom(room: Room): void {
    this.rooms.set(room.code, room);
  }
  getRoomByCode(code: string): Room | undefined {
    return this.rooms.get(code.toUpperCase());
  }
  deleteRoom(code: string): void {
    const room = this.rooms.get(code.toUpperCase());
    if (room) {
      for (const p of Object.values(room.players)) {
        this.removeMembership(p.userId, room.code);
      }
    }
    this.rooms.delete(code.toUpperCase());
  }
  addMembership(userId: string, code: string): void {
    const set = this.userRooms.get(userId) ?? new Set<string>();
    set.add(code.toUpperCase());
    this.userRooms.set(userId, set);
  }
  removeMembership(userId: string, code: string): void {
    this.userRooms.get(userId)?.delete(code.toUpperCase());
  }
  getRoomsForUser(userId: string): Room[] {
    const codes = this.userRooms.get(userId);
    if (!codes) return [];
    const out: Room[] = [];
    for (const c of codes) {
      const r = this.rooms.get(c);
      if (r) out.push(r);
    }
    return out;
  }
  listRooms(): Room[] {
    return [...this.rooms.values()];
  }
}

export const store: Store = new MemoryStore();
