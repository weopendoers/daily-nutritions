# Daily Nutritions

An OpenDoers example in **Health & Well-being → Food & Nutrition**. The prototype helps people review a meal timeline and see how estimates contribute to recorded daily totals and trends. The original local app uses Codex to estimate nutrients from meal descriptions and photos. This static demo walks through a prewritten example of that review. Each estimate can be corrected before saving. The example values are illustrative and their accuracy has not been evaluated.

## Run

Use Node.js 24 to run the verification and Python 3 to serve the static files. No package install, API account, external service, or paid dependency is required.

```sh
node --test test/*.test.mjs
python3 -m http.server 8080 --bind 127.0.0.1 --directory web
```

Open `http://127.0.0.1:8080/`. On the default example day, the timeline shows three fictional meals totaling 1,470 kcal. Open **Review example estimate**, change a value, save it, and check the new total. **Trends** shows the three example dates. **Reset demo** or a page reload returns to the original examples.

The demo holds entries in JavaScript memory. It has no backend, account, browser persistence, or live AI connection. Content Security Policy blocks data requests and form submissions. The example has no validated model results. Meals with missing fields contribute only their recorded values.

## Release updates

Maintained by [OpenDoers](https://weopendoers.org/). Shared UI files were first imported from the owner's reviewed, private app revision. The demo source and fictional fixtures are maintained here.

From this public checkout, run the following with the location of the private checkout and an explicitly selected, committed SHA:

```sh
node scripts/import-shared.mjs /path/to/private-checkout FULL_COMMIT_SHA
git diff -- web/shared
node --test test/*.test.mjs
```

The import reads only the named source files in the script, from the selected commit. It does not copy the private checkout, Git history, data directory, runtime settings, or backup branch. Review the changed files and run through the demo before opening a pull request. After approval, tag the public release and import its `web/` files into the website's `public/demos/daily-nutritions/`. Update the case page source link to the published tag or commit, then verify the website build and the embedded demo.

Code is available under the [MIT license](LICENSE). The Daily Nutritions mark and illustration in `web/shared/brand.svg` and `web/shared/harvest.svg` are included for this example and excluded from the code license. The [Lucide license](web/shared/lucide-license.txt) covers the icons.
