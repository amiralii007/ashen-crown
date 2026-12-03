import { z } from "zod";
import { AVATAR_IDS, ACCENT_COLORS } from "./avatars";

/** Reusable scalar validators. */
const displayName = z
  .string()
  .trim()
  .min(2, "نام باید حداقل ۲ نویسه داشته باشد")
  .max(20, "نام نباید بیشتر از ۲۰ نویسه باشد")
  // Allow Persian/Arabic letters, latin, digits, space, and a few safe marks.
  .regex(/^[\p{L}\p{N} _.\-]+$/u, "نام شامل نویسهٔ مجاز نیست");

const roomCode = z.string().trim().toUpperCase().regex(/^[A-Z0-9]{5,7}$/, "کد اتاق نامعتبر است");

const accent = z.enum([
  ACCENT_COLORS[0],
  ACCENT_COLORS[1],
  ACCENT_COLORS[2],
  ACCENT_COLORS[3],
  ACCENT_COLORS[4],
  ACCENT_COLORS[5],
] as [string, ...string[]]);

export const createProfileSchema = z.object({
  displayName,
  avatarId: z.enum(AVATAR_IDS as unknown as [string, ...string[]]),
  accent,
});
export type CreateProfileInput = z.infer<typeof createProfileSchema>;

export const createRoomSchema = z
  .object({
    name: z.string().trim().min(1).max(30),
    maxPlayers: z.number().int().min(4).max(8),
    visibility: z.enum(["PUBLIC", "PRIVATE"]),
    questionDurationSec: z.number().int().min(30).max(1200),
    votingDurationSec: z.number().int().min(15).max(300),
    accusationDurationSec: z.number().int().min(15).max(300),
    allowVoting: z.boolean(),
    allowScoring: z.boolean(),
    allowSpectators: z.boolean(),
    categories: z.array(z.string().trim().min(1).max(40)).min(1).max(20),
    difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
  })
  .strict();
export type CreateRoomInput = z.infer<typeof createRoomSchema>;

export const joinRoomSchema = z.object({ code: roomCode });
export const updateSettingsSchema = createRoomSchema.partial().strict();

export const readySchema = z.object({ ready: z.boolean() });

export const wordSelectSchema = z
  .object({
    category: z.string().trim().min(1).max(40),
    // Manual word choice is optional; random is the fallback (spec §7).
    word: z.string().trim().min(1).max(40).optional(),
  })
  .strict();

export const questionSchema = z.object({
  text: z.string().trim().min(1).max(200),
});

export const guessSchema = z.object({
  text: z.string().trim().min(1).max(40),
});

export const chatSchema = z.object({
  text: z.string().trim().min(1).max(200),
});

export const accusationSchema = z.object({
  targetPlayerId: z.string().min(1),
  reason: z.string().trim().max(120).optional(),
});

export const voteSchema = z.object({
  targetPlayerId: z.string().min(1),
});

/** BLADE_LORD breaks the seal and names who they think is HOSHYAR. */
export const sealBreakSchema = z.object({
  targetPlayerId: z.string().min(1),
});
