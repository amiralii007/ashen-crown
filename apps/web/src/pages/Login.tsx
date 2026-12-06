import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { PRODUCT, UI_TERMS } from "@ashen-crown/shared";
import { createSession } from "../lib/api";
import { writeIdentityRaw } from "../lib/storage";
import { useGame } from "../store/gameStore";
import { ProfileEditor, type ProfileDraft } from "../components/ProfileEditor";
import { BrandLogo } from "../components/BrandLogo";
import { Card, Page } from "../components/ui";

function safeReturnPath(from: unknown): string {
  if (typeof from !== "string" || !from.startsWith("/") || from.startsWith("//")) return "/menu";
  return from;
}

export function Login() {
  const nav = useNavigate();
  const loc = useLocation();
  const setIdentity = useGame((s) => s.setIdentity);
  const toast = useGame((s) => s.toast);
  const [busy, setBusy] = useState(false);
  const returnTo = safeReturnPath((loc.state as { from?: string } | null)?.from);

  async function submit(draft: ProfileDraft) {
    setBusy(true);
    const res = await createSession(draft);
    setBusy(false);
    if (!res.ok || !res.token || !res.uid) return toast("اتصال به سرور برقرار نشد.", "error");
    writeIdentityRaw(JSON.stringify({ token: res.token, uid: res.uid, profile: draft }));
    setIdentity({ token: res.token, uid: res.uid, profile: draft });
    toast("پروندهٔ عضو آماده شد.", "success");
    nav(returnTo);
  }

  return (
    <Page className="items-center justify-center">
      <Card className="w-full max-w-lg space-y-5 animate-fadeUp">
        <div className="text-center">
          <BrandLogo size={56} className="justify-center" />
          <div className="mt-3 font-display text-4xl brand-mark">{PRODUCT.nameFa}</div>
          <h1 className="mt-1 text-2xl font-black">{UI_TERMS.login}</h1>
          <p className="mt-1 text-sm leading-6 text-muted">
            بدون ثبت‌نام وارد کاخ شوید. نام، نشان و رنگ را برگزینید — بعداً از منو قابل ویرایش است.
          </p>
        </div>
        <ProfileEditor submitLabel={UI_TERMS.startGame} busy={busy} onSubmit={submit} />
      </Card>
    </Page>
  );
}
