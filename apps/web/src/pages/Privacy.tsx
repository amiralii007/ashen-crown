import { Link } from "react-router-dom";
import { PRODUCT, UI_TERMS } from "@ashen-crown/shared";
import { Button, Card, Page } from "../components/ui";

const UPDATED = "۱۴ آذر ۱۴۰۵ / 5 December 2026";

export function Privacy() {
  return (
    <Page className="mx-auto w-full max-w-3xl gap-4">
      <header className="flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-black text-gold">{UI_TERMS.privacy}</h1>
        <Link to="/">
          <Button variant="ghost">{UI_TERMS.back}</Button>
        </Link>
      </header>

      <Card className="imperial-panel space-y-3 text-sm leading-7 text-text">
        <p className="font-display text-lg text-gold">{PRODUCT.nameFa}</p>
        <p className="text-muted">
          این صفحه سیاست حریم خصوصی سرویس آنلاین{" "}
          <a className="text-gold underline-offset-2 hover:underline" href={PRODUCT.siteUrl}>
            {PRODUCT.siteUrl.replace("https://", "")}
          </a>{" "}
          و اپلیکیشن مرتبط با آن است. آخرین به‌روزرسانی: {UPDATED}.
        </p>
      </Card>

      <Card className="imperial-panel space-y-2 text-sm leading-7">
        <h2 className="font-display text-lg font-bold text-gold">۱. چه داده‌ای جمع می‌شود؟</h2>
        <ul className="list-disc space-y-1 pr-5 text-muted">
          <li>
            <b className="text-text">نام نمایشی و ظاهر پروفایل</b> که خودتان هنگام ورود انتخاب می‌کنید
            (هویت واقعی، کدملی یا شماره تماس اجباری نیست).
          </li>
          <li>
            <b className="text-text">نشست بازی</b>: کد اتاق، پیام‌های داخل اتاق، رأی و وضعیت بازی در طول
            جلسه.
          </li>
          <li>
            <b className="text-text">دادهٔ فنی حداقلی</b>: اتصال شبکه / WebSocket برای همگام‌سازی بازی، و
            شناسهٔ نشست ذخیره‌شده روی دستگاه شما برای ادامهٔ بازی.
          </li>
        </ul>
      </Card>

      <Card className="imperial-panel space-y-2 text-sm leading-7">
        <h2 className="font-display text-lg font-bold text-gold">۲. ذخیره‌سازی</h2>
        <p className="text-muted">
          اتاق‌های آنلاین به‌صورت پیش‌فرض در حافظهٔ سرور نگه‌داری می‌شوند و با خاموش/ری‌استارت سرویس پاک
          می‌شوند. روی دستگاه شما، شناسهٔ نشست و پروفایل در فضای محلی مرورگر/اپ (local storage) ذخیره
          می‌شود تا بتوانید دوباره وارد شوید.
        </p>
      </Card>

      <Card className="imperial-panel space-y-2 text-sm leading-7">
        <h2 className="font-display text-lg font-bold text-gold">۳. استفاده از داده</h2>
        <p className="text-muted">
          داده‌ها فقط برای اجرای بازی چندنفره، حفظ اتصال، جلوگیری از سوءاستفادهٔ فنی، و بهبود پایداری
          سرویس استفاده می‌شود. ما اطلاعات شما را برای تبلیغات شخص‌ثالث نفروشیم.
        </p>
      </Card>

      <Card className="imperial-panel space-y-2 text-sm leading-7">
        <h2 className="font-display text-lg font-bold text-gold">۴. سرویس‌های جانبی</h2>
        <p className="text-muted">
          برای نمایش فونت یا دارایی‌های عمومی ممکن است از CDNهای عمومی (مانند jsDelivr / Google Fonts)
          استفاده شود. در صورت فعال‌شدن جایگاه تبلیغاتی، سیاست همان شبکهٔ تبلیغاتی نیز اعمال می‌شود.
        </p>
      </Card>

      <Card className="imperial-panel space-y-2 text-sm leading-7">
        <h2 className="font-display text-lg font-bold text-gold">۵. کودکان</h2>
        <p className="text-muted">
          این بازی سرگرمی عمومی است و حساب بانکی یا احراز هویت دولتی نمی‌خواهد. اگر زیر سن قانونی هستید،
          با نظارت والدین از سرویس استفاده کنید.
        </p>
      </Card>

      <Card className="imperial-panel space-y-2 text-sm leading-7">
        <h2 className="font-display text-lg font-bold text-gold">۶. حقوق شما</h2>
        <p className="text-muted">
          می‌توانید با خروج از حساب/پاک‌کردن دادهٔ مرورگر یا اپ، پروفایل محلی را حذف کنید. برای درخواست
          مرتبط با حریم خصوصی از طریق{" "}
          <a className="text-gold underline-offset-2 hover:underline" href={`mailto:${PRODUCT.contactEmail}`}>
            {PRODUCT.contactEmail}
          </a>{" "}
          پیام بفرستید.
        </p>
      </Card>

      <Card className="imperial-panel space-y-2 text-sm leading-7">
        <h2 className="font-display text-lg font-bold text-gold">۷. تغییرات</h2>
        <p className="text-muted">
          این متن ممکن است به‌روز شود. نسخهٔ جاری همیشه در{" "}
          <a className="text-gold underline-offset-2 hover:underline" href={PRODUCT.privacyUrl}>
            {PRODUCT.privacyUrl}
          </a>{" "}
          در دسترس است.
        </p>
      </Card>

      <footer className="flex flex-wrap justify-center gap-3 pb-6 text-sm text-muted">
        <Link to="/content-reserve" className="hover:text-text">
          {UI_TERMS.contentReserve}
        </Link>
        <span className="opacity-40">·</span>
        <Link to="/rules" className="hover:text-text">
          {UI_TERMS.rules}
        </Link>
      </footer>
    </Page>
  );
}
