import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { C2S, normalizeAccent, normalizeAvatarId, UI_TERMS } from "@ashen-crown/shared";
import { command } from "../lib/socket";
import { writeRoomCode } from "../lib/storage";
import { useGame } from "../store/gameStore";
import { BrandLogo } from "../components/BrandLogo";
import { scrollIntoViewOnFocus } from "../lib/scrollIntoViewOnFocus";
import { Button, Card, Field, Input, Page } from "../components/ui";

export function JoinRoom() {
  const nav = useNavigate();
  const profile = useGame((s) => s.profile);
  const [code, setCode] = useState("");

  function submit() {
    if (!profile) return;
    const c = code.trim().toUpperCase();
    if (c.length < 5) return useGame.getState().toast("کد اتاق را کامل وارد کنید.", "error");
    const safeProfile = {
      displayName: profile.displayName.trim(),
      avatarId: normalizeAvatarId(profile.avatarId),
      accent: normalizeAccent(profile.accent),
    };
    command(C2S.ROOM_JOIN, { code: c, profile: safeProfile }, (data) => {
      if (data?.code) {
        writeRoomCode(data.code);
        useGame.getState().setActiveRoom(data.code, data.playerId ?? "");
        nav("/lobby");
      }
    });
  }

  return (
    <Page className="mx-auto w-full max-w-md items-center justify-center px-3">
      <Card className="w-full space-y-5">
        <div className="flex flex-col items-center gap-2 text-center">
          <BrandLogo size={56} />
          <h1 className="mt-1 text-2xl font-black">پیوستن به اتاق</h1>
          <p className="text-sm text-muted">کد ۶ رقمی اتاق را از میزبان بگیرید.</p>
        </div>
        <Field label="کد اتاق">
          <Input
            dir="ltr"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="ABC123"
            maxLength={7}
            className="text-center text-2xl tracking-[0.4em] tnum"
            onKeyDown={(e) => e.key === "Enter" && submit()}
            onFocus={scrollIntoViewOnFocus}
          />
        </Field>
        <Button className="w-full" onClick={submit}>
          ورود به اتاق
        </Button>
        <button onClick={() => nav("/menu")} className="focus-ring mx-auto block text-sm text-muted hover:text-text">
          ← بازگشت
        </button>
      </Card>
    </Page>
  );
}
