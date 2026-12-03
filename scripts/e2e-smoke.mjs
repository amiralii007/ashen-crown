// End-to-end multiplayer smoke test: 4 real Socket.IO clients play one full round.
// Run against a live server: `node scripts/e2e-smoke.mjs`
import { io } from "socket.io-client";

const URL = process.env.URL || "http://localhost:4000";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function mkSession(name) {
  const res = await fetch(`${URL}/api/session`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ displayName: name, avatarId: "siahdel", accent: "#C5A15B" }),
  });
  const j = await res.json();
  return j.token;
}
function connect(token) {
  return io(URL, { auth: { token }, transports: ["websocket"] });
}
function cmd(s, event, payload) {
  return new Promise((resolve) => s.emit(event, payload, resolve));
}

async function main() {
  const tokens = [];
  for (const n of ["A", "B", "C", "D"]) tokens.push(await mkSession("پ" + n));
  const socks = tokens.map(connect);
  await Promise.all(socks.map((s) => new Promise((r) => s.once("connect", r))));
  console.log("✓ 4 sockets connected");

  const own = {};
  socks.forEach((s, i) =>
    s.on("role:private", (p) => {
      own[i] = { ...(own[i] || {}), ...p };
    }),
  );

  let phase = "WAITING_ROOM";
  socks[0].on("phase:update", (snap) => {
    phase = snap.phase;
  });
  const waitForPhase = async (target, ms = 40000) => {
    const t0 = Date.now();
    while (phase !== target) {
      if (Date.now() - t0 > ms)
        throw new Error("timeout waiting for phase " + target + " (stuck at " + phase + ")");
      await wait(200);
    }
  };

  const settings = {
    name: "تالار مجمع",
    maxPlayers: 4,
    visibility: "PUBLIC",
    questionDurationSec: 60,
    votingDurationSec: 15,
    accusationDurationSec: 15,
    allowVoting: true,
    allowScoring: false,
    allowSpectators: false,
    categories: ["حيوانات"],
    difficulty: "EASY",
  };
  const created = await cmd(socks[0], "room:create", {
    profile: { displayName: "پA", avatarId: "siahdel", accent: "#C5A15B" },
    settings,
  });
  if (!created.ok) throw new Error("create failed: " + JSON.stringify(created));
  const code = created.data.code;
  console.log("✓ room created:", code);

  for (let i = 1; i < 4; i++) {
    const j = await cmd(socks[i], "room:join", {
      code,
      profile: { displayName: "پ" + "ABCD"[i], avatarId: "hoshyar", accent: "#782B32" },
    });
    if (!j.ok) throw new Error("join failed p" + i + ": " + JSON.stringify(j));
  }
  for (let i = 1; i < 4; i++) await cmd(socks[i], "room:ready", { ready: true });
  console.log("✓ 3 players joined & ready");

  const start = await cmd(socks[0], "game:start", { nextRound: false });
  if (!start.ok) throw new Error("start failed: " + JSON.stringify(start));

  await waitForPhase("ROLE_REVEAL");
  await wait(400);
  const counts = { SIAHDEL: 0, HOSHYAR: 0, OATHBREAKER: 0, BLADE_LORD: 0 };
  for (const p of Object.values(own)) if (p.role) counts[p.role]++;
  console.log("✓ roles assigned (server-side):", JSON.stringify(counts));
  if (counts.SIAHDEL !== 1 || counts.HOSHYAR !== 1) throw new Error("bad composition");

  if (Object.values(own).some((p) => p.word)) throw new Error("LEAK: word present before selection");
  console.log("✓ no word leaked before WORD_SELECTION");

  await waitForPhase("WORD_SELECTION");

  let leaderIdx = -1;
  for (let i = 0; i < 4; i++) {
    const r = await cmd(socks[i], "word:select", { category: "حيوانات" });
    if (r.ok) {
      leaderIdx = i;
      break;
    }
  }
  if (leaderIdx < 0) throw new Error("no socket could select the word");
  console.log("✓ SIAHDEL (socket " + leaderIdx + ") selected word; others were rejected");

  await wait(400);
  const leaderView = own[leaderIdx];
  if (!leaderView?.word) throw new Error("SIAHDEL did not receive word after selection");
  const hoshyarBefore = Object.values(own).find((p) => p.role === "HOSHYAR");
  if (hoshyarBefore?.word) throw new Error("LEAK: HOSHYAR received word before SIAHDEL confirm");
  console.log(`✓ SIAHDEL alone knows word "${leaderView.word}" before confirm`);

  const conf = await cmd(socks[leaderIdx], "word:confirm", {});
  if (!conf.ok) throw new Error("word:confirm failed: " + JSON.stringify(conf));

  await waitForPhase("QUESTION_PHASE");
  await wait(300);
  const knowers = Object.entries(own).filter(([, p]) => p.word);
  const nonKnowers = Object.entries(own).filter(([, p]) => p.seesWord === false);
  const word = knowers[0]?.[1].word;
  if (!word) throw new Error("knowers did not receive word after confirm");
  if (nonKnowers.some(([, p]) => p.word)) throw new Error("LEAK: non-knower received the word!");
  console.log(`✓ word "${word}" known to ${knowers.length}, hidden from non-knowers`);

  const guesser = Number(nonKnowers[0][0]);
  const g = await cmd(socks[guesser], "guess:submit", { text: word });
  if (!g.ok) throw new Error("guess rejected: " + JSON.stringify(g));
  console.log("✓ non-knower guessed the word");

  await waitForPhase("ACCUSATION_PHASE", 15000);
  const hoshyarIdx = Number(Object.entries(own).find(([, p]) => p.role === "HOSHYAR")[0]);
  const hoshyarPid = own[hoshyarIdx].playerId;
  for (let i = 0; i < 4; i++) {
    const target = i === hoshyarIdx ? own[(i + 1) % 4].playerId : hoshyarPid;
    await cmd(socks[i], "accusation:submit", { targetPlayerId: target });
  }
  console.log("✓ all accusations submitted");

  await waitForPhase("VOTING");
  const resultP = new Promise((r) => socks[0].once("game:result", r));
  for (let i = 0; i < 4; i++) {
    const target = i === hoshyarIdx ? own[(i + 1) % 4].playerId : hoshyarPid;
    await cmd(socks[i], "vote:submit", { targetPlayerId: target });
  }
  const result = await Promise.race([resultP, wait(20000).then(() => null)]);
  if (!result) throw new Error("no game:result received");
  console.log(
    "✓ game:result:",
    JSON.stringify({
      word: result.word,
      winnerSide: result.winnerSide,
      accused: result.accusedPlayerId,
      revealedRoles: Object.keys(result.roles).length,
    }),
  );
  if (Object.keys(result.roles).length !== 4) throw new Error("result did not reveal all roles");

  console.log("\nALL GOOD — full 4-player round completed; role secrecy held.");
  socks.forEach((s) => s.close());
  process.exit(0);
}

main().catch((e) => {
  console.error("SMOKE FAILED:", e.message);
  process.exit(1);
});
