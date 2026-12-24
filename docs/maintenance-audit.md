# Maintenance audit — December 24, 2026

## Removed

- `scripts/verify-original-startup.mjs` and `scripts/verify-startup-repair.mjs`: obsolete one-off startup verification scripts that are not part of the current check pipeline.
- `scripts/generate-brand-icons.mjs`: overlapping older icon generator; `scripts/prepare-brand-assets.mjs` is the maintained asset-preparation script.
- `src-tauri/gen/schemas/`: generated Tauri schemas already excluded by `.gitignore`; Tauri regenerates these as needed.
- Duplicate root copies of `GmailDock-Intro.json` and `GmailDock-Logo.webp`; identical runtime copies remain under `ui/assets/`, where the app and asset-preparation script use them.
- The unused npm `lottie-web` dependency and its lockfile entry. The app still uses the checked-in runtime file `ui/vendor/lottie.min.js`, which remains required by the splash screen.

Historical release notes, OS-specific icons, current runtime assets, `injected.js`, tray/settings code, and the app's generated-permission source files were retained.

## Repairs

- Changed repository links, release metadata, About-menu repository identity, and updater endpoint to `BenTheGreat101000/GmailDock-Custom`.
- Added a release-time guard that blocks tagged releases until the fork has its own updater public key. See [updater setup](updater-setup.md).
- Fixed the release script so it also updates the visible splash-screen version.
- Added a version-consistency check to the npm check pipeline.
- Prevented Ctrl+K / Cmd+K from opening the command surface while the user is typing in a Gmail input, text area, textbox, or contenteditable element; added regression coverage.
- Aligned the package manifest with its existing lockfile and removed the unused npm Lottie package. The checked-in jsdom version requires a newer Node 22 minor release than the previous engine declaration allowed.
- Added explicit local updater-key ignores to `.gitignore`.
- Added the missing `v0.4.0` release-notes file required by the tag validation workflow.

## Validation boundaries

The source archive was readable and its ZIP integrity test passed. JavaScript syntax checks and the version consistency check were run in the audit environment. Full npm checks could not be completed because the dependency install could not reach the npm registry. Rust formatting, Clippy, tests, and a native Tauri build were not run because the Rust toolchain was unavailable in the audit environment. A Windows/macOS/Linux interactive Gmail sign-in test is still required before a release.
