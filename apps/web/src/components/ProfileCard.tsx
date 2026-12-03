import { AVATAR_LABEL_FA, PRODUCT, type AvatarId } from "@ashen-crown/shared";
import { Avatar } from "./Avatar";

export function ProfileCard({
  displayName,
  avatarId,
  accent,
  subtitle = PRODUCT.guestSubtitleFa,
  large = false,
}: {
  displayName: string;
  avatarId: AvatarId;
  accent: string;
  subtitle?: string;
  large?: boolean;
}) {
  const name = displayName.trim() || "بازیکن بی‌نام";
  return (
    <div
      className="gold-edge relative overflow-hidden rounded-3xl p-5"
      style={{
        background: `linear-gradient(145deg, ${accent}22 0%, #161310 42%, #0f0d0b 100%)`,
      }}
    >
      <div
        className="pointer-events-none absolute -left-8 -top-10 h-32 w-32 rounded-full opacity-40 blur-2xl"
        style={{ background: accent }}
      />
      <div className="relative flex items-center gap-4">
        <Avatar avatarId={avatarId} accent={accent} size={large ? 84 : 64} active />
        <div className="min-w-0 flex-1 text-right">
          <div className={`truncate font-black text-text ${large ? "text-2xl" : "text-xl"}`}>{name}</div>
          <div className="mt-0.5 text-sm text-muted">{subtitle}</div>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            <span
              className="rounded-full px-2.5 py-1 font-medium"
              style={{ background: `${accent}28`, color: accent, boxShadow: `inset 0 0 0 1px ${accent}55` }}
            >
              {AVATAR_LABEL_FA[avatarId]}
            </span>
            <span className="rounded-full bg-white/5 px-2.5 py-1 text-muted ring-1 ring-white/10">پروفایل مهمان</span>
          </div>
        </div>
      </div>
    </div>
  );
}
