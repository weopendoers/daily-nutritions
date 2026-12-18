import { execFileSync } from "node:child_process";
import { lstatSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [source, revision] = process.argv.slice(2);
if (!source || (revision !== "--working-tree" && !/^[a-f0-9]{40}$/.test(revision ?? ""))) {
  console.error("Usage: node scripts/import-shared.mjs PRIVATE_CHECKOUT FULL_COMMIT_SHA|--working-tree");
  process.exit(1);
}

const files = [
  "app.mjs",
  "brand.svg",
  "charts.mjs",
  "daily-review.mjs",
  "harvest.svg",
  "health-summaries.mjs",
  "icons.svg",
  "nutrient-guide.mjs",
  "nutrients.mjs",
  "opendoers.svg",
  "photo-limits.mjs",
  "style.css",
  "ui.mjs",
];
const read = (path) => {
  if (revision !== "--working-tree") {
    return execFileSync("git", ["-C", source, "show", `${revision}:${path}`], {
      maxBuffer: 1024 * 1024,
      encoding: "utf8",
    });
  }
  const file = join(source, path);
  if (!["web", "docs"].every((folder) => lstatSync(join(source, folder)).isDirectory()) ||
      !lstatSync(file).isFile() || lstatSync(file).size > 1024 * 1024) {
    throw Error(`Expected a regular source file: ${path}`);
  }
  return readFileSync(file, "utf8");
};

function replace(source, before, after) {
  if (source.indexOf(before) === -1 || source.indexOf(before) !== source.lastIndexOf(before)) {
    throw Error(`Review the changed front-end source before importing: ${before}`);
  }
  return source.replace(before, () => after);
}

function replaceSection(source, first, next, replacement = "") {
  const start = source.indexOf(first);
  const end = source.indexOf(next, start + first.length);
  if (start === -1 || end === -1) throw Error(`Review the changed front-end section: ${first}`);
  return source.slice(0, start) + replacement + source.slice(end);
}

function publicApp(app) {
  app = replaceSection(app, "async function api(", "const btn=", "import { api } from '../demo-api.mjs'\n");
  app = replaceSection(app, "function login(){", "function selectedView(){");
  app = replaceSection(app, "  sync:()=>modal(", "  export:async()=>", `  sync:()=>modal('Demo privacy',\`<p>All starting records are fictional. Changes and photos stay in this tab. Reload to reset.</p>
    <div class="actions">\${btn('reset','Reset demo','RefreshCw','outline')}</div>\`),
  reset:()=>location.reload(),
`);
  app = replace(app, "    if(!state&&'serviceWorker' in navigator)navigator.serviceWorker.register('/offline-worker.mjs',{type:'module'}).catch(()=>{})\n", "");
  app = replace(app, "    if(e.status===401)return login()\n", "");
  app = replace(app, '\n        <a class="link" href="/offline.html">Write a meal draft</a>', "");
  app = app.replaceAll('href="/icons.svg#', 'href="./shared/icons.svg#');
  app = replace(app, 'src="/opendoers.svg"', 'src="./shared/opendoers.svg"');
  app = app.replaceAll('src="/harvest.svg"', 'src="./shared/harvest.svg"');
  app = replace(app, "const minutes=state.goalBackupDelayMs/60000\n  ", "");
  app = replace(app, "Targets save automatically. GitHub backup runs ${minutes} minutes after your last change.", "Targets save automatically for this tab.");
  app = replace(app, '        <a class="link" href="/api/backup">${icon(\'Download\')} Download encrypted journal</a>\n', "");
  app = replaceSection(app, "info.textContent=savingTargets?", "    state.sync.message", "info.textContent=savingTargets?'Saving targets…':targetError?'':");
  app = replace(app, "Codex writes nutrition summaries even when the website is closed. The Mac keeps delayed summaries in the queue.", "Try the schedule settings here. The demo summaries are fictional and do not run in the background.");
  app = replace(app, "Analyze sends what you enter here to OpenAI through Codex. Review the estimate before saving.", "Analyze returns a fictional estimate in this demo. Text and photos stay in this tab.");
  app = replace(app, "These settings apply to future meal estimates on all your devices.", "These example settings stay in this tab.");
  app = replace(app, "Text draft saved on this device.", "Text draft saved in this tab.");
  app = replace(app, "'Connection lost'", "'Demo could not refresh'");
  app = replace(app, "['CloudCheck','Synced']", "['CloudCheck','Demo']");
  app = replace(app, "function photoDialog(files=", "import { examples } from '../fixtures.mjs'\nfunction photoDialog(files=");
  app = replace(app, "  <label class=\"meal-description\">Meal description", "  <select aria-label=\"Try a sample meal\" style=\"max-width:100%\"><option value=\"\">Try a sample meal\u2026</option>${examples.map(item=>`<option value=\"${esc(item.notes)}\">${esc(item.name)}</option>`).join('')}</select>\n  <label class=\"meal-description\">Meal description");
  app = replace(app, "  const notes=form.elements.description", "  const notes=form.elements.description\n  const samples=form.querySelector('select')\n  samples.onchange=()=>{\n    if(!samples.value)return\n    notes.value=samples.value\n    samples.value=''\n    notes.dispatchEvent(new Event('input'))\n    notes.focus()\n  }");
  app = replace(app, "Describe the meal, add up to ${maxPhotos} photos, or do both. Analyze returns a fictional estimate in this demo. Text and photos stay in this tab.", "Try a sample or type a food. Analyze matches keywords to a fictional preset. Photos stay in this tab and are not analyzed.");
  return app.replaceAll("Menumoir · ", "Menumoir demo · ");
}

const shared = new URL("../web/shared/", import.meta.url);
const contents = files.map((name) => {
  let content = read(`web/${name}`);
  if (name === "app.mjs") content = publicApp(content);
  if (name === "ui.mjs") content = replace(content, 'href="/icons.svg#', 'href="./shared/icons.svg#');
  return [name, content];
});
const license = read("docs/lucide-license.txt");

mkdirSync(shared, { recursive: true });
for (const [name, content] of contents) {
  writeFileSync(new URL(name, shared), content);
}
writeFileSync(new URL("lucide-license.txt", shared), license);
