# CatFamily — instructions for Codex

Read `SPECIFICATION.md`, `ROADMAP.md`, `docs/STATUS.md` and `docs/ARCHITECTURE.md` before editing. The specification is target scope, not evidence of implementation. Work in small, testable changes. User-facing default language is pt-BR; keep six translations in sync. Never expose private keys or fabricate test/build results.

## Repository skills
Use the relevant local skill (`.agents/skills/<name>/SKILL.md`); open the file explicitly if the client does not discover skills automatically.
- `catfamily-product`: feature selection, UX and acceptance.
- `offline-data`: data migrations, validation, backup, offline/sync.
- `android-capacitor`: native shell, notifications and release readiness.
- `cat-care-safety`: veterinary boundaries, medication logs, privacy.
- `quality-release`: regression tests, accessibility, packaging.
- `i18n-mobile`: six locales and responsive UI.

## Rules
- Preserve existing records; migration must be non-destructive and tested. Export/restore stays free.
- Never diagnose, recommend medication/dose, or silently resolve conflicting administrations.
- Use text nodes or framework escaping for user content. Validate imported data; do not log personal records. No cloud requests without explicit opt-in.
- Keep native notifications disabled until proven; no mock billing, backend or native bridge presented as working.
- Current build is dependency-free PWA (network unavailable during creation). Move to Vue 3/TS/Vite/Pinia/Chart.js/Capacitor incrementally, not a destructive rewrite. Keep existing web data accessible.
- Run `npm run check`, `npm test`; run `python tests/browser_smoke.py` if browser and Playwright installed. Report actual results and blockers. Update status, roadmap and changelog.
- Do not use production credentials or deploy without explicit instruction.
