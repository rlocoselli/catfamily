# Roadmap — CatFamily

## 0.8.3 Android routing correction — 2026-12-05
- Replaced the insufficient folder start path with the explicit bundled HTML file and corrected the root fallback redirect. Added a Capacitor-routing browser regression harness to CI. Signed 0.8.3 (6) accepted and submitted to production review on 2026-12-05; Google checks/review and native-device QA remain pending.

## 0.8.2 Android direct launch — 2026-12-04
- Configured native startup at /apps/web/ to bypass the root redirect/link. Signed 0.8.2 (5), uploaded to production and submitted for review on 2026-12-04. Google quick checks/review and real-device validation remain pending.

Product direction: always prioritize mobile application use, readable reports, lightweight original imagery, offline access and six-locale accessibility.

## 0.1.0 — Web starter (delivered)
- Local pet CRUD/archive; generic records for eleven categories, daily/one-off care/medication tasks, completion history; weight chart, expense totals; JSON export/replace restore, CSV; six-language UI, dark theme; service worker cache.
- Unit tests executed; browser smoke blocked in creation environment. Not yet Phase 1 complete.

## 0.2.0 — Mobile experience and verified offline foundation (delivered)
- Original Miko illustration optimized to 28 KB WebP, responsive dashboard, quick entries, latest care, upcoming appointments, first-use guide, history search, consistent icons and six-locale accessibility labels.
- Installed local test tools on secondary disk; moved and checksum-verified browser cache to free main-disk space.
- Atomic revision checks verified for legacy data, simultaneous writers and rejected stale restores; medication events remain intact. Explicit copy/reload on conflict, no automatic merge.
- Reproducible static build, npm lockfile, unit/repository tests, Python browser smoke and JavaScript mobile/offline suite. Browser tests cover 320–1280px and six locales. Native device validation still pending.

## 0.2.1 — Mignon visual refinement (delivered)
- Soft vanilla/blush/sage mobile theme, Miko sticker composition, decorative paws, pastel controls and floating navigation. Dark theme and six-locale mobile checks retained.

## Repository and container packaging — 2026-11-29
- Private Git repository, multi-stage Dockerfile, unprivileged Nginx, read-only Compose service, health endpoint and deployment/origin-migration instructions.
- GitHub Actions validates the web build and mobile browser flow, builds the deployment image and smoke-tests its actual responses.

## 0.3.0 — Optional PostgreSQL backup
- Compose web/API/PostgreSQL, persistent volume, additive startup migration, generated deployment password and shared domain validation.
- Opt-in automatic backup, durable offline queue, revision/idempotency protection, separate recovery key and explicit server restore. No silent administration merge.
- Account-based sharing, key rotation/revocation, retention policy tooling and full multi-device synchronization remain future work.

## 0.4.0 — Account authentication
- Email/password registration, secure server sessions, logout, password change and one-use account recovery code.
- Account-isolated local/remote backups; existing guest records preserved. Explicit legacy backup claim disables old bearer access.
- Email verification/delivery, MFA, deletion, family roles and automated multi-device merging remain future work.

## 0.4.1 — Statistics experience
- Responsive metric cards, chart metric tabs and calendar-period controls; daily tables and real-time weight spacing.
- Equal-length previous-period comparisons, explicit unknown vs zero, diary coverage/completed care and category history drill-down.
- Six-locale, mobile/dark/offline browser and aggregation regression coverage; no data-schema changes or diagnostic interpretation.

## 0.5.0 — Mobile reports and original imagery
- Four report types with selected-cat/custom-period filters, privacy-aware previews and full HTML/CSV exports, browser print/PDF and conditional native summary sharing.
- Three new Miko illustrations optimized to 63 KB total and available offline; Home, Care, Statistics and report navigation remain comfortable on phones.
- Pure report projection/export and mobile/print/privacy regression tests; no record/account schema changes.

## Next — Architecture and native foundation
- Install compatible Vue 3/TypeScript/Vite/Pinia/Chart.js/Lucide when registry reachable. Preserve IndexedDB state and migrate with tested adapters. Keep offline bundle self-contained. Add Vite production build, lockfile, lint/typecheck and automated browser suite.
- Add Capacitor Android, SQLite adapter + migrations. Verify create/edit/restart/airplane mode with existing data. Add app icon/splash; run actual Android build and device checks.
- Add live cross-tab refresh with draft-aware conflict recovery before introducing synchronization. Updated clients already reject stale writes atomically.

## 0.3 — Complete offline care
- Dedicated structured medical/vaccine/food/water/litter/weight/profile models; attachment support; units; onboarding; calendar; full task recurrence and administration statuses. Native notifications permission/reboot/timezone/DST tests; accurate display of limitations. Explicit separate dose occurrences.
- Encrypted ZIP backup with manifest, checksums, transactional restore; test corrupted backups and migrations. Finish i18n/a11y and real-device QA. Exit gate: section 41 of specification.

## 0.4 — Commercial
- Financial categories/currencies, documents/PDF, album, advanced charts, safe gamification. Billing and entitlements verified with Google Play sandbox. Privacy policy and store listing review, signed AAB by owner.

