# Configuration items and versions

A configuration item is a part of the project that is kept under version control and changed on purpose: the code, but also the pictures, papers and tools. This page lists them, says which ones are made from others, and how a version is made.

## Version

The number is kept in one place, `version` in `package.json`. The build writes it into the page, so the live version can be read there: `<meta name="version" …>`.

| Change | Number | Example |
|---|---|---|
| A new design, or the hall built anew | first: 2.x.x → 3.0.0 | the Mughal arcade was 2.0.0 |
| Something new for visitors or developers | middle: 2.4.0 → 2.5.0 | a new project |
| A correction, a sentence, a faster load | last: 2.4.0 → 2.4.1 | smaller pictures |

## The items

Each item's own history is in git: `git log -- <path>`.

| ID | Item | Where | Made by hand or from | If it changes, also renew |
|---|---|---|---|---|
| CI-01 | Words, links, search details | `index.html` | hand | CI-04 when an ayah changes, CI-13 |
| CI-02 | Start and settings | `src/main.js`, `src/hall.js`, `src/settings.js` | hand | |
| CI-03 | Building | `src/building/` | hand | CI-09, CI-10, CI-11 |
| CI-04 | Stops: ayat, exhibits, cameras | `src/stops/` | hand; ayat copied from Tanzil or Quran.com | CI-01, CI-10, CI-11 |
| CI-05 | Shared exhibit parts and the garden | `src/exhibits/`, `src/outside/` | hand | CI-10, CI-11 |
| CI-06 | Walk and controls | `src/walk/` | hand | |
| CI-07 | Graphics | `src/graphics/` except `light-probes.js` | hand | |
| CI-08 | Photos, screenshots, entrance pictures, fonts | `src/img/`, `src/fonts/` | originals | CI-11 when an exhibit's picture changes |
| CI-09 | Baked light | `src/img/light.webp`, `src/graphics/light-probes.js` | `bake.py`, then `pack.py` | CI-11 |
| CI-10 | Ready-made shapes and ayah layout | `src/img/shapes.bin` | `npm run cook` | |
| CI-11 | Pictures for the phone's reflection | `src/img/mirror.webp` | `npm run cook`, then `mirror.py` | |
| CI-12 | Style | `src/style.css` | hand | |
| CI-13 | Files for search engines and sharing | `public/robots.txt`, `sitemap.xml`, `llms.txt`, `share.jpg` | hand | |
| CI-14 | Resume | `design-previews/resume/resume.html` → `public/resume.pdf` | `node tools/resume.mjs publish` | |
| CI-15 | Address of the site | `public/CNAME` | hand | the domain's own settings |
| CI-16 | Build and packages | `vite.config.js`, `package.json`, `package-lock.json` | hand, npm | |
| CI-17 | Tools | `tools/`, `design-previews/baked-light/` | hand | what they make |
| CI-18 | Papers | `README.md`, `HANDOVER.md`, `CHANGELOG.md`, this page, `design-previews/*.md` | hand | |
| CI-19 | The previous website | `old-site/` | frozen, do not change | |

`dist/` and `node_modules/` are not items: both are made from CI-16 and the rest. `design-previews/NOTES-private.md` is not in git on purpose.

## Making a version

1. Change the items, and renew those in the last column.
2. Do the checks under "Before publishing" in [HANDOVER.md](HANDOVER.md).
3. `npm version 2.5.0 --no-git-tag-version` sets the number in `package.json` and `package-lock.json`.
4. Write what changed at the top of [CHANGELOG.md](CHANGELOG.md).
5. Commit, then mark the commit: `git tag v2.5.0`.
6. Publish (HANDOVER.md), and push the tag: `git push origin v2.5.0`.

To see an older version again: `git log`, or `git checkout v2.5.0` for one that has a tag.
