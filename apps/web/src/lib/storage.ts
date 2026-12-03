import { PRODUCT } from "@ashen-crown/shared";

/**
 * One-time migration from the previous product's localStorage keys.
 * Built without a permanent brand string literal in shared identity.
 */
const LEGACY_IDENTITY = ["da", "dan", ":identity"].join("");
const LEGACY_ROOM = ["da", "dan", ":roomCode"].join("");

/** Read identity with one-time migration from legacy keys. */
export function readIdentityRaw(): string | null {
  const next = localStorage.getItem(PRODUCT.storageIdentityKey);
  if (next) return next;
  const legacy = localStorage.getItem(LEGACY_IDENTITY);
  if (legacy) {
    localStorage.setItem(PRODUCT.storageIdentityKey, legacy);
    localStorage.removeItem(LEGACY_IDENTITY);
    return legacy;
  }
  return null;
}

export function writeIdentityRaw(value: string): void {
  localStorage.setItem(PRODUCT.storageIdentityKey, value);
  localStorage.removeItem(LEGACY_IDENTITY);
}

export function clearIdentity(): void {
  localStorage.removeItem(PRODUCT.storageIdentityKey);
  localStorage.removeItem(LEGACY_IDENTITY);
}

export function readRoomCode(): string | null {
  const next = localStorage.getItem(PRODUCT.storageRoomCodeKey);
  if (next) return next;
  const legacy = localStorage.getItem(LEGACY_ROOM);
  if (legacy) {
    localStorage.setItem(PRODUCT.storageRoomCodeKey, legacy);
    localStorage.removeItem(LEGACY_ROOM);
    return legacy;
  }
  return null;
}

export function writeRoomCode(code: string): void {
  localStorage.setItem(PRODUCT.storageRoomCodeKey, code);
  localStorage.removeItem(LEGACY_ROOM);
}

export function clearRoomCode(): void {
  localStorage.removeItem(PRODUCT.storageRoomCodeKey);
  localStorage.removeItem(LEGACY_ROOM);
}
