# Implementation status — 0.5.0

## Implemented

Dependency-free offline PWA with a soft vanilla/blush/sage visual theme, floating navigation, decorative paw details, Miko sticker composition and responsive mobile dashboard, Miko mascot, first-use guide, direct entry for food/water/litter/weight, latest care, upcoming appointments, routine progress, searchable record history, consistent local SVG icons, six translated languages, dark theme and browser-supported installation guidance. Accessible form labels, 48px primary controls, safe-area padding, landscape layout and persistent save-conflict messages inside dialogs.

Existing pet creation/edit/archive/reactivation, eleven generic record categories, daily/one-off care and prescribed medication routines, completion history, weight chart, EUR expense totals, JSON export/validated replace restore, and CSV remain available. Data stays in IndexedDB schema v1. Atomic revision checks prevent stale updated tabs from replacing newer records or administrations. Unsaved forms stay open on conflict; copy the draft and reload. No automatic event merge.

Build packaging copies only the self-contained application and verifies offline-shell asset references. The web runtime needs no npm dependencies or external CDN; the optional API uses pg. Test dependencies are locked in package-lock.json.

## Actual validation — 2026-11-27

- `npm run check`: passed syntax checks across app, packages, tools and tests.
- `npm test`: 12 tests passed, including original domain tests, schema-v1 legacy state, simultaneous writers, stale restore rejection, restart and large-history round-trip (2,000 records, archived pet and medication administration).
- Python browser smoke: passed pet creation, weight entry, routine completion/reload, chart, 360px layout, language switching, backup export, malformed rejection, valid restore, stale second-tab rejection and offline reload.
- JavaScript mobile browser suite: passed all five screens at 320/360/390/768/1280px, all six locales at 360px, landscape, dark mode, dialog input, search/edit, text escaping, visible conflict feedback with retained draft, backup/restore and offline reload including cached mascot.
- `npm run build`: passed; production shell assets verified. The full JavaScript mobile suite also passed against the final production build (`CATFAMILY_WEB_ROOT=dist npm run test:mobile`).
- Local preview on port 8080 serves the repository; real browser verification used isolated profiles, never the owner's browser data.

Original starter verification had been blocked by missing PATH tools and browser policies. Those historical blockers were resolved by finding the bundled Node runtime, installing npm/Python Playwright on the secondary disk, and running the browser suites outside the restricted socket sandbox. See LOCAL-TOOLS.md for exact paths and cache relocation.

## Limits

