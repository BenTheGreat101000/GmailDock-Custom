# Architecture

## Overview

GmailDock Custom is a Rust + Tauri v2 desktop shell that loads `https://mail.google.com/`
in the operating system's webview. It does not implement its own email backend and does
not use a Gmail API OAuth client.

## Components

| Component | Responsibility |
| --- | --- |
| `src-tauri/src/main.rs` | Initializes Tauri plugins, application state, tray, preferences, windows, and background update checks. |
| `src-tauri/src/window.rs` | Creates the intro and Gmail windows, configures navigation, popups, and injected scripts. |
| `src-tauri/src/injected.js` | Small Gmail-page integration for the unread badge and account/apps UI adjustments. |
| `src-tauri/src/injected-ui.js` | Shadow-DOM command surface, keyboard shortcut, quick filters, and workspace modes. |
| `src-tauri/src/tray.rs` | Tray menu, application actions, update notifications, and account controls. |
| `src-tauri/src/preferences.rs` and `settings.rs` | Local preferences UI commands, settings persistence, and side effects. |
| `src-tauri/src/updater.rs` | Checks for and installs signed releases from this repository's GitHub Releases. |
| `ui/` | Intro/splash screen, preferences interface, and local static assets. |

## Data and trust boundaries

Gmail itself remains the source of truth for mail. Search and mail actions are delegated
to Gmail's own interface. The app does not operate a mail server and does not send message
contents to a separate application service. A small settings file and troubleshooting
logs are stored locally. The system webview manages the Google sign-in session.

Email page content is untrusted input. Do not execute scripts or HTML sourced from email
messages, and do not send private messages or credentials to external services.

## Dependencies

- Rust stable and Tauri v2 provide the desktop shell.
- Node.js and npm run the frontend build, checks, and Tauri CLI.
- WebView2 is used on Windows; the system WebKit webview is used on macOS and Linux.
- The resolved dependency versions are recorded in `package-lock.json` and
  `src-tauri/Cargo.lock`.

## Release flow

A `vX.Y.Z` tag runs `.github/workflows/build-release.yml`. CI validates versions and
updater signing configuration, checks the source, builds supported platform bundles,
uploads the updater manifest, and publishes the GitHub Release.
