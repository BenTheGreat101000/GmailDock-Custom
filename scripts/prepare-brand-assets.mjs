import fs from "node:fs/promises";
import path from "node:path";
import sharpModule from "sharp";

const sharp = sharpModule.default ?? sharpModule;
const root = process.cwd();
const input = path.join(root, "ui", "assets", "GmailDock-Logo.webp");
const assets = path.join(root, "ui", "assets");
const icons = path.join(root, "src-tauri", "icons");

await fs.access(input);
await fs.mkdir(assets, { recursive: true });
await fs.mkdir(icons, { recursive: true });

const metadata = await sharp(input).metadata();
console.log(`Original logo: ${metadata.width}x${metadata.height} ${metadata.format}`);

let trimmed;
try {
  trimmed = await sharp(input)
    .ensureAlpha()
    .trim({
      background: { r: 0, g: 0, b: 0, alpha: 0 },
      threshold: 8
    })
    .png()
    .toBuffer();
} catch {
  trimmed = await sharp(input).ensureAlpha().png().toBuffer();
}

const stats = await sharp(trimmed).stats();
if (stats.channels.length >= 4 && stats.channels[3].max === 0) {
  throw new Error("The supplied logo is completely transparent.");
}

async function renderIcon(size) {
  const foreground = await sharp(trimmed)
    .resize(Math.max(1, Math.floor(size * 0.76)), Math.max(1, Math.floor(size * 0.76)), {
      fit: "contain",
      background: { r: 255, g: 255, b: 255, alpha: 0 }
    })
    .png()
    .toBuffer();

  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 255, g: 255, b: 255, alpha: 255 }
    }
  })
    .composite([{ input: foreground, gravity: "center" }])
    .png()
    .toBuffer();
}

const display = await renderIcon(512);
await fs.writeFile(path.join(assets, "GmailDock-Brand-Display.png"), display);

await fs.writeFile(path.join(icons, "32x32.png"), await renderIcon(32));
await fs.writeFile(path.join(icons, "128x128.png"), await renderIcon(128));
await fs.writeFile(path.join(assets, "GmailDock-Favicon.png"), await renderIcon(64));

const sizes = [16, 32, 48, 256];
const images = await Promise.all(sizes.map(renderIcon));

const directory = Buffer.alloc(6 + sizes.length * 16);
directory.writeUInt16LE(0, 0);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(sizes.length, 4);

let offset = directory.length;

sizes.forEach((size, index) => {
  const position = 6 + index * 16;
  directory[position] = size === 256 ? 0 : size;
  directory[position + 1] = size === 256 ? 0 : size;
  directory[position + 2] = 0;
  directory[position + 3] = 0;
  directory.writeUInt16LE(1, position + 4);
  directory.writeUInt16LE(32, position + 6);
  directory.writeUInt32LE(images[index].length, position + 8);
  directory.writeUInt32LE(offset, position + 12);
  offset += images[index].length;
});

await fs.writeFile(
  path.join(icons, "icon.ico"),
  Buffer.concat([directory, ...images])
);

console.log("Generated visible brand display image.");
console.log("Generated 16, 32, 48, and 256px Windows icon entries.");
console.log("Generated 32px, 64px, and 128px PNG assets.");
console.log("The original macOS icon was left untouched.");