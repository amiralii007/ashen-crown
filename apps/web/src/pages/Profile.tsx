import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { UI_TERMS } from "@ashen-crown/shared";
import { createSession } from "../lib/api";
import { writeIdentityRaw } from "../lib/storage";
import { useGame } from "../store/gameStore";
import { ProfileEditor, type ProfileDraft } from "../components/ProfileEditor";
import { Button, Card, Page } from "../components/ui";

export function Profile() {
  const nav = useNavigate();
  const profile = useGame((s) => s.profile);
  const token = useGame((s) => s.token);
  const uid = useGame((s) => s.uid);
  const setIdentity = useGame((s) => s.setIdentity);
  const toast = useGame((s) => s.toast);
  const [busy, setBusy] = useState(false);

  if (!profile || !token || !uid) {
    return (
      <Page className="items-center justify-center">
        <Card className="max-w-sm space-y-3 text-center">
          <p className="text-muted">ابتدا وارد شوید.</p>
          <Button onClick={() => nav("/login")}>ورود</Button>
        </Card>
      </Page>
    );
  }

  async function submit(draft: ProfileDraft) {
    setBusy(true);
    const res = await createSession(draft, token!);
    setBusy(false);
    if (!res.ok || !res.token || !res.uid) return toast("ذخیرهٔ پروفایل ناموفق بود.", "error");
    const next = { token: res.token, uid: res.uid, profile: draft };
    writeIdentityRaw(JSON.stringify(next));
    setIdentity(next);
    toast("پروندهٔ عضو به‌روز شد.", "success");
    nav("/menu");
  }

  return (
    <Page className="items-center justify-center">
      <Card className="w-full max-w-lg space-y-5 animate-fadeUp">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black">{UI_TERMS.profile}</h1>
            <p className="mt-1 text-sm text-muted">نام، آواتار و رنگ قاب را عوض کنید.</p>
          </div>
          <Button variant="ghost" className="px-3 py-2 text-sm" onClick={() => nav("/menu")}>
            بازگشت
          </Button>
        </div>
        <ProfileEditor
          initial={profile}
          submitLabel="ذخیره تغییرات"
          busy={busy}
          onSubmit={submit}
          onCancel={() => nav("/menu")}
        />
      </Card>
    </Page>
  );
}
