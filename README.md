# THE ASHEN CROWN — تاج خاکستر

**امپراتوری بر وفاداری بنا شد. مجمع بر خیانت. یک راز همه را نابود می‌کند.**

تاج خاکستر یک بازی آنلاین چندنفرهٔ ایرانی است: ترکیبی از بیست‌سؤالی، نقش مخفی، استنتاج اجتماعی و رأی‌گیری.

- **رابط کاربری:** فارسی، راست‌چین (RTL)، تم امپراتوری پارسی (Obsidian / Imperial Gold / Blood Crimson).
- **موتور بازی:** قوانین کاملاً مستقل و قابل‌تست در `packages/game-engine`.
- **هویت نمایشی:** همهٔ نام‌ها از `packages/shared/src/identity.ts` می‌آیند.

نام نقش‌ها: **هشیار** · **سیه‌دل** · **پیمان‌شکن** · **تیغ‌سالار**

---

## معماری

```
ashen-crown/
├── apps/
│   ├── server/                 # Express + Socket.IO (+ SPA in production)
│   └── web/                    # React + Vite + Tailwind
├── packages/
│   ├── shared/                 # identity, roles, events, schemas
│   └── game-engine/            # role assignment, state machine, timers, voting
├── infra/
│   ├── Dockerfile              # app image
│   ├── docker-compose.yml      # nginx + app
│   └── nginx/default.conf      # reverse proxy (CDN → :80)
├── android/                    # Capacitor Android (production → ashgames.ir)
├── capacitor.config.ts
├── deploy/
│   └── DEPLOY.md
├── docs/
│   └── ANDROID.md
├── prisma/
├── scripts/
└── docker-compose.yml          # includes infra stack
```

## راه‌اندازی محلی

```bash
npm install
npm run build -w packages/shared
npm run build -w packages/game-engine
npm run dev
# سرور: http://localhost:4000
# رابط: http://localhost:5173
```

## استقرار production (ashgames.ir)

```bash
cp .env.production.example .env.production
# SESSION_SECRET را تنظیم کنید
docker compose --env-file .env.production up -d --build
curl http://127.0.0.1/health
```

CDN به پورت **80** (nginx در Docker) اشاره کند. جزئیات: [`infra/README.md`](infra/README.md) و [`deploy/DEPLOY.md`](deploy/DEPLOY.md)

## اندروید (Capacitor)

پوشهٔ استاندارد: `android/` در ریشهٔ ریپو. همکار برای خروجی APK/AAB:

```bash
npm install
npm run cap:sync
npm run cap:open
```

API در APK همیشه `https://ashgames.ir` است. جزئیات: [`docs/ANDROID.md`](docs/ANDROID.md)

## تست

```bash
npm test
npm run typecheck
npm run build
# با سرور روشن:
node scripts/e2e-smoke.mjs
```

## متغیرهای محیطی

| متغیر | پیش‌فرض | توضیح |
|---|---|---|
| `PORT` | `4000` | پورت سرور |
| `WEB_ORIGIN` | `http://localhost:5173` | CORS |
| `SESSION_SECRET` | مقدار توسعه | کلید امضای نشست |
| `DATABASE_URL` | (خالی) | Postgres اختیاری |
| `VITE_SERVER_URL` | `http://localhost:4000` | آدرس سرور برای مرورگر (`same` در Docker) |

Postgres نمونه: `postgresql://ashen:ashen@localhost:5432/ashen_crown?schema=public`

## قوانین خلاصه

- ترکیب ۸ نفره: ۱ سیه‌دل، ۱ هشیار، ۴ پیمان‌شکن، ۲ تیغ‌سالار
- نیمهٔ اول: کشف نقشهٔ محرمانه
- نیمهٔ دوم: شناسایی هشیار
- برد هشیار: تاج برقرار خواهد ماند
- برد پیمان‌شکنان: تاج خاکستر خواهد شد
