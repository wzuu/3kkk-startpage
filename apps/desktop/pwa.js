import fs from "node:fs";
import { createHash } from "node:crypto";
import sharp from "sharp";

// Generate both production sizes from the original, never from a prior build.
const landscape = sharp("public/blue.webp");
await Promise.all([
  landscape
    .clone()
    .resize({ width: 1920, withoutEnlargement: true })
    .webp({ quality: 90, effort: 5 })
    .toFile("dist/blue.webp"),
  landscape
    .clone()
    .webp({ quality: 89, effort: 5 })
    .toFile("dist/blue-hd.webp"),
]);
const urls = fs
  .readdirSync("dist", { recursive: true })
  .filter(
    (n) =>
      !fs.statSync("dist/" + n).isDirectory() &&
      n !== "sw.js" &&
      !n.startsWith("_"),
  )
  .map((n) => "/" + n);
const hash = createHash("sha256");
for (const url of urls) hash.update(fs.readFileSync("dist" + url));
const code = fs.readFileSync("apps/desktop/worker.js", "utf8");
fs.writeFileSync(
  "dist/sw.js",
  "const files=" +
    JSON.stringify(urls) +
    ', cacheName="3kkk-' +
    hash.update(code).digest("hex").slice(0, 14) +
    '";\n' +
    code,
);
