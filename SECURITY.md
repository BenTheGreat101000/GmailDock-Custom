# Security policy

## Reporting a vulnerability

Please do not open a public issue for a security problem.

Use GitHub's private vulnerability reporting:
<<https://github.com/BenTheGreat101000/GmailDock-Custom/security/advisories/new>>

Include the GmailDock version (shown at the top of the tray menu), your platform, and the steps
needed to reproduce the issue.

## What GmailDock does with your data

GmailDock renders `mail.google.com` in your operating system's webview. It has
no application servers and does not store credentials, message bodies, or
attachments. The unread-count script reads the Inbox count from Gmail's sidebar
and hides the Google Account and Google apps entries. The optional command
surface reads UI labels and attributes to find Gmail's own search field and
native controls; it sends a search query to Gmail only when you submit one and
triggers Gmail's own Compose, Archive, Snooze, and Contacts controls. It does
not send message content to a separate service. Settings and logs stay on
your machine.

The updater contacts GitHub to check for new releases.

## Areas that matter for reports

- The script injected into Gmail (`src-tauri/src/injected.js`).
- Navigation and popup handling (`src-tauri/src/window.rs`).
- The updater and its signature verification.
- Local settings and log files.

## Supported versions

Only the latest release receives security fixes.
