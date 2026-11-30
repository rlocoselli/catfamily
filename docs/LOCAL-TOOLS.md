# Local development tools — 2026-11-27

Node.js v24.22.3 is available in the Codex bundled runtime and is linked from `~/.local/bin/node`. npm 12.2.3 is installed on the secondary disk with wrappers in `~/.local/bin/npm` and `~/.local/bin/npx`. If needed, run `export PATH="$HOME/.local/bin:$PATH"` in your terminal.

Large tools and caches use `/mnt/storage/development-locoselli/catfamily-tools/`:

- `npm-12.2.3/`, `npm-cache/`.
- `venv/`: Python Playwright 1.65.2 and greenlet 3.5.6.
- `pip-cache/`.
- `ms-playwright/`: existing Chromium 1234 cache moved from `~/.cache/ms-playwright`. Every file was checked with SHA-256 before removing the source copy. The original path is a symlink; 685,353,562 bytes were moved off the main disk. The secondary disk must stay mounted to use these tools.

Only browser cache files were relocated; no personal documents were moved. npm archive integrity was verified against the registry's SHA-512 integrity field. Node Playwright 1.62.1 and fake-indexeddb are locked in `package-lock.json`; `npm ci` installs project test dependencies. Browser binaries are not bundled in the release.

Run the original Python smoke with the installed environment and cached browser:

```sh
CHROMIUM_EXECUTABLE="$HOME/.cache/ms-playwright/chromium-1234/chrome-linux64/chrome" \
  /mnt/storage/development-locoselli/catfamily-tools/venv/bin/python tests/browser_smoke.py
```

For another machine: install Python Playwright, then `python3 -m playwright install chromium`. The JavaScript mobile suite uses `npm run test:mobile`; install its browser with `npx playwright install chromium` when no compatible browser is cached. Both suites use temporary local HTTP servers and isolated browser profiles; they do not modify the user's existing CatFamily records.

JDK 21 for the Android publication handoff is now persisted at `/mnt/storage/development-locoselli/catfamily-tools/jdk-21/jdk-21.0.13.1+2`, downloaded from Microsoft OpenJDK and checksum-verified. Gradle cache remains on the secondary disk. No signing keys are included in the workspace.
