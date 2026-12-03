import dotenv from "dotenv";
import path from "node:path";

// Load monorepo-root .env regardless of cwd (npm workspaces run from apps/server).
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });
dotenv.config(); // also allow apps/server/.env overrides

function num(v: string | undefined, d: number): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
}

export const config = {
  port: num(process.env.PORT, 4000),
  webOrigin: (process.env.WEB_ORIGIN ?? "http://localhost:5173")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  sessionSecret: process.env.SESSION_SECRET ?? "dev-only-change-me-please",
  heartbeatTimeoutMs: 25_000,
  /** If set, server would use Prisma/Postgres. MVP leaves it unset => in-memory. */
  databaseUrl: process.env.DATABASE_URL,
};

export const usingInMemoryStore = !config.databaseUrl;

if (config.sessionSecret === "dev-only-change-me-please") {
  // Loud but non-fatal: reminds devs to set a real secret for any shared deploy.
  console.warn(
    "[ASHEN] WARNING: SESSION_SECRET is the default dev value. Set a strong secret before any real deployment.",
  );
}
