import type { Role } from "@ashen-crown/shared";
import { ROLE_META } from "@ashen-crown/shared";
import { characterDef } from "../narrative/character-definitions";
import { roleColors } from "../theme/ashen-crown-tokens";
import clsx from "clsx";

/** Character portrait used on role reveal and chips. */
export function RolePortrait({
  role,
  size = 112,
  className,
}: {
  role: Role;
  size?: number;
  className?: string;
}) {
  const def = characterDef(role);
  const ring = roleColors[role] ?? "#C5A15B";
  return (
    <div
      className={clsx("overflow-hidden rounded-2xl bg-surface shadow-card", className)}
      style={{
        width: size,
        height: size,
        border: `2px solid ${ring}`,
        boxShadow: `0 0 24px ${ring}44`,
      }}
    >
      <img
        src={def.portrait}
        alt={ROLE_META[role].nameFa}
        width={size}
        height={size}
        className="h-full w-full object-cover object-top"
        draggable={false}
      />
    </div>
  );
}

/** Compact role card body: portrait + name + short description. */
export function RoleIdentityBlock({
  role,
  portraitSize = 120,
  className,
}: {
  role: Role;
  portraitSize?: number;
  className?: string;
}) {
  const meta = ROLE_META[role];
  const ring = roleColors[role] ?? "#C5A15B";
  return (
    <div className={clsx("flex flex-col items-center gap-3 text-center", className)}>
      <RolePortrait role={role} size={portraitSize} />
      <div className="font-display text-2xl font-extrabold" style={{ color: ring }}>
        {meta.nameFa}
      </div>
      <p className="max-w-xs text-sm leading-6 text-text">{meta.dutyFa}</p>
      <p className="max-w-xs text-xs italic leading-5 text-muted">{meta.hintFa}</p>
    </div>
  );
}
