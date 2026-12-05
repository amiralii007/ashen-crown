import { Link, useNavigate } from "react-router-dom";
import { PRODUCT, ROLE_META, ROLES, UI_TERMS, PHASE_LABELS } from "@ashen-crown/shared";
import { roleColors } from "../theme/ashen-crown-tokens";
import { AdSlot } from "../ads";
import { BrandLogo } from "../components/BrandLogo";
import { Button, Badge } from "../components/ui";

const PHASES_FA = [
  [PHASE_LABELS.ROLE_REVEAL, "هر عضو فقط هویت خودش را می‌بیند."],
  [PHASE_LABELS.WORD_SELECTION, "سیه‌دل موضوع و نقشهٔ محرمانه را برمی‌گزیند."],
  [PHASE_LABELS.QUESTION_PHASE, "با پرسش در مجمع، نقشه را کشف کنید."],
  [PHASE_LABELS.VOTING, "هشیار را بیابید — یا تیغ‌سالار مُهر را بشکند."],
] as const;

const ROLE_SIGIL: Record<string, string> = {
  SIAHDEL: "◆",
  HOSHYAR: "◎",
  OATHBREAKER: "▣",
  BLADE_LORD: "⚔",
};

export function Landing() {
  const nav = useNavigate();
  return (
    <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col px-5 py-6">
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-cover bg-center opacity-35"
        style={{ backgroundImage: "url(/environments/palace-entrance.jpg)" }}
      />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-bg/40 via-bg/75 to-bg" />

      <header className="relative z-[1] flex items-center justify-between">
        <div className="animate-float">
          <BrandLogo size={48} withWordmark />
        </div>
        <nav className="flex items-center gap-1 text-sm">
          <Link to="/rules" className="focus-ring rounded-xl px-3 py-2 text-muted transition hover:text-text">
            {UI_TERMS.rules}
          </Link>
          <Button variant="ghost" className="px-4 py-2 text-sm" onClick={() => nav("/login")}>
            {UI_TERMS.login}
          </Button>
        </nav>
      </header>

      <section className="relative z-[1] flex min-h-[70vh] flex-1 flex-col items-center justify-center gap-7 py-12 text-center">
        <div className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 mx-auto h-64 max-w-xl -translate-y-1/2 rounded-full bg-gold/10 blur-3xl" />
        <Badge tone="gold">مجمع آنلاین و آفلاین چندنفره</Badge>
        <div className="space-y-4 animate-fadeUp">
          <img
            src="/brand/emblem.svg"
            alt={PRODUCT.nameFa}
            className="mx-auto h-28 w-28 rounded-[1.75rem] bg-surface object-contain p-3 shadow-glow ring-1 ring-gold/40 sm:h-36 sm:w-36"
            draggable={false}
          />
          <p className="font-display text-5xl brand-mark sm:text-7xl">{PRODUCT.nameFa}</p>
          <p className="text-sm tracking-[0.2em] text-gold/80">{PRODUCT.nameEn}</p>
          <h1 className="mx-auto max-w-2xl text-xl font-black leading-snug text-text sm:text-2xl">
            {PRODUCT.taglineFa}
          </h1>
          <p className="mx-auto max-w-lg text-base leading-7 text-muted sm:text-lg">
            {PRODUCT.descriptionFa}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button variant="gold" className="min-w-[10rem] text-lg" onClick={() => nav("/login")}>
            {UI_TERMS.startGame}
          </Button>
          <Link to="/rules">
            <Button variant="ghost" className="text-lg">
              {UI_TERMS.rules}
            </Button>
          </Link>
        </div>
      </section>

      <section className="relative z-[1] grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ROLES.map((r) => {
          const m = ROLE_META[r];
          return (
            <div
              key={r}
              className="gold-edge flex flex-col items-center gap-2 rounded-2xl bg-surface/80 p-5 text-center transition hover:-translate-y-0.5"
            >
              <div className="text-3xl" style={{ color: roleColors[r] }}>
                {ROLE_SIGIL[r]}
              </div>
              <div className="font-display text-lg" style={{ color: roleColors[r] }}>
                {m.nameFa}
              </div>
              <div className="text-xs leading-6 text-muted line-clamp-3">{m.dutyFa}</div>
            </div>
          );
        })}
      </section>

      <section className="relative z-[1] mt-8 grid gap-3 sm:grid-cols-2">
        {PHASES_FA.map(([t, d], i) => (
          <div key={t} className="gold-edge flex items-start gap-3 rounded-2xl bg-surface/70 p-4">
            <div className="tnum flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-gold/15 font-bold text-gold ring-1 ring-gold/25">
              {["۱", "۲", "۳", "۴"][i]}
            </div>
            <div className="text-right">
              <div className="font-bold">{t}</div>
              <div className="mt-0.5 text-sm leading-6 text-muted">{d}</div>
            </div>
          </div>
        ))}
      </section>

      <div className="relative z-[1] mt-8">
        <AdSlot placement="landing-footer" />
      </div>

      <footer className="relative z-[1] mt-8 border-t border-gold/15 pt-4 text-center text-sm text-muted">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
          <Link to="/rules" className="hover:text-text">
            {UI_TERMS.rules}
          </Link>
          <span className="opacity-40">·</span>
          <Link to="/privacy" className="hover:text-text">
            {UI_TERMS.privacy}
          </Link>
          <span className="opacity-40">·</span>
          <Link to="/content-reserve" className="hover:text-text">
            {UI_TERMS.contentReserve}
          </Link>
        </div>
        <p className="mt-2 opacity-80">
          <a className="hover:text-text" href={PRODUCT.siteUrl}>
            {PRODUCT.copyrightFa}
          </a>
        </p>
      </footer>
    </div>
  );
}
