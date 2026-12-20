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
| `ADMIN_KEY` | none | Enables the `/api/admin/*` endpoints (names and sizes only, never content). |

## API overview

All endpoints are under `/api/` and use JSON.

| Area | Endpoints |
|---|---|
| Accounts | `acct/register`, `acct/login`, `acct/logout`, `acct` |
| Sync | `sync/stat`, `sync/list`, `sync/get`, `sync/push`, `sync/pull`, `sync/drop` |
| Groups | `groups`, `join`, `group`, `me`, `member`, `kick`, `group/cheer`, `group/suggest` |
| Web push | `push/key`, `push/sub`, `push/test`, `push/done` |
| Admin | `admin/accounts`, `admin/account`, `admin/groups`, `admin/group`, `admin/member`, `admin/owner` |
| Other | `health` |

## Repository layout

| Path | Contents |
|---|---|
| `index.js` | HTTP server, API, rate limits, static files (cached, brotli/gzip, ETag) |
| `storage.js` | PostgreSQL and in-memory stores (same interface) |
| `push.js` | Web push: subscriptions, VAPID, scheduling |
| `group-board.js`, `dates.js`, `prayertimes.js` | Shared logic |
| `index.html`, `sw.js`, `manifest.webmanifest`, icons | The web app (PWA) |
| `*.test.js` | Tests (`node --test`) |
| `native/android`, `native/windows` | Android app and Windows tray app |
| `packages/` | The current Android APK, which `android-release.yml` verifies and publishes (older builds and the Windows installer live under GitHub Releases) |
| `.github/workflows/` | CI and release workflows |

## Deployment and CI

- Hosted on Enzonic (Node.js 22). **Production branch is `release`.**
- `Tests` workflow: on every push to `main` and every pull request it runs `npm test`; a separate job runs `npm audit` (high and above) and never blocks a release.
- After the tests pass on `main`, the `promote` job fast-forwards `release` to that exact commit, so a failing commit never reaches production.
- Keep replicas at **1**: rate-limit counters and the push scheduler live in process memory, so more replicas would duplicate push notifications.
- After changing the proxy setup, open `/api/health` from a phone on mobile data and check that `ip` is your real IP; otherwise adjust `TRUST_PROXY`.
- Android and Windows releases have their own workflows in `.github/workflows/`.
