# Architecture

Web UI (`apps/web/src/app.js`, `style.css`) -> domain (`packages/domain/core.js`) -> repository (`packages/database/repository.js`) -> IndexedDB `catfamily` / `state` / `main`. One validated snapshot schema v1, UUIDs for pets/tasks/records, deterministic occurrence IDs for completion. `save` validates then awaits IndexedDB transaction completion; memory state changes after commit. Snapshot writes use optimistic revision checks inside one IndexedDB readwrite transaction. A separate `revision` key preserves schema v1 and backup compatibility. Load reads snapshot and revision together; save compares the loaded revision, aborts stale writers, and commits snapshot plus incremented revision atomically. A stale tab must copy its draft and reload; records and medication events are never automatically merged. Older clients without revision checks must be closed when updating. Future native adapter must implement equivalent async load/save or a normalized repository with explicit migration. The optional PostgreSQL server extension is described below.

`packages/i18n/messages.js` holds six-language dictionary. `apps/web/sw.js` caches shell and modules after first online load. Version cache when modifying shell. Serve the repository root over localhost; module URLs depend on this structure. No CDN. UI uses DOM text nodes, not user HTML. Records use local ISO wall time; completions UTC ISO. Expenses stored integer cents, displayed EUR. Measurements canonical kg/g/ml. No secrets.

Schema v1: `{version,pets[],records[],tasks[],completions[],settings}`. Pets `{id,name,breed,birth,notes,archived}`; records `{id,petId,type,title,date,value,notes}`; tasks `{id,petId,title,kind,repeat,start,end,time,notes,archived}`; completions `{id,taskId,petId,day,at}`. Validate all references and duplicate identifiers before import. Current store migration is creation only; future version must migrate existing data. Backup is JSON, not yet encrypted or checksummed.

## Mobile UI and release tooling

`packages/ui/icons.js` provides local SVG DOM nodes; the UI never inserts user HTML. Miko is a transparent 480 × 509 WebP (28,082 bytes), cached with the shell; the source PNG is retained outside the release payload. `docs/BRANDING.md` records the generation tool and prompt. History search filters title/notes locally without replacing the search field, preserving mobile keyboard focus. Native notifications remain disabled; install prompts are shown only when the browser emits a supported installation event, with manual browser guidance otherwise.

`tools/check.mjs` checks all JS module syntax. `tools/build.mjs` copies the existing URL layout to `dist/` and verifies offline asset references. The build adds no CDN or runtime dependencies. Keep the original host/port/browser profile when previewing to retain access to existing IndexedDB data; another origin has separate storage. Test profiles and temporary test servers are isolated. fake-indexeddb exercises real transaction behavior in repository tests; Playwright suites exercise actual Chromium and the packaged offline shell.

## Container deployment

A multi-stage Dockerfile runs the static build and tests with Node 24, then copies only `dist/` into unprivileged Nginx. The container listens on 8080, uses `/tmp` for runtime files, exposes `/healthz`, revalidates shell responses and preserves the existing URL layout. Compose uses a read-only filesystem with a temporary writable mount. Browser IndexedDB remains the data store; a host/scheme/port change needs user-managed export/restore. The original web-only release had no backend or container volume; the optional extension below adds both.

## Optional PostgreSQL backup — 0.3.0

Compose now orchestrates web → Node 24 API → PostgreSQL 17 with health dependencies and a persistent database volume. Node is an incremental implementation choice: the API reuses the exact JavaScript domain validator instead of duplicating schema-v1 medical-record validation in Python. A future Flask implementation must preserve this API contract. The web bundle remains dependency-free; `pg` is an API dependency only.

`backend/migrations.sql` adds capability-scoped vaults and immutable revisioned JSONB snapshots. `backend/server.js` hashes bearer keys, validates snapshots, serializes writes with row locks, checks `If-Match` revisions and deduplicates UUID request IDs; conflicts are explicit HTTP 409. All statements use bound parameters. Responses are no-store; no CORS, cookie auth or personal-data logging. TLS is required outside localhost. The API/database are not host-published.

IndexedDB schema v1 is unchanged. A separate `serverBackup` metadata key contains opt-in, a 256-bit capability, remote revision and latest pending snapshot/request ID. Local snapshot, revision and queue commit together. `packages/sync/backup.js` flushes only after opt-in, retries persisted requests and never silently merges events. Success cannot clear a newer queued save. Startup/reconnect/foreground/new saves trigger retries; the app stays usable offline. Explicit server restore validates and commits snapshot plus remote metadata atomically after confirmation. The service worker excludes all API requests.

