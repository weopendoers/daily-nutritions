import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";

const [source, revision] = process.argv.slice(2);
if (!source || !/^[a-f0-9]{40}$/.test(revision ?? "")) {
  console.error("Usage: node scripts/import-shared.mjs PRIVATE_CHECKOUT FULL_COMMIT_SHA");
  process.exit(1);
}

const files = [
  "brand.svg",
  "charts.mjs",
  "daily-review.mjs",
  "harvest.svg",
  "icons.svg",
  "nutrient-guide.mjs",
  "nutrients.mjs",
  "style.css",
  "ui.mjs",
];
const read = (path) =>
  execFileSync("git", ["-C", source, "show", `${revision}:${path}`], {
    maxBuffer: 1024 * 1024,
  });

const shared = new URL("../web/shared/", import.meta.url);
const contents = files.map((name) => [name, read(`web/${name}`)]);
const license = read("docs/lucide-license.txt");

// Keep the shared icons local when the demo is hosted below a site root.
const ui = contents.find(([name]) => name === "ui.mjs");
ui[1] = ui[1].toString().replace('href="/icons.svg#', 'href="./shared/icons.svg#');

mkdirSync(shared, { recursive: true });
for (const [name, content] of contents) {
  writeFileSync(new URL(name, shared), content);
}
writeFileSync(new URL("lucide-license.txt", shared), license);
