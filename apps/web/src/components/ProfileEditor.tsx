import { useMemo, useState } from "react";
import {
  AVATAR_IDS,
  AVATAR_LABEL_FA,
  ACCENT_COLORS,
  ACCENT_LABEL_FA,
  DEFAULT_AVATAR,
  normalizeAccent,
  type AvatarId,
} from "@ashen-crown/shared";
import { AvatarArt } from "./AvatarArt";
import { ProfileCard } from "./ProfileCard";
import { Button, Field, Input } from "./ui";

export interface ProfileDraft {
  displayName: string;
  avatarId: AvatarId;
  accent: string;
}

export function ProfileEditor({
  initial,
  submitLabel,
  busy,
  onSubmit,
  onCancel,
}: {
  initial?: Partial<ProfileDraft>;
  submitLabel: string;
  busy?: boolean;
  onSubmit: (draft: ProfileDraft) => void | Promise<void>;
  onCancel?: () => void;
}) {
  const [name, setName] = useState(initial?.displayName ?? "");
  const [avatar, setAvatar] = useState<AvatarId>(initial?.avatarId ?? DEFAULT_AVATAR);
  const [accent, setAccent] = useState<string>(() => normalizeAccent(initial?.accent));

  const err = useMemo(() => validateName(name), [name]);
  const draft: ProfileDraft = { displayName: name.trim(), avatarId: avatar, accent };

  return (
    <div className="space-y-6">
      <ProfileCard displayName={name} avatarId={avatar} accent={accent} large subtitle="پیش‌نمایش زنده پروفایل" />

      <Field label="نام نمایشی" hint="۲ تا ۲۰ نویسه؛ فارسی یا انگلیسی، رقم و فاصله.">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="مثلاً: کاوه"
          maxLength={24}
          autoFocus
          onKeyDown={(e) => {
            if (e.key === "Enter" && !err && !busy) void onSubmit(draft);
          }}
        />
        {name.trim().length > 0 && err && <span className="mt-1 block text-xs text-danger">{err}</span>}
      </Field>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted">آواتار</span>
          <span className="text-xs text-gold">{AVATAR_LABEL_FA[avatar]}</span>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
          {AVATAR_IDS.map((a) => {
            const on = avatar === a;
            return (
              <button
                key={a}
                type="button"
                onClick={() => setAvatar(a)}
                aria-pressed={on}
                aria-label={AVATAR_LABEL_FA[a]}
                className={
                  "focus-ring flex flex-col items-center gap-1.5 rounded-2xl px-1.5 py-2 ring-1 transition " +
                  (on ? "bg-gold/15 ring-gold/55" : "bg-surface2/50 ring-white/10 hover:bg-surface2")
                }
              >
                <AvatarArt id={a} className="h-12 w-12 rounded-full" />
                <span className="truncate text-[10px] text-muted">{AVATAR_LABEL_FA[a]}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted">رنگ قاب</span>
          <span className="text-xs text-muted">
            {ACCENT_LABEL_FA[accent as (typeof ACCENT_COLORS)[number]] ?? "سفارشی"}
          </span>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {ACCENT_COLORS.map((c) => {
            const on = accent === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setAccent(c)}
                aria-label={ACCENT_LABEL_FA[c]}
                aria-pressed={on}
                className={
                  "focus-ring h-10 w-10 rounded-full transition " +
                  (on ? "scale-110 ring-2 ring-offset-2 ring-offset-bg" : "ring-1 ring-white/15")
                }
                style={{ background: c, boxShadow: on ? `0 0 0 2px ${c}` : undefined }}
              />
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          className="w-full flex-1"
          disabled={busy || !!err || name.trim().length < 2}
          onClick={() => void onSubmit(draft)}
        >
          {busy ? "در حال ذخیره…" : submitLabel}
        </Button>
        {onCancel && (
          <Button variant="ghost" className="w-full sm:w-auto" onClick={onCancel} disabled={busy}>
            انصراف
          </Button>
        )}
      </div>
    </div>
  );
}

function validateName(name: string): string | null {
  const t = name.trim();
  if (t.length === 0) return null;
  if (t.length < 2) return "نام باید حداقل ۲ نویسه باشد.";
  if (t.length > 20) return "نام نباید بیشتر از ۲۰ نویسه باشد.";
  if (!/^[\p{L}\p{N} _.\-]+$/u.test(t)) return "نام شامل نویسهٔ مجاز نیست.";
  return null;
}
