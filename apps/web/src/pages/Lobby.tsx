import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { C2S, UI_TERMS } from "@ashen-crown/shared";
import { command } from "../lib/socket";
import { clearRoomCode } from "../lib/storage";
import { useGame } from "../store/gameStore";
import { Avatar } from "../components/Avatar";
import { isCapacitorAndroid, PUBLIC_WEB_ORIGIN } from "../lib/capacitorPlatform";
import { scrollIntoViewOnFocus } from "../lib/scrollIntoViewOnFocus";
import { Button, Card, Input, Page } from "../components/ui";

function copyInvite(code: string) {
  // Website keeps window.location.origin. Android APK never copies Capacitor https://localhost.
  const origin = isCapacitorAndroid() ? PUBLIC_WEB_ORIGIN : window.location.origin;
  const url = `${origin}/join?code=${encodeURIComponent(code)}`;
  navigator.clipboard?.writeText(url).then(
    () => useGame.getState().toast("لینک دعوت کپی شد.", "success"),
    () => useGame.getState().toast("کپی ناموفق بود؛ لینک: " + url, "error"),
  );
}

export function Lobby() {
  const nav = useNavigate();
  const room = useGame((s) => s.room);
  const playerId = useGame((s) => s.playerId);
  const snapshot = useGame((s) => s.snapshot);

  // Auto-enter the game board once the host starts.
  useEffect(() => {
    if (room?.status === "IN_GAME" || snapshot?.phase === "ROLE_REVEAL") nav("/game");
  }, [room?.status, snapshot?.phase, nav]);

  if (!room) {
    return (
      <Page className="items-center justify-center">
        <Card className="text-center">
          <p className="mb-3">در اتاقی حضور ندارید.</p>
          <Button onClick={() => nav("/menu")}>بازگشت به منو</Button>
        </Card>
      </Page>
    );
  }

  const isHost = room.hostPlayerId === playerId;
  const me = room.players.find((p) => p.playerId === playerId);
  const readyCount = room.players.filter((p) => p.ready).length;

  return (
    <Page className="gap-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm text-muted">لابی اتاق</div>
          <h1 className="text-2xl font-black">{room.settings.name}</h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="gold-edge rounded-xl bg-surface2 px-4 py-2 text-center">
            <div className="text-xs text-muted">کد اتاق</div>
            <div className="tnum text-2xl font-black tracking-[0.3em] text-gold" dir="ltr">
              {room.code}
            </div>
          </div>
          <Button variant="subtle" onClick={() => copyInvite(room.code)}>
            کپی لینک دعوت
          </Button>
        </div>
      </header>

      <div className="grid flex-1 gap-4 lg:grid-cols-[1fr_340px]">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">بازیکنان ({room.players.length}/{room.capacity})</h2>
            <span className="text-sm text-muted">{readyCount} آماده</span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {room.players.map((p) => (
              <div key={p.playerId} className="gold-edge flex flex-col items-center gap-1 rounded-xl bg-surface2/50 p-3">
                <Avatar avatarId={p.avatarId} accent={p.accent} size={52} active={p.ready} offline={p.connection === "OFFLINE"} crown={p.isHost} />
                <div className="w-full truncate text-center text-sm" title={p.displayName}>{p.displayName}</div>
                <div className="text-xs">
                  {p.ready ? <span className="text-gold">آماده ✓</span> : <span className="text-muted">در انتظار…</span>}
                </div>
              </div>
            ))}
            {Array.from({ length: Math.max(0, room.capacity - room.players.length) }).map((_, i) => (
              <div key={`seat_${i}`} className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-white/10 text-muted">
                <span className="text-2xl">＋</span>
                <span className="text-xs">جای خالی</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              variant={me?.ready ? "subtle" : "primary"}
              onClick={() => command(C2S.ROOM_READY, { ready: !me?.ready })}
            >
              {me?.ready ? "لغو آمادگی" : "آماده‌ام"}
            </Button>
            {isHost && (
              <Button
                variant="gold"
                disabled={!room.canStart}
                onClick={() => command(C2S.GAME_START, { nextRound: false }, () => nav("/game"))}
                title={room.canStart ? "" : "حداقل ۴ بازیکن و همه آماده لازم است"}
              >
                شروع بازی
              </Button>
            )}
            <Button variant="danger" onClick={() => command(C2S.ROOM_LEAVE, {}, () => { clearRoomCode(); nav("/menu"); })}>
              خروج از اتاق
            </Button>
            {!room.canStart && (
              <span className="text-sm text-danger">برای شروع: حداقل ۴ بازیکن حاضر و همه (به‌جز میزبان) آماده.</span>
            )}
          </div>
        </Card>

        <ChatPanel />
      </div>
    </Page>
  );
}

function ChatPanel() {
  const room = useGame((s) => s.room);
  const playerId = useGame((s) => s.playerId);
  const [text, setText] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const messages = useMemo(() => room?.messages ?? [], [room?.messages]);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages.length]);

  function send() {
    const t = text.trim();
    if (!t) return;
    command(C2S.CHAT_SEND, { text: t });
    setText("");
  }

  return (
    <Card className="flex h-full flex-col gap-2">
      <h2 className="font-bold">گفت‌وگو</h2>
      <div ref={listRef} className="flex-1 space-y-2 overflow-y-auto rounded-xl bg-surface2/40 p-2" style={{ minHeight: 200 }}>
        {messages.length === 0 && <div className="p-2 text-sm text-muted">هنوز پیامی نیست.</div>}
        {messages.map((m) => (
          <div key={m.id} className={"text-sm " + (m.playerId === playerId ? "text-left" : "text-right")}>
            <span className="text-gold">{m.displayName}: </span>
            <span className="text-text">{m.text}</span>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          onFocus={scrollIntoViewOnFocus}
          placeholder="پیام…"
        />
        <Button variant="subtle" onClick={send}>ارسال</Button>
      </div>
    </Card>
  );
}
