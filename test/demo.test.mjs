import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { exampleDate, exampleEstimate, sampleMeals } from "../web/fixtures.mjs";
import { charts } from "../web/shared/charts.mjs";
import { total } from "../web/shared/ui.mjs";

test("fictional meals are resettable and drive the shared charts", () => {
  const first = sampleMeals();
  const today = first.filter((entry) => entry.local.startsWith(exampleDate));
  assert.equal(today.length, 3);
  assert.equal(total(today, "kcal"), 1470);
  assert.match(charts(first, exampleDate, 7, "kcal"), /Days logged/);
  first[0].nutrients.kcal = 1;
  assert.equal(sampleMeals()[0].nutrients.kcal, 320);
  assert.equal(exampleEstimate().nutrients.kcal, 190);
});

test("the published web root contains only named static demo assets", () => {
  const web = new URL("../web/", import.meta.url);
  assert.deepEqual(readdirSync(web).sort(), ["demo.css", "demo.mjs", "fixtures.mjs", "index.html", "shared"]);
  const shared = new URL("shared/", web);
  assert.deepEqual(readdirSync(shared).sort(), [
    "brand.svg", "charts.mjs", "daily-review.mjs", "harvest.svg", "icons.svg",
    "lucide-license.txt", "nutrient-guide.mjs", "nutrients.mjs", "style.css", "ui.mjs",
  ]);
  const html = readFileSync(new URL("index.html", web), "utf8");
  assert.match(html, /connect-src 'none'; form-action 'none'/);
  assert.doesNotMatch(readFileSync(new URL("demo.mjs", web), "utf8"), /fetch\(|localStorage|indexedDB|serviceWorker|\/api\//);
});
