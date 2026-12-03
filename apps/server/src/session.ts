import crypto from "node:crypto";
import { config } from "./config";

/**
 * Guest session identity (spec §5 page 2).
 * A signed, opaque token — NOT just a display name — represents the player.
 * Format: base64url(payload).base64url(hmac). Payload is { uid, iat }.
 */

interface TokenPayload {
  uid: string;
  iat: number;
}

function sign(data: string): string {
  return crypto.createHmac("sha256", config.sessionSecret).update(data).digest("base64url");
}

function newUserId(): string {
  return "u_" + crypto.randomBytes(12).toString("hex");
}

export function createToken(uid?: string): { uid: string; token: string } {
  const payload: TokenPayload = { uid: uid ?? newUserId(), iat: Date.now() };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = sign(body);
  return { uid: payload.uid, token: `${body}.${sig}` };
}

export function verifyToken(token: string | undefined | null): string | null {
  if (!token || typeof token !== "string") return null;
  const dot = token.lastIndexOf(".");
  if (dot <= 0) return null;
  const body = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = sign(body);
  // constant-time compare
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as TokenPayload;
    if (typeof payload.uid !== "string") return null;
    return payload.uid;
  } catch {
    return null;
  }
}