This remains a web release, not the full specification or an Android release. No APK/AAB, Vue/TypeScript migration, Capacitor, SQLite, native notifications, device QA, full onboarding wizard, dedicated medical/vaccine models, attachments/photos, full calendar/recurrence, billing, account-based cloud sharing, public profiles, AI, encryption or a dedicated PDF generator (reports use the browser's print/PDF dialog). Background notifications remain unavailable and are described as such in the app. Installation depends on browser capabilities.

One routine occurrence per day; use separate routines for distinct times. Dates are local wall time; no timezone migration. EUR expenses, kg/g/ml measurements. Plaintext JSON backups replace local data only after validation and confirmation; export first. Close clients running older app code before using multiple tabs. No automatic cross-tab refresh or merge. Browser storage may be cleared; keep backups. Offline requires first load and service worker activation. Translations have not been professionally reviewed. No diagnosis or dose advice. No personal-data requests before opt-in; optional PostgreSQL backup is described below. No paywall.

## Repository and Docker validation — 2026-11-29

- Added Dockerfile, allowlisted Docker build context, Nginx configuration, Compose and deployment instructions. Container runs as UID 101 on port 8080 with `/healthz`; no personal records are stored server-side.
- `npm run check`, `npm test` (12 tests) and `npm run build`: passed for deployment packaging.
- Python browser smoke: passed all eight scenarios, including backup/restore, second-tab rejection and offline persistence.
- Local Docker build/run is unavailable because Docker/Podman are not installed. Actual Docker validation passed in [GitHub Actions run 46276731311](https://github.com/rlocoselli/catfamily/actions/runs/46276731311) for commit `42a60ee`.
- CI passed syntax checks, all 12 unit/repository tests, static build, the mobile browser suite, Docker build and read-only/non-root runtime smoke checks: health, root redirect through an alternate published port, app/module/mascot responses, worker revalidation headers, Git metadata exclusion and UID 101.
- The initial container smoke caught a redirect using its internal port; `absolute_redirect off` fixed the externally published-port case. The subsequent full CI run passed.
- Public source repository: [rlocoselli/catfamily](https://github.com/rlocoselli/catfamily). No production deployment or registry image publication was performed.

## PostgreSQL integration — 0.3.0, 2026-11-29

Implemented in source: web/API/PostgreSQL Compose stack, persistent DB volume, automatic additive schema migration, generated private deployment password, hashed per-device capability authorization, append-only validated snapshots, row-lock revision protection and request idempotency. Browser opt-in, atomic local pending queue, automatic retry triggers, key export and explicit server restore are available in all six languages. Existing IndexedDB schema/records and free JSON export remain accessible.

Local checks: syntax, 14 unit/repository tests and static build passed. Python browser smoke passed all eight scenarios. Generated local deployment credentials were verified as git-ignored, with repeat setup preserving existing values. Full PostgreSQL/Compose validation passed in [GitHub Actions run 46279442554](https://github.com/rlocoselli/catfamily/actions/runs/46279442554) for commit `dd11424`: all 14 unit/repository tests, static build, mobile suite, real Compose startup, non-superuser application role, authorization/isolation, input validation, idempotency, concurrent writes, preserved medication events, opt-in privacy, automatic upload, durable offline queue, restore in another browser and database/API restart persistence. Nginx dynamically re-resolves the API address after restart. Local Docker is still absent. This is optional per-device server backup, not account-based family synchronization. Disabling upload preserves historical server snapshots. Key rotation/revocation, server-side deletion UI, app-level encryption and retention management are not implemented.

## Accounts — 0.4.0

Implemented email/password registration, login, logout, current-password change and one-use recovery-code reset. Passwords use salted scrypt (N=32768,r=8,p=3); sessions are random opaque tokens with only SHA-256 hashes stored in PostgreSQL, 7-day expiry, HttpOnly/SameSite=Strict cookies and Secure by default. Sensitive writes require same-origin validation, JSON, a custom request header and current account binding. Password changes/recovery revoke previous sessions. Auth attempts and concurrent password derivations are limited. No passwords/session secrets enter the browser export or app bundle.

Local IndexedDB account workspaces are separate from guest data. Existing guest records and legacy backups remain intact. Switching/logout changes workspace and reloads other tabs; stale account writes are rejected. Offline account data remains device-local and is not app-encrypted. Guest mode still requires no login or API request. Account backup is opt-in; another browser logs in and explicitly restores. An empty account can claim a legacy backup, revoking the old bearer key without deleting historical snapshots.

Local syntax checks, 17 tests and build passed. Full auth API/browser/Compose validation passed in [GitHub Actions run 46280904868](https://github.com/rlocoselli/catfamily/actions/runs/46280904868) for commit `9926ed6`: registration, invalid login, cookie protections, CSRF and account binding, namespace isolation, legacy claim and bearer revocation, password change/session revocation, logout, one-use recovery, mobile registration, code download, guest/account isolation, authenticated backup, six locales, reload, second-browser restore and session/backup persistence after API/database restart. The existing PostgreSQL and guest mobile suites also passed. Python guest browser smoke passed all eight scenarios. Recovery uses a saved code, not email: SMTP, email verification, MFA, account deletion and family roles are not implemented. Public hosting requires HTTPS and Secure cookies; localhost HTTP testing explicitly sets SESSION_COOKIE_SECURE=false. No default application user/password is seeded.

## Statistics — 0.4.1

Reworked the statistics screen into mobile-friendly pastel metric cards, 7/30/90/365-day controls, selected-pet/date context, weight/food/water/expense chart tabs, daily value tables, diary coverage and completed-care counts, and category distribution links to full history. Weight points use real calendar spacing and the last weighing per day. Food/water/EUR expense totals compare with the immediately preceding equal-length calendar period; missing baselines and zero baselines never produce invented percentages. Missing amounts remain null while explicitly recorded zero remains zero. No clinical classification or medication adherence is inferred.

`packages/analytics/summary.js` owns pure aggregations; `packages/ui/statistics.js` owns rendering. Calendar arithmetic uses UTC day ordinals to avoid DST-length errors while record dates retain their local calendar interpretation. Bar charts combine up to 12 intervals, label observed-day coverage and distinguish empty intervals; expandable daily values provide an accessible exact alternative. Records and account/storage schemas are unchanged.

Local syntax checks, 23 tests, static build, Python guest browser smoke and the dedicated statistics browser suite passed. Dedicated checks cover calculations, proportional date spacing, explicit zero vs missing data, daily table, range switching, large totals, selected-pet isolation, 320/360/390/768/1280px, six locales, dark mode and offline reload. The final production build and full regression pipeline passed in [GitHub Actions run 46284903673](https://github.com/rlocoselli/catfamily/actions/runs/46284903673) for commit `e4fbfa1`, including statistics focus retention, general mobile, account login/recovery, real Docker/PostgreSQL backup and restart persistence. The local preview serves only dist/ on port 8080, keeping .env outside the web root.

## Mobile reports and illustrations — 0.5.0

Mobile-first report hub accessible from Home and Statistics: overview, health/care, food/water/litter and EUR expenses. Reports filter the selected cat and an inclusive custom period up to 366 days. Personal observations and prescribed instructions are excluded by default and included only through an explicit checkbox. Records, archived medication confirmations and raw data remain unchanged.

Preview renders up to 50 entries for mobile performance; standalone HTML/CSV downloads and the print document include every selected entry. HTML exports escape owner content, CSV mitigates spreadsheet formulas, and authentication/session/recovery metadata is never projected into reports. Browser print/PDF is user-driven; it is not an in-app PDF binary generator. Native share, when available, shares only a text summary (no observations or full history); otherwise a TXT summary download is offered. Nothing is published or sent automatically.

Three new Miko images were generated from the original mascot reference, optimized with transparent WebP and cached for offline use: reports 22,002 bytes, care 21,738 bytes, food 19,548 bytes (63,288 bytes total). PNG sources and final prompts are retained; sources are excluded from deployment image contexts. The complete self-contained web build is approximately 344 KB in this environment. Images are decorative; all actions and labels remain accessible as text.

Local syntax checks, 28 tests, production build, Python guest smoke and dedicated report browser checks passed. Browser checks cover real HTML/CSV downloads, privacy defaults, all-entry print DOM and print CSS, native-share invocation via a mock (no real recipient), category/pet isolation, 320–1280px, six locales, dark mode and offline images/downloads. Native mobile print/share sheets and physical devices have not been tested. Full CI passed in [run 46319315010](https://github.com/rlocoselli/catfamily/actions/runs/46319315010) for commit `6c8db9a`: 28 tests, production build, general mobile, statistics and reports suites, actual Docker/API/PostgreSQL startup, login/recovery, backup and restart persistence. Offline suites explicitly navigate after worker installation when a controlling worker is not yet attached. The final reports suite also covers landscape orientation.
