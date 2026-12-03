import clsx from "clsx";
import { PRODUCT } from "@ashen-crown/shared";

/** Official Ashen Crown emblem + optional wordmark from identity.ts */
export function BrandLogo({
  size = 40,
  withWordmark = false,
  className,
}: {
  size?: number;
  withWordmark?: boolean;
  className?: string;
}) {
  return (
    <div className={clsx("inline-flex items-center gap-2", className)}>
      <img
        src="/brand/emblem.svg"
        alt={PRODUCT.nameFa}
        width={size}
        height={size}
        className="rounded-2xl object-contain shadow-soft ring-1 ring-gold/35 bg-surface"
        style={{ width: size, height: size }}
        draggable={false}
      />
      {withWordmark && (
        <span className="font-display text-2xl brand-mark leading-none sm:text-3xl">
          {PRODUCT.nameFa}
        </span>
      )}
    </div>
  );
}
