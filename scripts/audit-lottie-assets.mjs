import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const jsonPath = path.join(root, "ui", "assets", "GmailDock-Intro.json");
const data = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
const assets = data.assets || [];
const imageAssets = assets.filter(a => typeof a.p === "string" && a.p.length > 0);

function walk(dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    if (item.name === "node_modules" || item.name === "target" || item.name === ".git") continue;
    const full = path.join(dir, item.name);
    if (item.isDirectory()) walk(full, results);
    else results.push(full);
  }
  return results;
}

const searchableFiles = [
  ...walk(path.join(root, "Assets")),
  ...walk(path.join(root, "assets")),
  ...walk(path.join(root, "ui"))
];

let missing = [];
let copied = 0;

for (const asset of imageAssets) {
  const p = asset.p.replace(/\\/g, "/");

  if (asset.e === 1 || /^data:image\//i.test(p)) {
    console.log(`EMBEDDED: ${asset.id || p.slice(0, 30)}`);
    continue;
  }

  if (/^(https?:|\/\/)/i.test(p)) {
    missing.push(`Remote image reference not bundled locally: ${p}`);
    continue;
  }

  const subfolder = (asset.u || "").replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
  const relative = path.join(subfolder, p.replace(/^\/+/, ""));
  const destination = path.resolve(root, "ui", "assets", relative);

  if (!destination.startsWith(path.resolve(root, "ui", "assets") + path.sep)) {
    missing.push(`Unsafe asset path: ${p}`);
    continue;
  }

  if (fs.existsSync(destination)) {
    console.log(`PRESENT: ${relative}`);
    continue;
  }

  const basename = path.basename(p);
  const source = searchableFiles.find(f => path.basename(f).toLowerCase() === basename.toLowerCase());

  if (source) {
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.copyFileSync(source, destination);
    copied++;
    console.log(`RECOVERED: ${basename} from ${path.relative(root, source)}`);
  } else {
    missing.push(`Missing animation image: ${relative}`);
  }
}

console.log(`Animation frames: ${data.ip} to ${data.op}`);
console.log(`Frame rate: ${data.fr}`);
console.log(`Duration: ${((data.op - data.ip) / data.fr).toFixed(2)} seconds`);
console.log(`Image assets: ${imageAssets.length}`);
console.log(`Recovered assets: ${copied}`);

if (missing.length) {
  for (const item of missing) console.error("MISSING: " + item);
  process.exit(2);
}

console.log("Lottie asset audit passed.");