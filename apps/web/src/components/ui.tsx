import clsx from "clsx";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";

type Variant = "primary" | "ghost" | "danger" | "gold" | "subtle";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-gold text-ink shadow-glow hover:brightness-110 active:scale-[.98] disabled:bg-surface2 disabled:text-muted disabled:shadow-none",
  gold: "bg-gradient-to-l from-gold to-bronze text-ink shadow-glow hover:brightness-110 active:scale-[.98]",
  danger: "bg-crimson text-ivory hover:brightness-110 active:scale-[.98]",
  ghost: "bg-transparent text-text ring-1 ring-gold/20 hover:bg-white/[0.04] hover:ring-gold/35",
  subtle: "bg-surface2 text-text hover:bg-surface2/80",
};

export function Button({
  variant = "primary",
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={clsx(
        "focus-ring inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-base font-semibold tracking-wide transition disabled:cursor-not-allowed",
        VARIANTS[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={clsx(
        "gold-edge rounded-2xl bg-surface/90 p-5 shadow-card backdrop-blur-md",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={clsx(
        "focus-ring w-full rounded-xl bg-surface2/90 px-4 py-3.5 text-text placeholder:text-muted/65 ring-1 ring-gold/15 transition focus:ring-gold/45",
        className,
      )}
      {...rest}
    />
  );
}

export function Textarea({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={clsx(
        "focus-ring w-full resize-none rounded-xl bg-surface2/90 px-4 py-3.5 text-text placeholder:text-muted/65 ring-1 ring-gold/15 focus:ring-gold/45",
        className,
      )}
      {...rest}
    />
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-muted">{label}</span>
      {children}
      {hint && <span className="block text-xs leading-5 text-muted/80">{hint}</span>}
    </label>
  );
}

export function Badge({
  children,
  tone = "gold",
}: {
  children: ReactNode;
  tone?: "bronze" | "crimson" | "gold" | "danger" | "muted" | "stone";
}) {
  const tones: Record<string, string> = {
    bronze: "bg-bronze/25 text-parchment ring-1 ring-bronze/40",
    crimson: "bg-crimson/25 text-parchment ring-1 ring-crimson/40",
    gold: "bg-gold/15 text-gold ring-1 ring-gold/30",
    danger: "bg-danger/20 text-parchment ring-1 ring-danger/25",
    muted: "bg-white/8 text-muted ring-1 ring-white/10",
    stone: "bg-stone/20 text-parchment ring-1 ring-stone/30",
  };
  return (
    <span className={clsx("inline-flex rounded-md px-3 py-1 text-xs font-semibold", tones[tone])}>
      {children}
    </span>
  );
}

export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={clsx(
        "relative z-[1] mx-auto flex min-h-[100dvh] w-full max-w-5xl flex-col px-3 py-5 sm:px-6 sm:py-6",
        "pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]",
        className,
      )}
    >
      {children}
    </div>
  );
}
