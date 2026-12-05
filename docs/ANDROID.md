# Android development build

Capacitor 8.6.3 wraps the existing offline app without replacing its IndexedDB origin or deleting web records. Vue 3/TypeScript is introduced incrementally in the native status component; Vite bundles that component and the PDF generator. The main web app remains an ES-module PWA. SQLite migration is not implemented; export/import is the explicit transfer between the website and the separate Android origin.

Requirements: Node >=22, JDK 21, Android SDK platform 36 and build tools, Gradle dependencies. Dependencies are locked in package-lock.json. No release signing key is included. System Android backup is disabled. Miko's existing SVG was adapted into an Android vector icon and splash graphic.

```sh
npm ci
npm run check
npm run check:types
npm test
npm run android:sync
# Set JAVA_HOME to a JDK 21 installation and ANDROID_HOME to your Android SDK.
cd android
./gradlew :app:assembleDebug --no-daemon
```

Output: `android/app/build/outputs/apk/debug/app-debug.apk`. This is debug-signed for development, not a Play Store release. `adb install -r` may be used after connecting and authorizing a test device. Do not uninstall an existing app containing records without exporting them first.

The current Android build is local-only: relative API calls do not reach a production backend. Accounts and online family boards are available through the website with its configured same-origin API. Native save/export uses the platform share sheet via Filesystem cache and Share; this path has compiled but has not been tested on hardware. The OS/app cache may retain exported files until cleared by the system. There is no production server URL, signing credential or embedded owner record in the app.

## Notification release gate

`packages/notifications/plan.js` has a hard false gate, `NATIVE_NOTIFICATIONS_VERIFIED`. No notification permission is requested or schedule installed while it is false. A deterministic, bounded rolling plan skips recorded occurrences and nonexistent DST times. Candidate ID collisions reject the plan. The adapter checks permission and replaces pending schedules only after the release gate is deliberately changed following device validation. No reminder records an administration.

Required physical-device validation before enabling: permission denied/allowed/revoked; app closed; reboot; timezone and DST gaps/folds; edits/cancellations; duplicate prevention; battery restrictions; archive/end dates; multi-time medications; account switching/cancellation; refresh of the bounded seven-day horizon. Test exact-alarm capabilities and user-visible limitations before promising precise timing. The plan is a foundation, not a proven background reminder service.

## Local validation — 2026-11-30

An initial debug APK compiled successfully with Microsoft OpenJDK 21 (download checksum verified), SDK 36 and Gradle 8.14.3. `adb devices -l` returned no attached devices. Physical install, persistence after force-stop, native sharing, print and notification delivery remain untested. Rebuild the APK after changing web sources: `npm run android:sync` followed by Gradle.

0.7.0 APK verification: 6,166,706 bytes; ZIP integrity passed; current v0.7.0 web assets confirmed inside the APK; APK Signature Scheme v2 verified by Android apksigner. SHA-256: `0029c927d72b1234e01f62d78926acebcf72790634a65775788cde97e117425d`. This confirms packaging/signature integrity, not hardware behavior. Full web/API/container CI passed in [run 46371840136](https://github.com/rlocoselli/catfamily/actions/runs/46371840136).

## 0.7.1 splash build

The final APK includes the Miko web launch scene and higher-contrast mobile copy. Build, ZIP integrity and Android signature verification passed. Size: 5,561,426 bytes. SHA-256: `033c576c319061aa3f2ecda980d16ca186cdba9116f80890a62612fb863f46e8`. This supersedes the 0.7.0 artifact above. Physical-device appearance remains untested.

## 0.8.0 release handoff

The local Android edition has versionCode 3 and target SDK 36. `android/app/src/release/AndroidManifest.xml` removes the inactive notification, exact-alarm, boot and wake permissions from release artifacts. `:app:bundleRelease :app:assembleRelease` compiled successfully; aapt confirmed the release permission set and version/SDK fields. The AAB has no signature blocks and must be signed with the publisher’s upload key before Play submission. See `publishing/google-play/RELEASE-AUDIT.json` and the handoff ZIP. No physical-device test or store upload occurred. Optional Google web/API sign-in does not enable Google accounts inside this local Android shell.

## 0.8.1 signed preparation — 2026-12-02

VersionCode 4 packages the guided water diary, local rule tips, touch presets and six offline privacy notices. Release AAB/APK compile with an owner-local upload key. The key and password are in ~/.local/share/catfamily/signing (0700 directory, 0600 files), outside the web-served workspace, Git and publishing ZIPs. Keep a separate owner-controlled secure backup of both files; never send them in chat or commit them. No key from another app was reused.

Run tools/android-release.py without --create-key for future signed builds; --create-key refuses to overwrite existing material. Gradle receives paths/passwords only through process environment. Do not hard-code credentials in Gradle or web assets. The signed AAB artifact normalizes ZIP entry ordering so the JAR manifest precedes signed entries; entry bytes are unchanged and jarsigner verification passed. APK verification passed with apksigner. Upload certificate SHA-256: 595b123d82ee15fdd557a1b68e91622409f6517e62eb09cc4ff12776d974e8a8.

AAB: publishing/google-play/artifacts/catfamily-0.8.1-signed.aab.
APK for owner testing: publishing/google-play/artifacts/catfamily-0.8.1-signed.apk.
Physical-device QA remains unperformed: no authorized Android device was connected. Signed does not mean published, reviewed or production-ready. The public privacy URL initially returned 404, then was observed as HTTP 200 with matching content. Production review submission was confirmed on 2026-12-02; The Console shows Changes in review; public approval remains pending.

## Direct startup — 0.8.3
Capacitor server.appStartPath must be /apps/web/index.html. The 0.8.2 folder path /apps/web/ was insufficient: WebViewLocalServer HTML5 mode returns the root index for paths whose last segment has no dot. The old relative root redirect re-entered that fallback instead of the application. The new absolute root redirect also targets /apps/web/index.html. The local HTTPS scheme and localhost hostname remain unchanged, preserving existing Android IndexedDB records. Android versionCode advances to 6; use the existing owner upload key.

After npm run android:sync, run npm run test:android-startup. This browser harness serves the synchronized native assets using the installed Capacitor's HTML5 routing rule and checks real UI startup, legacy entry redirects and retained records. It is not a physical-device/emulator test.
