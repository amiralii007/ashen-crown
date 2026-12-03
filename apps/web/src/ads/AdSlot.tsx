import clsx from "clsx";
import { adConfig, type AdPlacement } from "./config";

/**
 * Reserved ad surface. When ads are disabled, renders nothing (or a faint
 * design-mode shell if `showPlaceholder` is true). When enabled, this is the
 * single mount point to inject a provider SDK later.
 */
export function AdSlot({
  placement,
  className,
  showPlaceholder = false,
}: {
  placement: AdPlacement;
  className?: string;
  /** Dev/design: show a dashed reserved box even while ads are off. */
  showPlaceholder?: boolean;
}) {
  const height = adConfig.reservedHeight[placement];
  const label = adConfig.labelsFa[placement];

  if (!adConfig.enabled && !showPlaceholder) return null;

  if (!adConfig.enabled && showPlaceholder) {
    return (
      <aside
        className={clsx(
          "ad-slot flex w-full items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.02] text-center text-[11px] text-muted/70",
          className,
        )}
        style={{ minHeight: height }}
        data-ad-placement={placement}
        data-ad-enabled="false"
        aria-hidden="true"
      >
        {label}
      </aside>
    );
  }

  // Future: mount Google AdMob / web ad unit here based on `placement`.
  return (
    <aside
      className={clsx(
        "ad-slot flex w-full items-center justify-center overflow-hidden rounded-xl bg-surface2/40",
        className,
      )}
      style={{ minHeight: height }}
      data-ad-placement={placement}
      data-ad-enabled="true"
      aria-label="تبلیغ"
    >
      <span className="text-xs text-muted">در حال بارگذاری تبلیغ…</span>
    </aside>
  );
}
