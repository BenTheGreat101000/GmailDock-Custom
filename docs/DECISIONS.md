# Architecture decisions

## Keep Gmail as the mail backend

**Status:** Accepted

GmailDock renders Gmail's own website rather than implementing Gmail API authentication
or a separate mail backend. This keeps Gmail behavior and account state with Google and
avoids storing message bodies in this app.

## Use the system webview

**Status:** Accepted

The app uses WebView2 on Windows and the system WebKit webview on macOS/Linux instead of
bundling a separate browser engine. This keeps installers smaller, while making some
behavior dependent on the installed webview.

## Preserve upstream licensing and attribution

**Status:** Accepted

The original MIT license and copyright notice remain in `LICENSE`. `UPSTREAM.md` and
`NOTICE` identify the upstream project and original author. Fork-specific changes and
release signing are maintained separately.
