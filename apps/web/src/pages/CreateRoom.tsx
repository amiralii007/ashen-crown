import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { WORD_CATEGORIES, normalizeAccent, normalizeAvatarId, C2S, PRODUCT, UI_TERMS } from "@ashen-crown/shared";
import type { RoomSettings } from "@ashen-crown/shared";
import { command } from "../lib/socket";
import { writeIdentityRaw, writeRoomCode } from "../lib/storage";
import { useGame } from "../store/gameStore";
import { scrollIntoViewOnFocus } from "../lib/scrollIntoViewOnFocus";
import { Button, Card, Field, Input, Page } from "../components/ui";

export function CreateRoom() {
  const nav = useNavigate();
  const profile = useGame((s) => s.profile);
  const toast = useGame((s) => s.toast);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    name: PRODUCT.defaultRoomNameFa as string,
    maxPlayers: 6,
    visibility: "PUBLIC" as "PUBLIC" | "PRIVATE",
    questionDurationMin: 5,
    votingDurationSec: 60,
    allowVoting: true,
    allowScoring: false,
    difficulty: "EASY" as "EASY" | "MEDIUM" | "HARD",
    categories: [WORD_CATEGORIES[0]] as string[],
  });

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  function submit() {
    if (!profile) {
      toast("ابتدا پروفایل بسازید.", "error");
      nav("/login");
      return;
    }
    if (form.categories.length === 0) {
      toast("حداقل یک موضوع انتخاب کنید.", "error");
      return;
    }
    setBusy(true);
    // Normalize legacy accents/avatars so server zod validation accepts the profile.
    const safeProfile = {
      displayName: profile.displayName.trim(),
      avatarId: normalizeAvatarId(profile.avatarId),
      accent: normalizeAccent(profile.accent),
    };
    const settings: Partial<RoomSettings> = {
      name: form.name.trim() || "تالار اسرار",
      maxPlayers: form.maxPlayers,
      visibility: form.visibility,
      questionDurationSec: Math.max(60, form.questionDurationMin * 60),
      votingDurationSec: form.votingDurationSec,
      accusationDurationSec: 60,
      allowVoting: form.allowVoting,
      allowScoring: form.allowScoring,
      allowSpectators: false,
      categories: form.categories,
      difficulty: form.difficulty,
    };
    if (!useGame.getState().connected) {
      setBusy(false);
      toast("اتصال به سرور برقرار نیست.", "error");
      return;
    }
    command(C2S.ROOM_CREATE, { profile: safeProfile, settings }, (data) => {
      setBusy(false);
      if (data?.code) {
        writeRoomCode(data.code);
        useGame.getState().setActiveRoom(data.code, data.playerId ?? "");
        // Also persist normalized profile locally.
        const id = useGame.getState();
        if (id.token && id.uid) {
          const next = { token: id.token, uid: id.uid, profile: safeProfile };
          writeIdentityRaw(JSON.stringify(next));
          id.setIdentity(next);
        }
        nav("/lobby");
      }
    });
  }

  return (
    <Page className="mx-auto w-full max-w-lg gap-4 px-3 sm:px-6">
      <BackBar />
      <Card className="mx-auto w-full space-y-4 p-4 sm:p-5">
        <h1 className="text-center text-xl font-black sm:text-2xl">{UI_TERMS.createRoom}</h1>

        <Field label="نام اتاق">
          <Input
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            maxLength={30}
            onFocus={scrollIntoViewOnFocus}
          />
        </Field>

        <Field label={`تعداد بازیکنان: ${form.maxPlayers}`}>
          <input
            type="range"
            min={4}
            max={8}
            value={form.maxPlayers}
            onChange={(e) => set("maxPlayers", Number(e.target.value))}
            className="w-full accent-gold"
          />
        </Field>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="نوع اتاق">
            <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
              {(["PUBLIC", "PRIVATE"] as const).map((v) => (
                <Chip key={v} active={form.visibility === v} onClick={() => set("visibility", v)}>
                  {v === "PUBLIC" ? "عمومی" : "خصوصی"}
                </Chip>
              ))}
            </div>
          </Field>
          <Field label="سطح دشواری">
            <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
              {(["EASY", "MEDIUM", "HARD"] as const).map((v) => (
                <Chip key={v} active={form.difficulty === v} onClick={() => set("difficulty", v)}>
                  {v === "EASY" ? "آسان" : v === "MEDIUM" ? "متوسط" : "سخت"}
                </Chip>
              ))}
            </div>
          </Field>
        </div>

        <Field label={`زمان مرحلهٔ پرسش: ${form.questionDurationMin} دقیقه`}>
          <input
            type="range"
            min={1}
            max={20}
            value={form.questionDurationMin}
            onChange={(e) => set("questionDurationMin", Number(e.target.value))}
            className="w-full accent-gold"
          />
        </Field>

        <Field label="دسته‌بندی موضوعات">
          <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
            {WORD_CATEGORIES.map((c) => {
              const on = form.categories.includes(c);
              return (
                <Chip
                  key={c}
                  active={on}
                  onClick={() =>
                    set(
                      "categories",
                      on ? form.categories.filter((x) => x !== c) : [...form.categories, c],
                    )
                  }
                >
                  {c}
                </Chip>
              );
            })}
          </div>
        </Field>

        <div className="flex flex-col items-center gap-3 text-sm sm:flex-row sm:flex-wrap sm:justify-between">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.allowVoting}
              onChange={(e) => set("allowVoting", e.target.checked)}
              className="accent-gold"
            />
            رأی‌گیری فعال
          </label>
          <label className="flex items-center gap-2 text-muted">
            <input
              type="checkbox"
              checked={form.allowScoring}
              onChange={(e) => set("allowScoring", e.target.checked)}
              className="accent-gold"
            />
            امتیازدهی (آزمایشی)
          </label>
        </div>

        <Button className="w-full" disabled={busy} onClick={submit}>
          {busy ? "در حال ساخت…" : "ساخت اتاق و ورود به لابی"}
        </Button>
      </Card>
    </Page>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "focus-ring rounded-xl px-3 py-1.5 text-sm ring-1 transition " +
        (active ? "bg-gold/20 text-gold ring-gold/50" : "bg-surface2/50 text-muted ring-white/10 hover:bg-surface2")
      }
    >
      {children}
    </button>
  );
}

function BackBar() {
  const nav = useNavigate();
  return (
    <button
      type="button"
      onClick={() => nav("/menu")}
      className="focus-ring mx-auto block w-fit rounded-lg px-2 py-1 text-sm text-muted hover:text-text sm:mx-0"
    >
      ← بازگشت به منو
    </button>
  );
}
