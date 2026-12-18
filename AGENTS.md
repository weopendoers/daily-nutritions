# Menumoir browser demo

Use only the Codex / ChatGPT in-app browser (iab) for all web interactions, including local QA. If a required step is unavailable there, explain the limitation and ask the owner to handle that step.

Use English and fictional examples only. The public demo has no authentication, live inference, photo uploads, persistence, service workers or access to a real journal. Preserve the Menumoir bowl, five tabs, licensing and attribution. Follow [the reproduction guide](docs/reproduce.md). Run `node --test test/*.test.mjs` with Node 24. Serve only `web/` on loopback. Check the 1,470 kcal starting point and the apple and peanut butter example at 1,660 kcal. Reload to reset.

Menumoir is an EverydayAI project by OpenDoers. Keep the bowl and name linked to Overview. Below the name, align the 16 × 11 px local sprout in `web/shared/opendoers.svg` and “by OpenDoers” in 11 px outlined DM Sans with the title’s left edge. Use `#176642`, a 4 px gap and B spacing (credit at y=27 on desktop and y=23 on phones). Keep the credit a separate, keyboard-accessible link to https://weopendoers.org/ that opens in a new tab with `noopener noreferrer`. Preserve relative asset paths for subdirectory hosting.

Review any shared import from an approved revision for private material. Never copy a private working directory into this repository. The OpenDoers website manages the hosted Demo separately.
