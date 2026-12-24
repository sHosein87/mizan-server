# MIZAN server

[فارسی](README-fa.md)

Server and web app (PWA) for **MIZAN** (میزان), with optional family groups and end-to-end encrypted sync.
The same server serves the web app. The Android and Windows apps are thin native shells that load it from `https://mizan-server.enzonic.dev/` and add native features (reminders on Android, a tray icon on Windows).
It stores only what each member chooses to share; rankings are computed on the client.

## Quick start

```bash
npm ci
npm start          # http://localhost:3000, in-memory store (data is lost on restart: for trying it out only)
npm test           # node --test, no database needed
```

Production needs Node.js 22+ and PostgreSQL:

```bash
DATABASE_URL=postgres://user:pass@host/db npm start
```

Health check: `GET /api/health` (also reports the client IP the server detected, useful for checking `TRUST_PROXY`).

## Configuration (environment variables)

| Variable | Default | Purpose |
|---|---|---|
| `DATABASE_URL` | none | PostgreSQL connection string. Without it the server uses the in-memory store. |
| `DATABASE_SSL` | from `DATABASE_URL` | Set to `off` to connect without TLS (only if the connection fails). |
| `PORT` | `3000` | Listening port (usually set by the platform). |
| `TRUST_PROXY` | `1` | Number of reverse proxies in front of the app. Per-IP rate limits read the client IP from `X-Forwarded-For` counting this many hops from the right; `0` uses the socket address. Too low makes every user share one IP. |
| `APP_TZ` | `Asia/Tehran` | Time zone for group-wide daily state (cheers reset at local midnight). |
| `SESSION_DAYS` | `90` | Account sessions unused for this many days expire; the app asks the user to log in again. |
| `MAX_ACCOUNTS` | `300` | Upper limit on sync accounts. |
| `MAX_PUSH` | `500` | Upper limit on web-push subscriptions. |
| `PUSH_HOSTS_EXTRA` | none | Comma-separated extra push-service domains. Built in: FCM (`fcm.googleapis.com`, `jmtNN.google.com/fcm/send/`), Mozilla, Windows (WNS) and Apple. |
| `VAPID_PUBLIC`, `VAPID_PRIVATE`, `VAPID_SUBJECT` | generated | Web-push keys. If unset, a key pair is generated once and kept in the database. |
| `ADMIN_KEY` | none | Enables the `/api/admin/*` endpoints (names and sizes only, never content) and `admin/backup`. |

## API overview

All endpoints are under `/api/` and use JSON.

| Area | Endpoints |
|---|---|
| Accounts | `acct/register`, `acct/login`, `acct/logout`, `acct` |
| Sync | `sync/stat`, `sync/list`, `sync/get`, `sync/push`, `sync/pull`, `sync/drop` |
| Groups | `groups`, `join`, `group`, `me`, `member`, `kick`, `group/cheer`, `group/suggest` |
| Web push | `push/key`, `push/sub`, `push/test`, `push/done` |
| Admin | `admin/accounts`, `admin/account`, `admin/groups`, `admin/group`, `admin/member`, `admin/owner`, `admin/backup` |
| Other | `health` |

## Repository layout

| Path | Contents |
|---|---|
| `index.js` | HTTP server, API, rate limits, static files (cached, brotli/gzip, ETag), Content-Security-Policy for the app page (`script-src 'self'`) |
| `storage.js` | PostgreSQL and in-memory stores (same interface) |
| `push.js` | Web push: subscriptions, VAPID, scheduling |
| `group-board.js`, `dates.js`, `prayertimes.js` | Shared logic |
| `index.html`, `app.css`, `app.js`, `sw.js`, `manifest.webmanifest`, icons | The web app (PWA) |
| `backup.js`, `restore.js` | Database backup (download + verify) and restore |
| `quran.json`, `fonts/`, `tools/build-quran.cjs` | Offline Quran reader data (Arabic text) and the Amiri Quran font; loaded on first use and cached by the service worker |
| `*.test.js` | Tests (`node --test`) |
| `native/android`, `native/windows` | Android app and Windows tray app |
| `.github/workflows/` | CI and release workflows |

## Backup and restore

```sh
ADMIN_KEY=... node backup.js https://your-server.example mizan-backup.ndjson   # download + verify
DATABASE_URL=postgres://... node restore.js mizan-backup.ndjson               # load into a database
```

The backup is one JSON row per line (all tables except login sessions) and ends with a completion line; `backup.js` writes to `.part` and renames only after counting every row, so a cut download never looks valid. `restore.js` verifies the whole file first and never overwrites: rows that already exist are skipped, so it is safe on an empty database and fills gaps on a live one. People sign in again after a restore. The file contains password hashes and encrypted user data: keep it private and never publish it (for example as a CI artifact in a public repository).

**Windows, no Node needed:** double-click `tools/backup-windows.bat`. It asks for the admin key once (optionally stored encrypted for your Windows user), downloads, checks that the file is complete and keeps the newest 12 in `Documents\MizanBackups`. Use `-ForgetKey` to forget a stored key.

## Deployment and CI

- Hosted on Enzonic (Node.js 22). **Production branch is `release`.**
- `Tests` workflow: on every push to `main` and every pull request it runs `npm test`; a separate job runs `npm audit` (high and above) and never blocks a release.
- After the tests pass on `main`, the `promote` job fast-forwards `release` to that exact commit, so a failing commit never reaches production.
- Keep replicas at **1**: rate-limit counters and the push scheduler live in process memory, so more replicas would duplicate push notifications.
- After changing the proxy setup, open `/api/health` from a phone on mobile data and check that `ip` is your real IP; otherwise adjust `TRUST_PROXY`.
- Windows releases are built by `windows-release.yml` and `installers.yml`; Android APKs are published under GitHub Releases.

## Third-party data

- `quran.json`: Arabic Uthmani text from the [quran-json](https://github.com/risan/quran-json) package (licence **CC BY-SA 4.0**; text from the Noble Quran Encyclopedia). `tools/build-quran.cjs` rebuilds it and re-encodes the legacy open-tanween code points (U+0656/0657/065E) to U+08F0–08F2 so the font can draw them. Keep the attribution and licence when redistributing this file.
- `duas.json` contains 66 selections from *Mafatih al-Jinan* by Shaykh Abbas Qomi, from [OpenShiaLib/mafatih-al-jinan](https://github.com/OpenShiaLib/mafatih-al-jinan/blob/73459fa9dc36148a04ab601996cc816779583ac0/content/ar/book.json). Download that exact raw file and run `node tools/build-duas.cjs book.json`. `ch` and `blocks` are zero-based source indices. The builder selects the readings, normalizes Arabic letter forms and records individual corrections in `edits`. Directions are separate from recitations. `tools/duas-fa.txt` contains Mizan’s own draft Persian renderings with Arabic alignment cues, **not** translations from OpenShiaLib or the author. Both the texts and translations need editorial review against a printed edition.
- `fa-khorramshahi.json`: Persian translation by Baha'oddin Khorramshahi, taken unchanged (apart from trimming trailing spaces) from the [Tanzil](https://tanzil.net) edition republished in [fawazahmed0/quran-api](https://github.com/fawazahmed0/quran-api) (`editions/fas-bahaoddinkhorra.json`). The translation remains the work of its translator; it is shown with attribution and is optional in the app. `tools/build-quran-fa.cjs` rebuilds it and checks it against `quran.json`.
- `fonts/amiri-quran-arabic.woff2`: [Amiri Quran](https://github.com/aliftype/amiri) font, SIL Open Font License 1.1 (`fonts/OFL-AmiriQuran.txt`).
