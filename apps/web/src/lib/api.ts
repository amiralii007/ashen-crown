import { SERVER_URL } from "./config";
import type { AvatarId } from "@ashen-crown/shared";

export interface SessionResult {
  ok: boolean;
  uid?: string;
  token?: string;
}

export async function createSession(
  profile: {
    displayName: string;
    avatarId: AvatarId;
    accent: string;
  },
  existingToken?: string | null,
): Promise<SessionResult> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (existingToken) headers.Authorization = `Bearer ${existingToken}`;
  const res = await fetch(`${SERVER_URL}/api/session`, {
    method: "POST",
    headers,
    body: JSON.stringify(profile),
  });
  if (!res.ok) return { ok: false };
  const json = (await res.json()) as { ok: boolean; uid: string; token: string };
  return { ok: json.ok, uid: json.uid, token: json.token };
}
