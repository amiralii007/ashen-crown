import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { C2S, normalizeAccent, normalizeAvatarId, UI_TERMS } from "@ashen-crown/shared";
import { command } from "../lib/socket";
import { writeRoomCode } from "../lib/storage";
import { useGame } from "../store/gameStore";
import { BrandLogo } from "../components/BrandLogo";
import { scrollIntoViewOnFocus } from "../lib/scrollIntoViewOnFocus";
import { Button, Card, Field, Input, Page } from "../components/ui";

function normalizeCode(raw: string | null | undefined): string {
  return (raw ?? "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 7);
}

export function JoinRoom() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const profile = useGame((s) => s.profile);
  const connected = useGame((s) => s.connected);
  const codeFromUrl = normalizeCode(params.get("code"));
  const [code, setCode] = useState(codeFromUrl);
  const [busy, setBusy] = useState(false);
  const autoTried = useRef(false);

  useEffect(() => {
    if (codeFromUrl) setCode(codeFromUrl);
  }, [codeFromUrl]);

  function joinWith(c: string) {
    if (!profile || busy) return;
    const normalized = normalizeCode(c);
    if (normalized.length < 5) {
      useGame.getState().toast("کد اتاق را کامل وارد کنید.", "error");
      return;
    }
    const safeProfile = {
      displayName: profile.displayName.trim(),
      avatarId: normalizeAvatarId(profile.avatarId),
      accent: normalizeAccent(profile.accent),
    };
    setBusy(true);
    command(C2S.ROOM_JOIN, { code: normalized, profile: safeProfile }, (data) => {
      setBusy(false);
      if (data?.code) {
        writeRoomCode(data.code);
        useGame.getState().setActiveRoom(data.code, data.playerId ?? "");
        nav("/lobby");
      }
    });
  }

  // Invite link `/join?code=XXXX` should land in the lobby once the socket is up.
  useEffect(() => {
    if (!codeFromUrl || !profile || !connected || autoTried.current || busy) return;
    autoTried.current = true;
    joinWith(codeFromUrl);
  }, [codeFromUrl, profile, connected]); // joinWith reads latest profile/busy via closure on intent

  return (
    <Page className="mx-auto w-full max-w-md items-center justify-center px-3">
      <Card className="w-full space-y-5">
        <div className="flex flex-col items-center gap-2 text-center">
          <BrandLogo size={56} />
          <h1 className="mt-1 text-2xl font-black">{UI_TERMS.joinRoom}</h1>
          <p className="text-sm text-muted">
            {codeFromUrl
              ? "مُهر دعوت خوانده شد؛ در حال پیوستن به مجمع…"
              : "کد اتاق را از میزبان بگیرید یا لینک دعوت را باز کنید."}
          </p>
        </div>
        <Field label="کد اتاق">
          <Input
            dir="ltr"
            value={code}
            onChange={(e) => setCode(normalizeCode(e.target.value))}
            placeholder="ABC123"
            maxLength={7}
            className="text-center text-2xl tracking-[0.4em] tnum"
            onKeyDown={(e) => e.key === "Enter" && joinWith(code)}
            onFocus={scrollIntoViewOnFocus}
          />
        </Field>
        <Button className="w-full" disabled={busy} onClick={() => joinWith(code)}>
          {busy ? "در حال ورود…" : "ورود به اتاق"}
        </Button>
        <button onClick={() => nav("/menu")} className="focus-ring mx-auto block text-sm text-muted hover:text-text">
          ← بازگشت
        </button>
      </Card>
    </Page>
  );
}
