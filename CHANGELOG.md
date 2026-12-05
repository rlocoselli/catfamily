# Changelog

## 0.8.3 — 2026-12-05
- Fixed the actual Android routing failure: Capacitor HTML5 routing serves the root index for extensionless folder paths. Startup now uses /apps/web/index.html; the root fallback also redirects to that absolute file, preventing the previous folder redirect loop. No origin or record migration.
- Signed 0.8.3 (6) uploaded and submitted to production review on 2026-12-05; Google checks/review pending.
- Added a browser regression harness matching the installed Capacitor routing rule, covering startup, legacy folder/root entry, real UI boot and record persistence; added it to CI. This simulates routing and is not a native-device test.

## 0.8.2 — 2026-12-04
- Attempted to fix Android startup with appStartPath=/apps/web/. This did not account for Capacitor HTML5 routing and did not resolve the link page; superseded by 0.8.3. Scheme, hostname and local records remained unchanged. Android versionCode 5, submitted to production review on 2026-12-04.

## 0.8.1 — 2026-12-02\n- Prepared signed Android AAB/APK (versionCode 4) with current web features and offline privacy pages; upload key stays owner-local outside Git. Production submission covers 178 countries/regions and is in Google review, not yet observed publicly live.
- Expanded touch presets across every diary category, care tasks and categorical pet details. Added contextual observations before free text, preserving existing notes and preventing duplicate additions. Common choices stay visible; previous custom titles are separate. Suggestion taps no longer focus text inputs/open the keyboard. Six locales, explicit save and blank medical measurements/instructions retained.
- Added six complete static/offline privacy notices with publisher-provided contact and explicit local/optional-online disclosures, available from Profile and editor dialogs. Added data-processing inventory and rights/incident operations plan referencing primary LGPD/RGPD/CNIL/ANPD sources. Draft status retains real identity, hosting, retention and deletion limitations; no compliance certification, server data change or deployment.
- Added Miko’s explainable offline tips: deterministic per-cat rules for upcoming appointments, unrecorded scheduled occurrences, unknown water measurements, weight-history charts and diary/report entry points. No AI/API calls, inferred consumption, diagnostic scores or medication catch-up advice.
- Added a playful illustrated water questionnaire: measured consumption, observed drinking without measurement or refreshed bowl. Editable ml shortcuts/custom amount, back navigation and explicit review/save. Unknown/unmeasured amounts remain null. Original lightweight SVG illustrations and Miko work offline in six locales.
- Added touch-friendly title suggestions for records and care tasks, using local history scoped to the selected cat and category plus translated everyday labels. Suggestions remain editable and require explicit save.
- New measurements start empty; changing record type clears the quantity to prevent carrying a value between units. Existing record values remain intact on ordinary edit.
- Added decimal keyboard hint, current-date/time shortcut and six-locale explanatory copy. No external suggestions service, prescription inference or storage migration.

## 0.8.0 — 2026-11-30
- Added configurable Google sign-in for web/API with official token verification, cookie-bound nonce, explicit password-proven account linking and six-language UI; disabled without the publisher's Client ID.
- Preserved guest/account storage and password/recovery access; no automatic email-based account merge or native WebView Google login.
- Added complete Google Play artwork/listing handoff in six locales, 42 real-UI screenshot candidates, original promotional art, policy/data review drafts and integrity checks.
- Added release-only permission overlay, unsigned AAB build/audit and publishing guides; no upload, release key or production deployment.
- 45 tests plus mobile, original smoke and consent/account/family browser checks passed.

## 0.7.1 — 2026-11-30
- Added a mobile Miko launch splash with cream/blush/sage styling, gentle motion, dark mode and six-locale copy.
- Actual-ready/error dismissal, independent keyboard skip, reduced motion and offline packaging; no fixed loading delay or record changes.
- Added splash viewport/accessibility/bootstrap browser coverage and screenshot; Android version advanced to 0.7.1.

## 0.7.0 — 2026-11-30
- Mobile calendar lists, multiple care times, explicit occurrence outcomes, responsible person and preserved instruction/title history.
- Expanded cat profile, contacts, selected-pet photo, quick-entry suggestions, searchable attachment library and full photo preview.
- Local PDF generation with six-locale text, record selection, opted-in images and attached PDF documents.
- Currency-isolated expense categories, budgets, pet comparisons and deterministic monthly expense plans with explicit registration.
- Optional PostgreSQL care boards, private invitations, owner/caregiver/viewer authorization, authenticated authors, explicit revision conflicts and revocation.
- Incremental Vue/TypeScript/Vite and Capacitor Android debug build with Miko branding; native notification release gate remains disabled pending real-device validation.
- Added planning/PDF/domain/family database/browser coverage; no destructive data migration or production deployment.

## 0.6.0 — 2026-11-30
- Offline cat photos and up to three image/PDF attachments per record, with explicit removal/download and JSON backup/restore support.
- Newly selected images are resized, recompressed to WebP and stripped of source metadata. Bounded file and aggregate snapshot media validation.
- Opt-in photos in report previews, standalone HTML and print; PDF names listed for separate download. Shared text and CSV omit files.
- Optional structured veterinary fields preserve prescribed text; report export requires the personal-notes opt-in.
- Weekly, monthly and yearly tasks with month-end/leap-year behavior and preserved completion identifiers.
- Six-language mobile UI, media browser regression suite and CI integration. Native notifications, family collaboration and dedicated PDF generation remain pending.

