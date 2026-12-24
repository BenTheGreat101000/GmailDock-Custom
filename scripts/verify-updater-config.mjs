import { readFileSync } from 'node:fs';

const repository = process.argv[2] ?? process.env.GITHUB_REPOSITORY;
if (!repository) throw new Error('Pass the GitHub repository as owner/name.');
const config = JSON.parse(readFileSync('src-tauri/tauri.conf.json', 'utf8'));
const updater = config.plugins?.updater;
const expectedEndpoint = `https://github.com/${repository}/releases/latest/download/latest.json`;
if (!updater?.endpoints?.includes(expectedEndpoint)) {
  throw new Error(`Updater endpoint must target ${expectedEndpoint}.`);
}
if (!updater.pubkey || updater.pubkey === 'dW50cnVzdGVkIGNvbW1lbnQ6IG1pbmlzaWduIHB1YmxpYyBrZXk6IDlCQkIwOTU0Qjc0RjA1QjYKUldTMkJVKzNWQW03bThXdUVRQWZQR28xMUtpV3BtbTN3TnBKeTdPV3hJcmlXaWR2UnZlM2hTSisK') {
  throw new Error('Fork updater is still using the upstream public key. Follow docs/updater-setup.md before publishing.');
}
console.log(`Updater endpoint and fork-specific public key are configured for ${repository}.`);
