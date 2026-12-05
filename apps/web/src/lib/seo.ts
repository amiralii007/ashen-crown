const SITE = "https://ashgames.ir";
const DEFAULT_TITLE = "تاج خاکستر | THE ASHEN CROWN — بازی آنلاین ایرانی";
const DEFAULT_DESC =
  "تاج خاکستر — بازی آنلاین چندنفره ایرانی: بیست‌سؤالی، نقش مخفی، استنتاج اجتماعی و رأی‌گیری.";

const ROUTES: Record<string, { title: string; description: string; index?: boolean }> = {
  "/": {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESC,
    index: true,
  },
  "/rules": {
    title: "قوانین بازی | تاج خاکستر",
    description:
      "قوانین تاج خاکستر: نقش‌های هشیار، سیه‌دل، پیمان‌شکن و تیغ‌سالار، فاز پرسش و رأی‌گیری.",
    index: true,
  },
  "/privacy": {
    title: "حریم خصوصی | تاج خاکستر",
    description: "سیاست حریم خصوصی تاج خاکستر در ashgames.ir — دادهٔ نشست، پروفایل نمایشی و امنیت.",
    index: true,
  },
  "/content-reserve": {
    title: "حق‌التحفظ محتوا | تاج خاکستر",
    description: "مالکیت و حق‌التحفظ محتوای تاج خاکستر (THE ASHEN CROWN) در ashgames.ir.",
    index: true,
  },
  "/login": {
    title: "ورود به مجمع | تاج خاکستر",
    description: "با نام نمایشی وارد مجمع تاج خاکستر شوید و بازی آنلاین را شروع کنید.",
    index: true,
  },
  "/offline": {
    title: "حالت آفلاین | تاج خاکستر",
    description: "بازی آفلاین تاج خاکستر برای دورهمی بدون اینترنت.",
    index: true,
  },
};

function setMeta(name: string, content: string, attr: "name" | "property" = "name") {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.content = content;
}

function setCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.appendChild(link);
  }
  link.href = href;
}

/** Update document title/meta for public pages (helps crawlers that execute JS). */
export function applyRouteSeo(pathname: string) {
  const conf = ROUTES[pathname];
  const title = conf?.title ?? DEFAULT_TITLE;
  const description = conf?.description ?? DEFAULT_DESC;
  const canonical = `${SITE}${pathname === "/" ? "/" : pathname}`;

  document.title = title;
  setMeta("description", description);
  setMeta("og:title", title, "property");
  setMeta("og:description", description, "property");
  setMeta("og:url", canonical, "property");
  setMeta("twitter:title", title);
  setMeta("twitter:description", description);
  setCanonical(canonical);

  const robots =
    conf?.index === false || (!conf && pathname !== "/")
      ? "noindex, nofollow"
      : conf
        ? "index, follow, max-image-preview:large"
        : "noindex, nofollow";
  setMeta("robots", robots);
}
