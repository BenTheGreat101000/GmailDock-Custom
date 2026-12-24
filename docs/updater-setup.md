# Fork updater setup

For a first-time public repository, `scripts/Publish-To-GitHub.ps1` can generate a
repository-specific key pair, update the public key, and store the private key as the
`TAURI_SIGNING_PRIVATE_KEY` GitHub Actions secret. It keeps the private key in your local
`$HOME\.tauri` directory; back it up securely and never commit or share it.

The updater endpoint targets this repository: <https://github.com/BenTheGreat101000/GmailDock-Custom>. The public key currently in `src-tauri/tauri.conf.json` is inherited from the upstream project. It is **not** a signing key for this fork. The release workflow blocks tagged releases until a fork-specific public key is configured.

Before publishing a fork release, create a new updater key pair and configure both halves. In Windows PowerShell, run these commands from the repository root:

```powershell
$KeyDirectory = Join-Path $HOME '.tauri'
$KeyPath = Join-Path $KeyDirectory 'gmaildock-custom.key'
New-Item -ItemType Directory -Force -Path $KeyDirectory | Out-Null
npx tauri signer generate -w $KeyPath
```

The command creates the private key at `$KeyPath` and the public key at `$KeyPath.pub`. Then:

1. Copy the **public** key file contents into `plugins.updater.pubkey` in `src-tauri/tauri.conf.json`.
2. Add the **private** key file contents as the GitHub Actions repository secret `TAURI_SIGNING_PRIVATE_KEY`. Keep the private key and its password out of Git, issue reports, and chat.
3. If you set a password when generating the key, add it as `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`.
4. Rebuild and reinstall the app using the new public key before expecting it to accept fork-signed updates. An app built with the old upstream public key cannot validate signatures from a different key.

Do not publish a fork update until the public key and Actions private key are a matching pair. Tauri verifies updater signatures and rejects mismatched updates. See the [Tauri updater signing documentation](https://v2.tauri.app/plugin/updater/).
