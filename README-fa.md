# سرور میزان

[English](README.md)

سرور و وب‌اپ (PWA) **میزان** با گروه‌های خانوادگی اختیاری و همگام‌سازی رمزنگاری‌شدهٔ سرتاسری.
همین سرور وب‌اپ را ارائه می‌دهد. اپ‌های اندروید و ویندوز پوسته‌های بومی سبکی هستند که آن را از `https://mizan-server.enzonic.dev/` بارگذاری می‌کنند و قابلیت‌های بومی اضافه می‌کنند (یادآور در اندروید، آیکون ترِی در ویندوز).
فقط چیزی ذخیره می‌شود که هر عضو خودش برای اشتراک انتخاب کرده است و رتبه‌بندی‌ها سمت کلاینت محاسبه می‌شوند.

## شروع سریع

```bash
npm ci
npm start          # http://localhost:3000 با ذخیره‌سازی در حافظه (با هر راه‌اندازی پاک می‌شود: فقط برای آزمایش)
npm test           # node --test، بدون نیاز به پایگاه‌داده
```

برای محیط واقعی به Node.js نسخهٔ ۲۲ به بالا و PostgreSQL نیاز است:

```bash
DATABASE_URL=postgres://user:pass@host/db npm start
```

آزمایش سلامت: `GET /api/health` (آی‌پی کلاینتی را که سرور تشخیص داده هم نشان می‌دهد؛ برای بررسی `TRUST_PROXY` مفید است).

## تنظیمات (متغیرهای محیطی)

| متغیر | پیش‌فرض | کاربرد |
|---|---|---|
| `DATABASE_URL` | ندارد | آدرس اتصال PostgreSQL. بدون آن، ذخیره‌سازی در حافظه است. |
| `DATABASE_SSL` | طبق `DATABASE_URL` | با مقدار `off` اتصال بدون TLS برقرار می‌شود (فقط در صورت خطای اتصال). |
| `PORT` | `3000` | درگاه (معمولاً پلتفرم خودش می‌گذارد). |
| `TRUST_PROXY` | `1` | تعداد پروکسی‌های جلوی برنامه. آی‌پی کلاینت برای محدودیت نرخ از `X-Forwarded-For` و از انتها به همین تعداد گام شمرده می‌شود؛ `0` یعنی آدرس سوکت. مقدار کمتر از واقعی باعث می‌شود همهٔ کاربران یک آی‌پی حساب شوند. |
| `APP_TZ` | `Asia/Tehran` | منطقهٔ زمانی برای وضعیت روزانهٔ گروه (تشویق‌ها در نیمه‌شب محلی ریست می‌شوند). |
| `SESSION_DAYS` | `90` | نشست حسابی که این‌قدر روز استفاده نشود منقضی می‌شود و برنامه ورود دوباره می‌خواهد. |
| `MAX_ACCOUNTS` | `300` | سقف حساب‌های همگام‌سازی. |
| `MAX_PUSH` | `500` | سقف اشتراک‌های اعلان وب. |
| `PUSH_HOSTS_EXTRA` | ندارد | دامنه‌های اضافهٔ سرویس اعلان، با کاما جدا شوند. داخلی: FCM (`fcm.googleapis.com` و `jmtNN.google.com/fcm/send/`)، Mozilla، Windows (WNS) و Apple. |
| `VAPID_PUBLIC`، `VAPID_PRIVATE`، `VAPID_SUBJECT` | خودکار | کلیدهای اعلان وب. اگر تنظیم نشوند، یک جفت‌کلید یک‌بار ساخته و در پایگاه‌داده نگه داشته می‌شود. |
| `ADMIN_KEY` | ندارد | مسیرهای `/api/admin/*` را فعال می‌کند (فقط نام‌ها و اندازه‌ها، هرگز محتوا). |

## نمای کلی API

همهٔ مسیرها زیر `/api/` هستند و JSON می‌گیرند.

| بخش | مسیرها |
|---|---|
| حساب | `acct/register`، `acct/login`، `acct/logout`، `acct` |
| همگام‌سازی | `sync/stat`، `sync/list`، `sync/get`، `sync/push`، `sync/pull`، `sync/drop` |
| گروه | `groups`، `join`، `group`، `me`، `member`، `kick`، `group/cheer`، `group/suggest` |
| اعلان وب | `push/key`، `push/sub`، `push/test`، `push/done` |
| مدیر | `admin/accounts`، `admin/account`، `admin/groups`، `admin/group`، `admin/member`، `admin/owner` |
| سایر | `health` |

## ساختار ریپو

| مسیر | محتوا |
|---|---|
| `index.js` | سرور HTTP، API، محدودیت نرخ، فایل‌های استاتیک (کش، brotli/gzip، ETag) |
| `storage.js` | ذخیره‌سازی PostgreSQL و حافظه (با یک رابط) |
| `push.js` | اعلان وب: اشتراک‌ها، VAPID، زمان‌بندی |
| `group-board.js`، `dates.js`، `prayertimes.js` | منطق مشترک |
| `index.html`، `app.css`، `app.js`، `sw.js`، `manifest.webmanifest`، آیکون‌ها | وب‌اپ (PWA) |
| `*.test.js` | تست‌ها (`node --test`) |
| `native/android`، `native/windows` | اپ اندروید و اپ ترِی ویندوز |
| `.github/workflows/` | CI و انتشار |

## استقرار و CI

- روی Enzonic (Node.js 22). **شاخهٔ Production برابر `release` است.**
- workflow به نام `Tests` روی هر push به `main` و هر PR دستور `npm test` را اجرا می‌کند؛ یک job جدا `npm audit` (سطح high به بالا) را می‌زند و هرگز جلوی انتشار را نمی‌گیرد.
- بعد از سبز شدن تست‌ها روی `main`، job به نام `promote` شاخهٔ `release` را به همان کامیت می‌برد (fast-forward). پس کامیت شکسته هرگز به Production نمی‌رسد.
- تعداد Replica را روی **۱** نگه دار: شمارندهٔ محدودیت نرخ و زمان‌بند اعلان در حافظهٔ پروسه است و چند Replica باعث اعلان تکراری می‌شود.
- بعد از هر تغییر در پروکسی، `/api/health` را از گوشی روی دیتای موبایل باز کن و ببین `ip` همان آی‌پی واقعی توست؛ در غیر این صورت `TRUST_PROXY` را تنظیم کن.
- انتشار ویندوز با `windows-release.yml` و `installers.yml` انجام می‌شود؛ APKهای اندروید در Releases گیت‌هاب منتشر می‌شوند.
