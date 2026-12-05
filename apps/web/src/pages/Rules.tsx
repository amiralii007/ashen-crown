import { Link } from "react-router-dom";
import {
  PRODUCT,
  ROLE_META,
  ROLES,
  PHASE_ORDER,
  PHASE_META,
  REFERENCE_ROLE_COMPOSITION_8,
  UI_TERMS,
} from "@ashen-crown/shared";
import { Button, Card, Page } from "../components/ui";

export function Rules() {
  return (
    <Page className="gap-4">
      <header className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-black text-gold">{UI_TERMS.rules}</h1>
        <Link to="/menu">
          <Button variant="ghost">{UI_TERMS.back}</Button>
        </Link>
      </header>

      <Card className="imperial-panel space-y-3 text-sm leading-7 text-text">
        <p className="font-display text-lg text-gold">{PRODUCT.nameFa}</p>
        <p className="text-muted">{PRODUCT.taglineFa}</p>
        <p>
          در هر نشست یک <b>{UI_TERMS.word}</b> محرمانه در موضوعی مشخص انتخاب می‌شود. در نیمهٔ اول همه برای
          کشف {UI_TERMS.word} همکاری می‌کنند؛ {ROLE_META.SIAHDEL.nameFa} {UI_TERMS.word} را می‌داند و فقط بله/خیر/شاید
          پاسخ می‌دهد، و {ROLE_META.HOSHYAR.nameFa} نیز {UI_TERMS.word} را می‌داند ولی <b>هم‌پیمان سیه‌دل نیست</b>.
        </p>
        <p>
          اگر {UI_TERMS.word} کشف نشود <b>هیچ‌کس برنده نیست</b>. اگر کشف شود، نیمهٔ دوم آغاز می‌شود:{" "}
          {ROLE_META.SIAHDEL.nameFa} و پیمان‌شکنان باید {ROLE_META.HOSHYAR.nameFa} را شناسایی کنند؛ اگر لو نرود،{" "}
          <b>{ROLE_META.HOSHYAR.nameFa} به‌تنهایی</b> پیروز است.
        </p>
      </Card>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-gold">نقش‌های مجمع</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {ROLES.map((r) => (
            <Card key={r} className="imperial-panel space-y-1">
              <div className="font-display text-xl font-black text-gold">{ROLE_META[r].nameFa}</div>
              <p className="text-sm">{ROLE_META[r].dutyFa}</p>
              <p className="text-xs italic text-muted">{ROLE_META[r].hintFa}</p>
              <div className="text-xs text-parchment">
                {ROLE_META[r].seesWord ? `${UI_TERMS.secretInfo} — ${UI_TERMS.word} را می‌بیند` : `${UI_TERMS.word} را نمی‌بیند`}
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-gold">ترتیب مراحل</h2>
        <ol className="flex flex-wrap gap-2">
          {PHASE_ORDER.filter((p) => p !== "WAITING_ROOM" && p !== "NEXT_ROUND").map((p, i) => (
            <li key={p} className="gold-edge rounded-full bg-surface2/60 px-3 py-1 text-sm">
              <span className="text-gold">{i + 1}.</span> {PHASE_META[p].nameFa}
            </li>
          ))}
        </ol>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-gold">ترکیب نقش‌ها (۸ نفر)</h2>
        <Card className="imperial-panel text-sm">
          <p>
            ترکیب مرجع:{" "}
            <b>
              {REFERENCE_ROLE_COMPOSITION_8.SIAHDEL} {ROLE_META.SIAHDEL.nameFa}، {REFERENCE_ROLE_COMPOSITION_8.HOSHYAR}{" "}
              {ROLE_META.HOSHYAR.nameFa}، {REFERENCE_ROLE_COMPOSITION_8.OATHBREAKER} {ROLE_META.OATHBREAKER.nameFa}،{" "}
              {REFERENCE_ROLE_COMPOSITION_8.BLADE_LORD} {ROLE_META.BLADE_LORD.nameFa}
            </b>
            .
          </p>
          <p className="mt-2 text-muted">
            برای مجمع‌های کوچک‌تر (۴ تا ۷ نفر)، ترکیب‌های کاهش‌یافته به‌عنوان تنظیم سازگاری در موتور استفاده می‌شوند.
          </p>
        </Card>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-gold">{ROLE_META.BLADE_LORD.nameFa}</h2>
        <Card className="imperial-panel space-y-1 text-sm">
          <p>
            در نیمهٔ دوم، پیش از پایان {UI_TERMS.voting}، {ROLE_META.BLADE_LORD.nameFa} می‌تواند {UI_TERMS.breakSeal} و{" "}
            <b>یک‌بار</b> {ROLE_META.HOSHYAR.nameFa} را حدس بزند. حدس درست → پیمان‌شکنان می‌برند؛ حدس اشتباه →{" "}
            {ROLE_META.HOSHYAR.nameFa} به‌تنهایی می‌برد و رأی جمع دیگر شمرده نمی‌شود.
          </p>
          <p className="text-muted">اگر مطمئن نیستید، مُهر را نشکنید و با {UI_TERMS.accusation} / {UI_TERMS.voting} عادی ادامه دهید.</p>
        </Card>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-gold">امنیت مجمع</h2>
        <Card className="imperial-panel text-sm">
          نقش‌ها و {UI_TERMS.word} محرمانه <b>فقط سمت سرور</b> نگهداری می‌شوند و به هر عضو تنها <b>وضعیت مجاز خودش</b>{" "}
          ارسال می‌گردد. تغییر ساعت دستگاه یا رفرش صفحه، زمان سرور را تغییر نمی‌دهد.
        </Card>
      </section>

      <footer className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 pb-4 text-xs text-muted">
        <Link to="/privacy" className="hover:text-text">
          {UI_TERMS.privacy}
        </Link>
        <span className="opacity-40">·</span>
        <Link to="/content-reserve" className="hover:text-text">
          {UI_TERMS.contentReserve}
        </Link>
      </footer>
    </Page>
  );
}