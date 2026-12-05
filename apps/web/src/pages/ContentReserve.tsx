import { Link } from "react-router-dom";
import { PRODUCT, UI_TERMS } from "@ashen-crown/shared";
import { Button, Card, Page } from "../components/ui";

const UPDATED = "۱۴ آذر ۱۴۰۵ / 5 December 2026";

export function ContentReserve() {
  return (
    <Page className="mx-auto w-full max-w-3xl gap-4">
      <header className="flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-black text-gold">{UI_TERMS.contentReserve}</h1>
        <Link to="/">
          <Button variant="ghost">{UI_TERMS.back}</Button>
        </Link>
      </header>

      <Card className="imperial-panel space-y-3 text-sm leading-7 text-text">
        <p className="font-display text-lg text-gold">
          {PRODUCT.nameFa} · {PRODUCT.nameEn}
        </p>
        <p className="text-muted">
          صفحهٔ حق‌التحفظ و مالکیت محتوا برای{" "}
          <a className="text-gold underline-offset-2 hover:underline" href={PRODUCT.siteUrl}>
            {PRODUCT.siteUrl.replace("https://", "")}
          </a>
          . آخرین به‌روزرسانی: {UPDATED}.
        </p>
      </Card>

      <Card className="imperial-panel space-y-2 text-sm leading-7">
        <h2 className="font-display text-lg font-bold text-gold">۱. مالکیت</h2>
        <p className="text-muted">
          نام تجاری، نشان، متن‌های روایی، قواعد نمایشی، رابط کاربری، کد منبع و دارایی‌های بصری/صوتی مربوط به{" "}
          <b className="text-text">{PRODUCT.nameFa}</b> متعلق به مالک پروژه است مگر خلاف آن به‌صراحت ذکر
          شده باشد. همهٔ حقوق محفوظ است.
        </p>
      </Card>

      <Card className="imperial-panel space-y-2 text-sm leading-7">
        <h2 className="font-display text-lg font-bold text-gold">۲. استفاده مجاز</h2>
        <ul className="list-disc space-y-1 pr-5 text-muted">
          <li>بازی کردن از طریق وب‌سایت یا اپلیکیشن رسمی منتشرشده.</li>
          <li>اشتراک‌گذاری لینک دعوت اتاق و معرفی غیرتجاری بازی با ذکر نام اصلی.</li>
        </ul>
      </Card>

      <Card className="imperial-panel space-y-2 text-sm leading-7">
        <h2 className="font-display text-lg font-bold text-gold">۳. ممنوع</h2>
        <ul className="list-disc space-y-1 pr-5 text-muted">
          <li>کپی، بازتوزیع، مهندسی معکوس یا فروش محتوای اختصاصی بدون مجوز کتبی.</li>
          <li>استفاده از نام/نشان برای فریب کاربر یا انتشار نسخهٔ غیررسمی مخرب.</li>
          <li>برداشت تجاری از متون، نقش‌ها و دارایی‌های بصری بدون توافق.</li>
        </ul>
      </Card>

      <Card className="imperial-panel space-y-2 text-sm leading-7">
        <h2 className="font-display text-lg font-bold text-gold">۴. محتوای کاربر</h2>
        <p className="text-muted">
          نام نمایشی و پیام‌های داخل اتاق توسط شما وارد می‌شود. با ارسال آن‌ها، اجازهٔ نمایش داخل همان
          جلسهٔ بازی را می‌دهید. محتوای توهین‌آمیز، غیرقانونی یا ناقض حقوق دیگران ممنوع است و ممکن است
          منجر به محدودسازی دسترسی شود.
        </p>
      </Card>

      <Card className="imperial-panel space-y-2 text-sm leading-7">
        <h2 className="font-display text-lg font-bold text-gold">۵. اشخاص ثالث</h2>
        <p className="text-muted">
          فونت‌ها یا کتابخانه‌های متن‌باز تحت مجوز خودشان باقی می‌مانند و مالکیت آن‌ها به این پروژه
          منتقل نمی‌شود.
        </p>
      </Card>

      <Card className="imperial-panel space-y-2 text-sm leading-7">
        <h2 className="font-display text-lg font-bold text-gold">۶. تماس</h2>
        <p className="text-muted">
          برای مجوز، گزارش نقض حقوق یا همکاری:{" "}
          <a className="text-gold underline-offset-2 hover:underline" href={`mailto:${PRODUCT.contactEmail}`}>
            {PRODUCT.contactEmail}
          </a>
          .
        </p>
        <p className="text-muted">
          نشانی رسمی این سند:{" "}
          <a className="text-gold underline-offset-2 hover:underline" href={PRODUCT.contentReserveUrl}>
            {PRODUCT.contentReserveUrl}
          </a>
        </p>
      </Card>

      <footer className="flex flex-wrap justify-center gap-3 pb-6 text-sm text-muted">
        <Link to="/privacy" className="hover:text-text">
          {UI_TERMS.privacy}
        </Link>
        <span className="opacity-40">·</span>
        <Link to="/rules" className="hover:text-text">
          {UI_TERMS.rules}
        </Link>
      </footer>
    </Page>
  );
}
