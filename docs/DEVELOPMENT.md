# Development guide

## Prerequisites

- Windows: Windows 10/11, WebView2 Runtime, Node.js meeting the `engines` range in
  `package.json`, and Rust stable with `rustfmt` and `clippy`.
- macOS/Linux: Node.js, Rust stable, and the platform prerequisites listed in the
  [Tauri v2 setup guide](https://v2.tauri.app/start/prerequisites/).

Check the exact Node.js minimum in `package.json`; the lockfile may require a newer
minor release than an older Node.js 22 installation provides.

## Setup

```powershell
npm ci
npm run dev
```

## Checks

```powershell
npm run check
cargo fmt --manifest-path src-tauri/Cargo.toml -- --check
cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings
cargo test --manifest-path src-tauri/Cargo.toml
cargo check --locked --manifest-path src-tauri/Cargo.toml
```

## Build

```powershell
npm run build
```

Local bundles are written below `src-tauri/target/release/bundle/`.

## Publishing

For a first-time public repository setup, run:

```powershell
.\scripts\Publish-To-GitHub.ps1
```

That script initializes repository metadata, verifies the project, creates the public
GitHub repository, generates a fork-specific Tauri updater key pair, stores the private
key as a GitHub Actions secret, pushes the source, and pushes the current version tag.
Keep the private signing key at `$HOME\.tauri\GmailDock-Custom.key` backed up securely;
never commit or share it.

## Privacy when reporting issues

Never include real email content, account identifiers, passwords, OAuth data, access
tokens, private signing keys, or unredacted logs in public issues.
