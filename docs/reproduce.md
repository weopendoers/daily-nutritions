# Reproduce Daily Nutritions

This guide describes the public, browser-only edition maintained by OpenDoers. It provides the original journal interface, a fictional journal, editable entries and targets, and sample nutrition summaries. You can reproduce it from the public source on its own.

## Prerequisites and run

Use Git, Node.js 24, Python 3.9 or later, and a modern browser. There are no runtime packages, API credentials, model downloads, external service charges, or build steps. The public demo displays prewritten estimates and makes no live AI requests. Its 18 presets have keyword matching only. Photos and portion sizes are not analyzed.

```sh
git clone https://github.com/weopendoers/daily-nutritions.git
cd daily-nutritions
git checkout v0.3.0
node --test test/*.test.mjs
python3 -m http.server 8080 --bind 127.0.0.1 --directory web
```

Open `http://127.0.0.1:8080/`. Serve the whole `web/` directory so module and SVG paths resolve. A copy can also be served under a URL subdirectory. The OpenDoers website maintains its own bundle with `demo.html` as the entry filename.

The tagged release above predates the standalone “by OpenDoers” credit. To check the credit, run the test and server commands in the checkout containing the change. Verify the fruit and title return to Overview and the separate credit opens OpenDoers in a new tab. The sprout loads from `./shared/opendoers.svg`.

## How it works

| Source | Responsibility |
| --- | --- |
| `web/index.html` | Entry page and Content Security Policy |
| `web/shared/app.mjs`, `web/shared/style.css` | Original journal interface and responsive styling, with demo-only privacy copy and actions |
| `web/shared/charts.mjs` and other shared modules | Charts, nutrient vocabulary, daily review, summaries, and assets |
| `web/demo-api.mjs` | In-memory adapter for the same calls made by the original interface |
| `web/fixtures.mjs` | Fictional inputs anchored to the current date and example estimates and reports |
| `web/shared/draft.mjs` | Drafts in tab memory |
| `test/demo.test.mjs` | Checks for the interface contract, sample totals, and privacy boundary |

The adapter starts fresh on reload. Edits, selected photos, settings, and drafts remain in the tab. There is no authentication, persistent storage, background report generation, backup service, or live inference. The displayed model is an example setting in the original interface. No model is called. Estimates and summaries are illustrative. The demo tests the interaction and arithmetic without evaluating nutrition-estimation accuracy.

## Instructions for a coding agent

Start from the tagged public checkout. Run the Node tests before editing. Keep tab layout and shared styling in the imported UI. Change fictional inputs in `web/fixtures.mjs` and implement demo-only responses in `web/demo-api.mjs`. Keep the CSP and all browser entry points free of upload, live backend, browser storage, and service worker access. No other project directory is needed.

Verify each view in the browser after running the tests.

1. **Overview** shows the three meals for today and **1,470 kcal** in recorded totals. Log an example manually or review the prewritten estimate before saving. The updated total reflects the saved values.
2. **Food log** lists example meals across 90 dates, with 30 dates per page. Search for “lentil” and find the fictional soup.
3. **Trends** draws the recorded days and supports a different metric and range.
4. **Health summaries** shows sample reports and opens the summary archive.
5. **Goal** displays an example goal. Save a replacement and check it stays visible during the session. Reload and confirm it resets.

Check desktop, a 390 px mobile viewport, keyboard navigation, modal focus, and the browser console. Confirm there are no AI, upload, or storage requests. The automated tests should all pass. Choose **Apple and peanut butter** from **Try a sample meal**. Analyze and save the preset to see **1,660 kcal** and **39 g of fiber** for today. Unknown descriptions should prompt you to pick a preset or enter a meal manually. Changing a fictional estimate has a predictable numeric result. The browser demo does not require reproducing model output.

## Maintainer sync

The public source is sufficient to run this demo. Maintainers with authorized local access to the original app can update the shared interface from a selected commit.

```sh
node scripts/import-shared.mjs /path/to/private-checkout FULL_COMMIT_SHA
git diff -- web/shared
node --test test/*.test.mjs
```

Use a committed SHA for routine releases. The explicit `--working-tree` option allows a reviewed UI snapshot before the private work has been committed. The importer reads only named frontend files and the icon license. It stops when any expected transport or privacy adaptation no longer matches. Review the imported text and final file list before committing. Keep the data directory, private Git history, backup branch, environment, and server settings outside this checkout.

Tag the approved public version. A hosted Demo update requires a separate website release. Review the website’s attribution and asset paths before updating its bundle. Preserve the hosted entry filename, update the case source and guide links to the approved commit, and repeat the website build and browser checks.
