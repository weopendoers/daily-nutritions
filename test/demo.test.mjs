import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { makeDemoJournal } from "../web/demo-api.mjs";
import { total } from "../web/shared/ui.mjs";

test("all five views start with fictional inputs, and edits stay in the demo instance", async () => {
  const day = "2026-01-08";
  const api = makeDemoJournal(day);
  const browse = (view) => api(`state?view=${view}&day=${day}&range=7`);
  const initial = await browse("daily");
  assert.equal(initial.entries.filter((meal) => meal.local.startsWith(day)).length, 3);
  assert.equal(total(initial.entries.filter((meal) => meal.local.startsWith(day)), "kcal"), 1470);
  assert.match((await browse("trends")).chart, /Days logged/);
  assert.equal((await browse("summaries")).summaries.length, 5);
  assert.equal((await api("log?q=lentil")).entries[0].name, "Lentil soup");
  const meal = new FormData();
  meal.set("description", "A medium apple with peanut butter");
  const estimate = await api("photo", meal);
  assert.equal(estimate.nutrients.kcal, 190);
  await api("goal", { note: "A fictional trial goal" });
  assert.equal((await browse("goal")).goalNote, "A fictional trial goal");
  assert.notEqual((await makeDemoJournal(day)("state")).goalNote, "A fictional trial goal");
  await assert.rejects(api("backup"), /unavailable/);
});

test("the public front-end contains only named assets and no transport to the private app", () => {
  const web = new URL("../web/", import.meta.url);
  assert.deepEqual(readdirSync(web).sort(), ["demo-api.mjs", "fixtures.mjs", "index.html", "shared"]);
  const shared = new URL("shared/", web);
  assert.deepEqual(readdirSync(shared).sort(), [
    "app.mjs", "brand.svg", "charts.mjs", "daily-review.mjs", "draft.mjs", "harvest.svg",
    "health-summaries.mjs", "icons.svg", "lucide-license.txt", "nutrient-guide.mjs",
    "nutrients.mjs", "opendoers.svg", "photo-limits.mjs", "style.css", "ui.mjs",
  ]);
  const html = readFileSync(new URL("index.html", web), "utf8");
  assert.match(html, /connect-src 'none'; form-action 'none'; worker-src 'none'/);
  const js = ["demo-api.mjs", "shared/app.mjs", "shared/draft.mjs", "shared/health-summaries.mjs"]
    .map((file) => readFileSync(new URL(file, web), "utf8")).join("\n");
  for (const label of ["Overview", "Food log", "Trends", "Yummary", "Goal"]) {
    assert.ok(js.includes(label));
  }
  assert.doesNotMatch(js, /fetch\(|localStorage|indexedDB|serviceWorker|\/api\//);
  assert.ok(js.includes('href="#daily" aria-label="Menumoir"'));
  assert.ok(js.includes('href="https://weopendoers.org/" target="_blank" rel="noopener noreferrer"'));
  assert.ok(js.includes('src="./shared/opendoers.svg"'));
  for (const id of ["Menumoir", "MenumoirName", "ByOpenDoers", "Yummary"]) {
    assert.ok(readFileSync(new URL("shared/icons.svg", web), "utf8").includes('id="' + id + '"'));
  }
  assert.ok(js.includes("Yummary archive") && js.includes("Yummary schedule"));
  assert.doesNotMatch(js, /Daily Nutritions|workers[.]dev|jaaack-wang|localhost/);
});

test("90 days, three pages, matching presets and no fabricated fallback", async () => {
  const { examples, sampleMeals } = await import("../web/fixtures.mjs");
  const api = makeDemoJournal("2026-01-08");
  const rows = sampleMeals("2026-01-08");
  assert.equal(new Set(rows.map(e=>e.local.slice(0,10))).size, 90);
  assert.equal(rows[0].local.slice(0,10), "2025-10-11");
  const ids = new Set();
  let before = "";
  for(let i=0; i<3; i++) {
    const page = await api("log?before="+before);
    page.entries.forEach(e=>ids.add(e.id));
    before = page.before;
  }
  assert.equal(before, null);
  assert.equal(ids.size, rows.length);
  assert.equal(examples.length,18);
  const form = new FormData();
  for (const example of examples) {
    form.set("description",example.notes);
    assert.equal((await api("photo",form)).name,example.name);
  }
  form.set("description","A bowl of oats with blueberries and pumpkin seeds.");
  assert.equal((await api("photo",form)).name,"Blueberry oats");
  form.set("description","Unlisted item");
  await assert.rejects(api("photo",form),/Choose a sample/);
  await assert.rejects(api("photo",new FormData()),/cannot analyze photos/);
  const daily = (await api("state?view=summaries")).summaries[0].report;
  assert.equal(daily.meals,rows.filter(e=>e.local.startsWith("2026-01-07")).length);
});
