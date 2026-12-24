import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const json = (path) => JSON.parse(readFileSync(path, 'utf8'));
const packageJson = json('package.json');
const packageLock = json('package-lock.json');
const tauri = json('src-tauri/tauri.conf.json');
const cargo = readFileSync('src-tauri/Cargo.toml', 'utf8');
const cargoLock = readFileSync('src-tauri/Cargo.lock', 'utf8');
const splash = readFileSync('ui/index.html', 'utf8');
const version = packageJson.version;

assert.equal(packageLock.version, version, 'package-lock root version is out of sync');
assert.equal(packageLock.packages?.['']?.version, version, 'package-lock package root version is out of sync');
assert.equal(tauri.version, version, 'Tauri version is out of sync');
assert.match(cargo, new RegExp(`^version = "${version.replaceAll('.', '\\.')}"$`, 'm'), 'Cargo.toml version is out of sync');
const packageBlock = cargoLock.match(/\[\[package\]\]\nname = "gmaildock"\nversion = "([^"]+)"/);
assert.equal(packageBlock?.[1], version, 'Cargo.lock version is out of sync');
assert(splash.includes(`GmailDock Custom · ${version}`), 'Splash version is out of sync');
console.log(`Version metadata is consistent: ${version}`);