## 0.5 — Cloud
- Flask/PostgreSQL auth and tenant authorization, object storage, sync with idempotent event log and conflict resolution, caregiver permissions, public profiles opt-in, subscription validation; no cloud by default.

## Later
- Educational AI with sources, widgets, devices, iOS, other species.

## 0.6.0 — Offline photos and structured care (delivered)
- Cat portraits, bounded image/PDF record attachments and offline JSON backup/restore; mobile six-language controls.
- Explicit photo inclusion in HTML/print reports; optional structured veterinary records with prescribed text, no generated dosing or automatic reminders.
- Weekly/monthly/yearly care recurrence with calendar edge-case tests; 33 Node tests and browser regression suites passed locally.
- Remaining comparison priorities: native Android and tested notifications; multiple medication occurrences/statuses; family invitations, permissions and explicit sync conflicts; full photo album and dedicated PDF export. These require further increments and are not claimed as implemented.

## 0.7.0 — Integrated mobile care (implemented)
- Calendar day/week/month lists, multi-time task occurrences, explicit administration statuses and audit fields; fuller pet profile and actionable veterinary contacts.
- Searchable photo/document album with enlargement; direct local PDF with selected records and opted-in files; six-locale mobile controls and quick-entry suggestions.
- Per-currency/category monthly finances, pet comparisons, budgets and explicitly recorded monthly recurring expenses; legacy EUR data preserved.
- Optional online family care boards with roles, invitations, conflict/idempotency checks, author history and revocation. Explicit copies, not automatic bidirectional diary sync.
- Incremental Vue/TS/Vite integration and compiled Capacitor Android debug shell with Miko icon; notifications remain disabled pending physical-device validation. Native backend connection and SQLite adapter remain future work.

## 0.7.1 — Miko launch splash (delivered)
- Local Miko launch illustration, pastel halo/heart details, wordmark and loading state; mobile portrait/landscape, dark and reduced-motion variants.
- App-ready/error dismissal without an artificial loading delay, independent keyboard-accessible skip, six-locale copy and offline packaging.
- Dedicated splash browser coverage and general mobile/original smoke regression passed; no storage migration.

## 0.8.0 — Optional Google web login and publication handoff
- Implemented Google server verification, nonce/session protection, explicit password-based linking and six-locale consent/errors. Domain configured in setup guide; activation waits for owner-created OAuth Client ID. Native Google/remote API integration remains future work.
- Created six store localizations, icon, six feature graphics, 42 genuine-UI candidate screenshots, source/prompts and verified publishing ZIP with privacy/data review drafts.
- Built unsigned Android release handoff, audited target SDK/version and removed inactive release alarm permissions. Signing, real-device validation, policy hosting/in-app access and publisher inputs remain required before submission.
- 45 unit/domain/database tests and mobile/original/account browser regressions passed; no live Google auth, store upload or production deployment claimed.

## Easier mobile input — 2026-12-01
- Record/task title chips reuse only the selected cat’s local category history, with localized everyday care suggestions and editable free text.
- Explicit current measurements, category-change reset and date/time shortcut reduce accidental stale input.
- Android binaries and store screenshots remain the 0.8.0 handoff; rebuild native assets before packaging this web update.

## Guided water diary — 2026-12-01
- Delivered a mobile question/answer flow with original bowl illustrations, Miko, measured/observed/refreshed choices, custom quantities and explicit review.
- No hydration targets or clinical interpretation; water renewal/unknown observations do not become numeric consumption. Existing records/editors and exports remain accessible.
- Other diary categories retain the direct editor; native artifacts/store captures remain pending rebuild for these web updates.

## Local history tips — 2026-12-01
- Delivered a read-only deterministic rules engine and six-language home panel, up to three prioritized hints with evidence and real actions.
- Appointment preparation, status review, unknown-water observations and weight chart/report organization; no health assessment, token costs, model service or new data upload.
- Native device build and store assets still require regeneration for web updates.

## Privacy notice and operational preparation — 2026-12-01
- Six complete static/offline notices, in-app links, source generator and no-JavaScript public reading. Publisher-provided Grenoble/France contact incorporated.
- Inventory of processing, rights-request procedure, retention/hosting and incident operations documented. Legal identity/address, provider/countries, approved bases/retention and actual deletion implementation remain owner/engineering work before final online policy approval.
- Notices are draft; no certification, deployment or native binary rebuild.

## More touch input — 2026-12-01
- Contextual title choices for all record types and routine tasks; previous custom labels in a separate expandable group.
- Additive everyday observation buttons, with duplicate/length guards and retained manual notes, placed before the textarea.
- Breed and categorical sex/neutering/environment choices keep free text and existing profile values; no prescription, quantity or schedule autofill.

## 0.8.1 — signed Android production submission, 2026-12-02
- Signed AAB/APK include all current guided input, local tips and offline privacy pages; versionCode 4, target 36.
- App created in owner's Play account after explicit approval of Developer Policies/US export and IARC terms. Owner requested production directly and all available countries; production submission covers 178 countries/regions.
- Portuguese listing/artwork, content/finance/health/privacy/data declarations saved; Google quick checks/review pending. No public approval or native-device QA claimed. No tester rollout was launched.