This is per-device server backup with explicit recovery, not automatic bidirectional family synchronization. The recovery key is separately exportable; local JSON exports never include it. Server snapshots are not app-encrypted; capability revocation, account management and automated retention remain future work. Disabling upload does not delete historical snapshots.

## Account authentication — 0.4.0

Additive PostgreSQL tables `app_users` and `app_sessions` preserve all existing snapshots. Passwords are salted scrypt hashes; recovery codes/session tokens are random 256-bit values stored only as hashes. Opaque sessions replace a need for signing keys/JWTs in this increment and permit immediate revocation. Cookies use HttpOnly, Strict same-site, /api/ scope and Secure by default. A custom JSON-request header plus Origin/Fetch-Metadata checks protects cookie writes; backup requests also bind the expected user UUID to prevent a cookie/account switch race. Auth rate limits are per-process; deployment initially targets one API instance.

Account sessions resolve a private backup namespace server-side. Claimed legacy capabilities cannot authorize directly anymore. Password change/reset serializes against user-row locks and revokes all old sessions; logout revokes the current session. Recovery is via a one-use code downloaded at registration/reset; no email delivery or verification is claimed.

IndexedDB still uses version 1 and the same object store. Guest keys remain unchanged. Account snapshots/revisions/queues are namespaced by UUID, and transactions compare the persisted active workspace to reject stale writers. No existing state is deleted. Logout switches to guest; other tabs reload through BroadcastChannel. Account workspaces remain accessible offline on the trusted device, with OS/browser storage protection rather than app encryption. Sessions and credentials are never stored in JSON record exports.

Password hashing uses the 32 MiB scrypt profile (N=32768,r=8,p=3) listed in the [OWASP password-storage guidance](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html). Hashes include a version prefix; any earlier p=1 hashes are verified and upgraded on successful login instead of invalidating credentials.

## Statistics — 0.4.1

Pure period summaries live in `packages/analytics/summary.js`; SVG charts and accessible daily tables live in `packages/ui/statistics.js`. They read validated state, filter the selected pet and date range and never mutate records. Last-per-day weight and summed recorded quantities preserve unknown values. UTC day ordinals provide DST-safe calendar windows and proportional x positions; previous windows have the same number of calendar days. The web build/service worker include both modules, with no external chart/font/network dependency.

Statistics visual QA capture: `docs/statistics-dark.png` uses synthetic records, not personal user data.

## Reports and imagery — 0.5.0

`packages/reports/data.js` builds a read-only public projection for the selected pet and validated historical period; secrets/unknown metadata and notes (unless opted in) are excluded. `export.js` provides escaped standalone HTML, formula-safe localized CSV and a notes-free share summary. `packages/ui/reports.js` renders mobile cards, date filters and a bounded 50-entry preview. Printing builds an ephemeral full-data DOM only on explicit user action, hides app chrome in print media and cleans up after printing. Native Share API use is conditional and user-driven.

Original image assets are mobile WebP cutouts, with sources and exact built-in image-generation prompts documented in IMAGE-PROMPTS.md. All runtime images/modules are packaged and cached locally. No third-party CDN, tracking pixel, image service or owner-data upload is added. Keep mobile touch targets, safe areas, contrast, reduced motion and six locales as defaults for future reports and visual work.

## Offline media and care — 0.6.0

Additive optional schema-v1 fields: pets.photo `{name,type,data}`; records.attachments (up to three of that shape); records.care `{product,prescribedDose,route,veterinarian,batch,nextDate}`. Domain modules `media.js` and `care.js` validate the same snapshot in browser and API. Data URLs are embedded so IndexedDB transactions, revision checks, account backup queues and JSON restores remain atomic without orphan files. Limits keep media below existing 20 MiB request/import ceilings; general record size can still reach that pre-existing ceiling. No attachment requests or third-party storage are introduced.

`packages/media/files.js` handles browser image re-encoding and validated binary downloads. PDFs have no inline viewer. Report public projections exclude files and care details by default, independently enabling media and personal observations. HTML embeds image data only; print renders selected images, and PDFs are listed by filename. Browser print remains the PDF path. Weekly/monthly/yearly recurrence uses UTC calendar dates without changing old occurrence IDs or completion history. No family synchronization or native notification bridge is introduced.
