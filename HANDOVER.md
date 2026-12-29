# Handover: how this site works and how to change it

For whoever changes tayyabnasir.me next, including its owner a year from now. Read "The short version" and the row you need in "I want to change…".

Other papers: [CONFIGURATION.md](CONFIGURATION.md) lists every configuration item and how versions work, [CHANGELOG.md](CHANGELOG.md) what each version changed. [LEARNING.md](design-previews/LEARNING.md) says why it is fast, with every measurement. [NOTES.md](design-previews/NOTES.md) holds the design decisions, the sources of the ayat and small technical notes.

## The short version

- A static site: plain HTML, CSS and JavaScript, with [three.js](https://threejs.org) for the 3D hall and Vite to build it. No server, no database, no React. `react` and a few others in `package.json` belong only to the old site in `old-site/`.
- **All words live in `index.html`.** The 3D hall is drawn behind them. Where 3D cannot run, the same page is shown without the hall.
- `src/` is the source. `dist/` is the built site. Never edit `dist/` by hand.
- GitHub Pages serves the `gh-pages` branch of the repository `bsse23018/bsse23018.github.io`. The source is on `main`.

```
npm ci            once, to install
npm run dev       work on it: http://localhost:5173/?hall   (add &lite for the phone version)
npm run build     make dist/
npm run preview   look at dist/ before publishing
npm run deploy    build and publish
```

## Where things are

Start with `src/hall.js`: it is the table of contents and builds everything in order.

| I am looking for… | Go to |
|---|---|
| The words, links and search details | `index.html` |
| **One stop**: its ayah, exhibit, stand and camera | `src/stops/`, one file each: `welcome`, `nure-asmir`, `aurex`, `edustream`, `tayyab-chat`, `experience`, `contact`. Their order is in `index.js`; every field is explained in `README.md` there |
| Numbers such as sharpness, walking speed, fog, how many petals | `src/settings.js` |
| The building | `src/building/`: `arches`, `wall-patterns`, `ayah-panels`, `end-window`, `floor`, `lamps`, `name`. Its size is in `measurements.js`, its colours in `materials.js`, the drawing of every pattern in `patterns.js` |
| How the ayat are drawn sharply | `src/building/ayah-text.js` |
| Parts exhibits share | `src/exhibits/`: `stand`, `parts` (boxes, phones, screens), `picture-frame`, `flowers`, `photos` |
| Everything outside the arches | `src/outside/`: `sky`, `mosques`, `grounds` (lawns, water, trees, kiosks), `fountains`, `birds`, `petals`, `dust` |
| Moving through the hall | `src/walk/`: `walk` (gliding and stopping), `controls` (buttons, keys, links), `screen-fit` (every screen size), `frame` (what happens in each frame) |
| The graphics card | `src/graphics/`: `stage` (renderer and camera), `baked-light`, `mirror` (the phone's reflection), `sharpness`, `shaders`, `shapes` (shapes made ahead of time), `finishing`, `glow`, `device` (phone or computer) |
| How the page begins | `src/main.js` opens the hall, or falls back to the plain page |
| Text, buttons and the plain page's look | `src/style.css` |
| Files served as they are | `public/`: resume, icons, share picture, `CNAME` |
| Build steps, the offline helper `sw.js` | `vite.config.js` |
| Tools that bake the light, shapes and mirror pictures | `design-previews/baked-light/` |
| Speed test on a real Android phone, resume maker | `tools/` |
| The previous website, kept whole | `old-site/` |

Every part receives one object, `hall`, takes from it what it needs and adds what it makes. Under `npm run dev`, type `hall` in the browser's console to look inside.

## I want to change…

| What | Where | Also do |
|---|---|---|
| A sentence, link or job | `index.html` | Update `public/llms.txt` too. Look at that stop on a phone size: long text shrinks to stay clear of the ayah, but only to about two thirds |
| The resume | `design-previews/resume/resume.html` | `node tools/resume.mjs` makes a draft to look at, `node tools/resume.mjs publish` writes `public/resume.pdf` |
| A photo or screenshot | Same name and shape in `src/img/`, as WebP | `aurex` and `nure-desktop` have a small `-far` copy, shown first. The four pictures of the plain page also have a `-720` copy, 720 pixels wide. Replace every copy. Then `cook` (below) |
| The picture shown when the link is shared | `public/share.jpg`, 1200×630 | |
| An ayah or its translation | **Both** `index.html` and the stop's file in `src/stops/` | Check it letter by letter against Tanzil or Quran.com, then `cook`. Under `npm run dev` the console says so if the two places differ. The sources are listed in NOTES.md |
| An exhibit or its stand | The stop's file in `src/stops/` | `cook` |
| The order of the stops | The list in `src/stops/index.js`, and the sections in `index.html` | Give neighbours opposite sides, then `cook` |
| Shape of an arch | `src/building/` | `bake.py`, `pack.py`, then `cook` |
| Lamps or sun, so the light changes | `src/building/lamps.js` and `bake.py` | `bake.py`, `pack.py`, then `cook` |
| Colour of a surface | `src/building/materials.js`, or the file of that part | `cook`, so the phone's reflection matches |
| The entrance | As above | Retake `src/img/door-wide.webp` and `door-tall.webp`, the pictures shown while the hall loads. Leave the ayah panel in them empty |
| Speed of the walk | `WALK` in `src/settings.js` | |

**`cook`** means these two commands, in this order. The first needs Google Chrome, the second Python with `numpy` and `Pillow`:

```
npm run cook
python design-previews/baked-light/mirror.py
```

Then open `src/img/mirror.webp` and check that every arch, lattice and exhibit is in it.

**Light:** `python design-previews/baked-light/bake.py` (about a minute), then `pack.py` in the same folder, then `cook`.

### Adding a project

Tried on 29 December 2026 in a separate copy: the hall made itself 16 m longer, and the walk, buttons, lamps and garden followed without other changes.

1. **Picture:** save it as WebP in `src/img/`, about 1100 to 1400 pixels wide, and a copy 720 pixels wide with `-720` in its name for the plain page.
2. **Stop file:** copy `src/stops/template.js` to, for example, `src/stops/my-project.js` and fill in the places marked CHANGE.
3. **List:** in `src/stops/index.js`, add an `import` line and the name in the list, at its place in the walk.
4. **Words:** in `index.html`, copy a whole `<section>`, put it at the same place, and change its ayah, text, links and picture. The text goes opposite the stand: `class="t"` when the stand is on the right, `class="t r"` when it is on the left.
5. **Shapes and reflection:** `cook` (above).
6. **Look:** `npm run dev`, then walk to it on a wide screen and with `&lite` at phone size. The console must show no errors.
7. **Elsewhere:** `public/llms.txt`, the dates in `public/sitemap.xml` and `application/ld+json`, the resume if it belongs there, and a new version (below).

There is room for six exhibits in the picture of the phone's reflection; five are used. For a seventh, make `AH` larger in `src/graphics/mirror.js` and add `exhibit7` to `AT`.

To replace a project instead, change its file in `src/stops/`, its section and its pictures, then follow steps 5 to 7.

## Rules that must not be broken

1. **The ayat are exact.** Never shorten, retype from memory or decorate them. Never cut letters out of the Quran font. Nothing may cover or crop an ayah, on any screen.
2. **No music over recitation**, in any video or sound.
3. **Every claim is true** and can be explained in an interview.
4. **This repository is public.** No keys, private notes or other people's details. `design-previews/NOTES-private.md` stays only on the owner's computer.
5. **On phones, sharp first, then smooth.** Aim: at least 30 frames a second on a Samsung A12s.
6. **Surfaces use the shared shaders** in `src/graphics/baked-light.js`. Each extra kind of shader costs a phone 0.1 to 0.25 s on a first visit. Give new things a normal material: `giveBakedLight()` converts it.

## Before publishing

1. `npm run build` ends without an error.
2. `npm run preview`: walk through all stops, wide and at phone size. Read every ayah.
3. Open it once with `?lite`, and once as the plain page (button "Read as a page" while loading).
4. If the hall changed, connect an Android phone and run `node tools/phone-test.mjs`. On 28 December 2026 a Samsung A12s opened a first visit in about 3.2 s and walked at 31 to 37 frames a second.

## Publishing

The GitHub account **bsse23018** must be the active one:

```
gh auth status
gh auth switch --user bsse23018
npm run deploy
```

Then give it a version (see [CHANGELOG.md](CHANGELOG.md)) and commit the source to `main`. `node_modules/` and an old `dist/` are still tracked by git from the early days, so **do not use `git add .`**. Add only what you changed, for example `git add src index.html public`.

The live site follows within a minute or two. A visitor's device keeps old files only until the page changes, so nobody has to clear anything.

**Undo a bad publish:** `git log` on the `gh-pages` branch lists every published version. Go back to the last good source on `main`, and run `npm run deploy` again.

## When something is wrong

| What you see | Likely reason |
|---|---|
| Plain page instead of the hall | No graphics card, data saving, very slow internet, or an error: look in the browser's console. `?hall` in the address asks for the hall |
| An exhibit's reflection on phones is old | `cook` was not run, or only its first half |
| A shape does not change, or looks broken | `shapes.bin` is old: run `cook` |
| An ayah in the hall and on the plain page differ | Only one of its two places was changed |
| Site gone, or the domain does not work | `public/CNAME` must contain `tayyabnasir.me` |
| `npm run deploy` is refused | The wrong GitHub account is active |

## Handing it to someone else

- **Domain:** `tayyabnasir.me` is renewed where it was bought. Whoever holds that account controls the address.
- **Hosting:** give them access to the repository, or let them copy it. Any static host works: upload `dist/`.
- **HTTPS:** "Enforce HTTPS" is still off in the repository's Pages settings. Turning it on is recommended.
- **Search engines:** open since 28 December 2026. When projects or jobs change, also update `public/llms.txt`, the date in `public/sitemap.xml`, and the `application/ld+json` block in `index.html`. Its `dateModified` needs the time and time zone too, such as `2026-12-28T10:30:00+05:00`. To hide the site again, put `<meta name="robots" content="noindex">` in the head of `index.html`; do not block it in `robots.txt`, or search engines cannot read that line.
- **Fonts:** their licence is in `public/fonts-licence.txt`.

## Not done yet

- Not tested on phones weaker than the A12s, or on an iPhone.
- On a laptop the first drawn frame takes about half a second. It is the largest part left there.
- `node_modules/` and `dist/` could be removed from git.
