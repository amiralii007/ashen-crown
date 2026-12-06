import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import express from "express";
import cors from "cors";
import { Server } from "socket.io";
import { config } from "./config";
import { store } from "./store/memoryStore";
import { RoomManager } from "./roomManager";
import { SocketEmitter, registerSocketHandlers } from "./socket";
import { createToken, verifyToken } from "./session";
import { createProfileSchema } from "@ashen-crown/shared";
import { pickWord } from "./content/words";

const app = express();
const corsOrigin = (
  origin: string | undefined,
  cb: (err: Error | null, allow?: boolean | string) => void,
) => {
  // Same-origin / non-browser / Capacitor may omit Origin on some requests.
  if (!origin) return cb(null, true);
  if (config.webOrigin.includes(origin)) return cb(null, origin);
  return cb(null, false);
};
app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(express.json({ limit: "32kb" }));

app.get("/health", (_req, res) => res.json({ ok: true, service: "ashen-crown-server", time: Date.now() }));

// Guest session creation (spec §5 page 2): returns an opaque signed identity token.
app.post("/api/session", (req, res) => {
  const parsed = createProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ ok: false, error: "INVALID_INPUT" });
  }
  const existing = req.header("authorization")?.replace("Bearer ", "");
  const uid = existing ? verifyToken(existing) ?? undefined : undefined;
  const { uid: finalUid, token } = createToken(uid);
  return res.json({ ok: true, uid: finalUid, token, profile: parsed.data });
});

// Production: serve the Vite SPA from the same process (Docker / ashgames.ir).
const webDist = process.env.WEB_DIST
  ? path.resolve(process.env.WEB_DIST)
  : path.resolve(__dirname, "../../web/dist");
const spaIndex = path.join(webDist, "index.html");
const servingSpa = fs.existsSync(spaIndex);

if (servingSpa) {
  app.use(
    express.static(webDist, {
      index: false,
      maxAge: process.env.NODE_ENV === "production" ? "1h" : 0,
      setHeaders(res, filePath) {
        if (filePath.endsWith("index.html") || filePath.endsWith("robots.txt") || filePath.endsWith("sitemap.xml")) {
          res.setHeader("Cache-Control", "no-cache");
        }
      },
    }),
  );
  app.get("*", (req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    if (req.path.startsWith("/api") || req.path.startsWith("/socket.io") || req.path === "/health") {
      return next();
    }
    res.sendFile(spaIndex);
  });
}

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: config.webOrigin, credentials: true },
  serveClient: false,
});

const emit = new SocketEmitter(io);
const mgr = new RoomManager(store, emit);

// Wire the content module into the manager without coupling the two.
mgr.wordPicker = (room, category, manual) => {
  if (manual) {
    const word = manual.trim().slice(0, 40);
    if (!word) return null;
    return { wordId: `manual_${Buffer.from(word).toString("hex").slice(0, 10)}`, word };
  }
  const used = new Set(room.usedWordIds);
  const c = pickWord(category, room.settings.difficulty, used);
  if (!c) return null;
  return { wordId: c.id, word: c.word };
};

registerSocketHandlers(io, mgr, store);

// Bind 0.0.0.0 so Docker port publish can reach the process.
server.listen(config.port, "0.0.0.0", () => {
  console.log(`[ASHEN] server on http://0.0.0.0:${config.port}`);
  console.log(`[ASHEN] allowed web origins: ${config.webOrigin.join(", ")}`);
  console.log(`[ASHEN] store: ${config.databaseUrl ? "Prisma/Postgres" : "IN-MEMORY (authoritative for MVP)"}`);
  console.log(`[ASHEN] spa: ${servingSpa ? webDist : "not found (API-only mode)"}`);
});
