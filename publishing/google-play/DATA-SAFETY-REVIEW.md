# Data safety assessment — publisher review, not a submitted declaration

Scope: local Android 0.8.0, `com.audela.catfamily`, release variant. Do not copy these conclusions to the web edition, a remote-server build, or a later app with accounts/analytics.

## Code and artifact findings

- No Android account registration, configured remote server, personal automatic upload, ad SDK, billing or CatFamily analytics integration is enabled in the current local shell.
- User content can include names of responsible persons, veterinary contacts, photos/documents, expense records and owner-provided care information. It is stored in local IndexedDB in the app's sandbox, without app-level encryption.
- Filesystem writes user-requested exports to app cache; Share opens a user-triggered OS share sheet. The recipient receives the selected content only after the user's action. Exported JSON/CSV/PDF are not app-encrypted. External copies remain under the user's/destination's control.
- Android automatic backup is disabled. The release manifest removes unused notification/alarm/boot/wake permissions while the native release gate is false. Review the generated release-manifest audit, not only the source manifest or debug APK.
- PDFs and imported files may contain personal information or metadata; newly picked images are re-encoded. Do not claim all files are anonymized or encrypted.
- No real-device network or third-party SDK behavior audit has been completed. The app/store/OS must be tested before final submission.

## Candidate form decisions to verify against the exact signed release

| Question | Assessment / owner action |
|---|---|
| Does the developer collect user data off-device? | Candidate: no for this local edition, if final device/network/SDK checks confirm the code behavior. Local processing alone is excluded from collection under Google's guidance. |
| Is data shared? | User-directed file sharing may qualify for Google's specific user-initiated-transfer exception. Confirm the exact flow and form wording; do not make a blanket no-sharing claim for all future builds. |
| Encrypted in transit? | No developer-server transfer is configured. Do not claim end-to-end encryption, encrypted backups or an encryption certification. Follow Console's actual conditional questions. |
| Account creation/deletion? | No account is offered in this Android edition. If accounts become reachable, implement and disclose the required in-app and web deletion paths before changing this answer. |
| Ads / purchases? | No ads or in-app purchase implementation in this release. |
| Privacy policy? | Required even for local-only apps. Final contact details, public HTTPS URL and in-app policy access are still needed. Drafts are provided, not published. |
| Independent security review? | Not performed; do not select a security-review badge. |

## SDK inventory relevant to review

Capacitor core/Android, Filesystem, Share, Local Notifications (inactive), Vue, pdf-lib and fontkit. The Node/PostgreSQL service is a separate deployment and is not a configured backend of this Android shell. Re-check the resolved dependencies and merged release manifest every release. User-triggered phone/email intents invoke other applications; they are not background collection endpoints of CatFamily.

## Sources checked November 30, 2026

- [Google Data safety definitions, local processing and user-initiated transfer](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en)
- [User Data policy, privacy policy and account deletion](https://support.google.com/googleplay/android-developer/answer/10144311?hl=en)

The Play Console publisher remains responsible for the final complete and accurate declarations. This file documents observed implementation and remaining verification; it is not legal certification or an automatic compliance approval.
