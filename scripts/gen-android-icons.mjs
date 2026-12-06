/**
 * Rasterize apps/web/public/brand/emblem.svg into Android launcher mipmaps.
 * Run: node scripts/gen-android-icons.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const svgPath = path.join(root, "apps/web/public/brand/emblem.svg");
const resRoot = path.join(root, "android/app/src/main/res");

const svg = fs.readFileSync(svgPath);

function renderPng(size) {
  const resvg = new Resvg(svg, {
    fitTo: { mode: "width", value: size },
    background: "transparent",
  });
  return resvg.render().asPng();
}

/** Classic launcher / round icons */
const launcher = [
  ["mipmap-mdpi", 48],
  ["mipmap-hdpi", 72],
  ["mipmap-xhdpi", 96],
  ["mipmap-xxhdpi", 144],
  ["mipmap-xxxhdpi", 192],
];

/** Adaptive foreground (safe zone; canvas is 108dp) */
const foreground = [
  ["mipmap-mdpi", 108],
  ["mipmap-hdpi", 162],
  ["mipmap-xhdpi", 216],
  ["mipmap-xxhdpi", 324],
  ["mipmap-xxxhdpi", 432],
];

for (const [dir, size] of launcher) {
  const outDir = path.join(resRoot, dir);
  fs.mkdirSync(outDir, { recursive: true });
  const png = renderPng(size);
  fs.writeFileSync(path.join(outDir, "ic_launcher.png"), png);
  fs.writeFileSync(path.join(outDir, "ic_launcher_round.png"), png);
  console.log(`wrote ${dir}/ic_launcher(.png|_round.png) ${size}px`);
}

for (const [dir, size] of foreground) {
  const outDir = path.join(resRoot, dir);
  fs.mkdirSync(outDir, { recursive: true });
  const png = renderPng(size);
  fs.writeFileSync(path.join(outDir, "ic_launcher_foreground.png"), png);
  console.log(`wrote ${dir}/ic_launcher_foreground.png ${size}px`);
}

// Brand background for adaptive icon
fs.writeFileSync(
  path.join(resRoot, "values/ic_launcher_background.xml"),
  `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#171514</color>
</resources>
`,
);

console.log("done: Ashen Crown emblem applied to Android launcher icons");
