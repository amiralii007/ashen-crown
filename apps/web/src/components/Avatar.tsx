import clsx from "clsx";
import { type AvatarId, type PlayerPublic } from "@ashen-crown/shared";
import { AvatarArt } from "./AvatarArt";

export function Avatar({
  avatarId,
  accent,
  size = 48,
  active = false,
  offline = false,
  crown = false,
  className,
}: {
  avatarId: string;
  accent: string;
  size?: number;
  active?: boolean;
  offline?: boolean;
  crown?: boolean;
  className?: string;
}) {
  return (
    <div className={clsx("relative inline-flex shrink-0", className)} style={{ width: size, height: size }}>
      <div
        className={clsx(
          "overflow-hidden rounded-full transition",
          offline && "opacity-40 grayscale",
        )}
        style={{
          width: size,
          height: size,
          boxShadow: active
            ? `0 0 0 2px ${accent}, 0 0 26px ${accent}55`
            : `0 0 0 2px ${accent}aa, inset 0 1px 0 rgba(255,255,255,0.12)`,
        }}
        aria-hidden="true"
      >
        <AvatarArt id={avatarId as AvatarId} className="h-full w-full" />
      </div>
      {crown && (
        <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-sm drop-shadow" title="میزبان">
          👑
        </span>
      )}
      {offline && (
        <span className="absolute -bottom-1 -left-1 rounded-full bg-danger px-1.5 py-0.5 text-[10px] font-bold text-white">
          آفلاین
        </span>
      )}
    </div>
  );
}

export function PlayerCard({ player, active }: { player: PlayerPublic; active?: boolean }) {
  return (
    <div
      className={clsx(
        "gold-edge flex w-24 shrink-0 flex-col items-center gap-1.5 rounded-2xl bg-surface/75 p-2.5 text-center",
        active && "ring-1 ring-gold/45",
      )}
    >
      <Avatar
        avatarId={player.avatarId}
        accent={player.accent}
        size={42}
        offline={player.connection === "OFFLINE"}
        crown={player.isHost}
      />
      <div className="w-full truncate text-xs font-medium text-text" title={player.displayName}>
        {player.displayName}
      </div>
      <div className="text-[10px]">
        {player.ready ? <span className="text-gold">آماده</span> : <span className="text-muted">در انتظار</span>}
      </div>
    </div>
  );
}
