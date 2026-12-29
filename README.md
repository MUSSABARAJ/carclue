# CarClue

A free daily Wordle-style car guessing game: guess the hidden car in 6 tries from brand, country, body, class and launch-year clues. New car every day, 32 languages, no sign-up.

- Website files are in the repository root (`index.html`, `guides.html`, `about.html`, `privacy.html`, `terms.html`, `contact.html`).
- The public site is https://playcarclue.to/
- `manifest.webmanifest`, `sw.js` and `icons/` make the game installable and playable offline.
- `samples/` holds demo shop websites and the price page used for selling website builds. Add `?n=<shop name>` to a demo to show it under that shop's name, and `?c=sa` for Saudi prices. Put the WhatsApp number in `samples/contact.js`.
- `itch/` holds the single-file build for itch.io.
- `promo/` holds the short video, the 630×500 cover and the storyboard.
- Launch and marketing guides are the two Arabic `.md` files.
- `mofi/` is Mofi, the family pirate game for ages 5+ (its own privacy notice is `mofi/privacy.html`; 33 languages in `mofi/js/lang/`). It loads nothing from outside playcarclue.to and is served with a Content-Security-Policy from `_headers`.
- `favicon.ico`, `_headers` (security headers) and `sitemap.xml` are deployed with the pages.

## Deploying

`build.sh` copies everything the live site serves into `_site` (Netlify runs it through `netlify.toml`). A file that is not in `build.sh`'s list is missing from the next deploy, so add new folders there.

Production flow: **before** linking Netlify to this repository, turn on *Lock to stop auto publishing* on the current production deploy (otherwise the first build would publish itself). Then link the repository, let every push build a deploy, open it, run the checks below, and press **Publish deploy** by hand. Rollback is the previous deploy's **Publish deploy** button. The first deploy of this unified branch is the Release Candidate v2 of 29 December 2026 (see `CHANGELOG.md`).

## Daily car rules

- Day 0 is 9 December 2026. The car of a day never changes once that day has passed; `tests/CarClue daily baseline.json` holds the cars of days 0–399 as the live page showed them before Category Selection V2, and the test suite fails if any of days 0–36 (every category), or the main car of any day up to 399, differs.
- Category Selection V2 (from day 37, 15 January 2027) keeps the seven category cars of a day distinct from each other and from the main car, deterministically, without touching days before 37.
- **A car added later gets a JOINS day at least 40 days ahead of the day it is added** (`JOINS[name] = day`), so the published schedule of the next 40 days never changes. The tests check that an added car changes no day before its JOINS day.

## Tests

`./build.sh && node tests/smoke.js` is the quick check. The full suite (`.github/workflows/check.yml`) runs on every pull request: crawl of every page, CarClue in 32 languages and 12 viewports, Mofi (controls, 33 languages, daily puzzle, privacy, damaged saves, Content-Security-Policy), security checks, Category Selection V2 against the saved baseline, and the two independent specs under `tests/chatgpt specs/`. Run one locally with `mkdir -p results && node tests/<name>.test.js _site` after `./build.sh` (the category test takes two sites, the patched one and an original to compare with, plus the output path: `node tests/category-selection.test.js _site <original site> results/baseline-copy.json`; with no separate original at hand pass `_site` twice, the committed baseline still guards days 0–36 and every main car through day 399) (needs `npm install playwright@1.63.0 axe-core@4 && npx playwright install chromium`; the suites launch `/usr/bin/google-chrome` by default, so on a machine without it set `CHROME_PATH` the way `check.yml` does, or edit the path; set `HEADERS_FILE=1` so the test server applies `_headers`).

© 2026 Mussab Jawad Alaraj. All rights reserved.