## 0.5.0 — 2026-11-29
- Added a mobile report hub with overview, health/care, food/water/litter and EUR expense reports, custom historical periods and selected-cat isolation.
- Added full HTML/CSV downloads, user-driven browser print/PDF and conditional native text-summary sharing. Personal notes default off; previews cap at 50 entries while exports/printing retain all entries.
- Added three original Miko illustrations (reports, care, food), optimized to 63,288 bytes total WebP and cached offline. Sources/prompts preserved; source PNGs excluded from container builds.
- Local checks, 28 tests, build, Python smoke and reports browser/print-media checks passed. Full CI run 46319315010 passed reports, mobile/statistics, login and Docker/PostgreSQL regressions, including restart persistence.

## 0.4.1 — 2026-11-29
- Redesigned statistics for mobile with pastel summary cards, period buttons, switchable weight/food/water/expense charts and expandable daily tables.
- Added previous-period comparisons, diary coverage/completed-care counts and category distributions with working history links.
- Corrected weight point spacing to elapsed calendar time; explicit zeros and missing measurements remain distinct. Daily weight uses the last reading; no health labels or missed-dose inference.
- Added six-locale strings, six aggregation tests and dedicated statistics browser coverage. Local checks, 23 tests, build, Python smoke and statistics browser suite passed. Full CI run 46284903673 also passed production statistics, mobile, account and Docker/PostgreSQL regressions; period/chart buttons preserve keyboard focus.

## 0.4.0 — 2026-11-29
- Added email/password accounts, salted scrypt hashing, persisted/revocable HttpOnly sessions, logout, password change and single-use recovery-code reset.
- Added six-language mobile account forms, separate guest/account IndexedDB workspaces and account-bound automatic backup. Legacy backup claim preserves history and disables the old bearer key.
- Added CSRF/origin/account-binding checks and credential throttling; Secure cookies default on. Local HTTP uses explicit SESSION_COOKIE_SECURE=false.
- Syntax, 17 tests, static build and Python guest browser smoke passed. Final CI run 46280904868 also passed real Docker/PostgreSQL authentication, six-locale mobile account flows, legacy migration and session/backup persistence after restart.

## 0.3.0 — 2026-11-29
- Added PostgreSQL 17 with a persistent Compose volume and health-ordered API/web startup; additive migrations run automatically.
- Added a Node API reusing domain validation, hashed capability authorization, immutable snapshots, revision checks and idempotent writes.
- Added six-language opt-in server backup, durable offline pending uploads, recovery key export and explicit restore without changing local schema or exporting secrets in JSON backups.
- Added database/API/browser integration and restart tests in CI. Local syntax checks, 14 tests, Python browser smoke and build passed. CI also passed actual Compose/PostgreSQL/browser integration, least-privilege application role and restart persistence (run 46279442554).

## Deployment packaging — 2026-11-29
- Initialized version control and prepared a private GitHub repository.
- Added multi-stage Docker image with unprivileged Nginx on port 8080, health check, cache/security headers and explicit build-context allowlist.
- Added read-only Compose service, deployment instructions and GitHub Actions web/mobile/container checks.
- Local syntax checks, 12 unit/repository tests, static build and Python browser smoke passed. GitHub Actions also passed the mobile suite, actual Docker build and non-root/read-only container smoke; alternate published ports are supported with relative redirects.

## 0.2.1 — 2026-11-27
- Softer mobile visual theme: vanilla/blush/sage palette, stitched hero outline, Miko sticker composition with hearts and paws, pastel quick actions and floating bottom navigation.
- Matched dark palette, decorative SVGs hidden from assistive technology, existing six-locale labels retained, reduced-motion support preserved. No storage schema changes or new image downloads.
- Syntax checks, 12 tests, production build, six-locale mobile regression and Python browser smoke passed.

## 0.2.0 — 2026-11-27
- Mobile dashboard with quick records, latest care, upcoming appointments, first-use guide and searchable history; consistent local icons, refined dark theme, safe areas and six-language accessibility labels.
- Original Miko mascot created with image generation; transparent mobile WebP weighs 28 KB. Source and final prompt retained in project.
- Stale saves/restores verified using atomic IndexedDB transactions. Conflicts stay visible inside open dialogs and preserve the draft.
- Reproducible static build and locked development dependencies; no external runtime dependencies or personal-data requests.
- Local Node/npm and browser tests configured. Browser cache moved to secondary disk with SHA-256 verification, freeing 685 MB (decimal) on the main disk.
- Syntax checks, 12 unit/repository tests, Python browser smoke and mobile browser regression passed, including the final production build. Mobile checks cover five widths, six languages, dark mode, search/edit, safe rendering, restore and offline mascot/data.

## 0.1.1 — development
- Atomic IndexedDB revision protection rejects stale saves and restores across updated tabs, preserving existing schema-v1 records.
- Persistent conflict message in six languages keeps unsaved forms open for copying before reload.
- Added two-tab browser regression coverage; execution blocked here by missing Node/npm and Playwright.
- Refreshed offline shell cache.
## 0.1.0
- Starter web offline-first: perfis, registros, rotinas, estatísticas, exportação/restauração, i18n, tema escuro.
- Identidade Miko e shell responsivo.
- 8 testes de domínio aprovados; smoke de navegador bloqueado pela política de acesso local.
- Especificação consolidada, roadmap, AGENTS.md e seis skills de repositório.
- Vue/Capacitor/SQLite e notificações nativas pendentes; registry npm inacessível no ambiente de criação.
