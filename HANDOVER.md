# Handover: how this site works and how to change it

For whoever changes tayyabnasir.me next, including its owner a year from now. Read "The short version" and the row you need in "I want to change…".

Other papers: [LEARNING.md](design-previews/LEARNING.md) says why it is fast, with every measurement. [NOTES.md](design-previews/NOTES.md) holds the design decisions, the sources of the ayat and small technical notes.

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

| File | What it holds |
|---|---|
| `index.html` | All words, links, search and sharing details, and a small script that starts the downloads and the graphics card early |
| `src/main.js` | Opens the hall, or falls back to the plain page. Starts the offline helper |
| `src/hall.js` | The hall: arches, floor, ayat list (`Q`), exhibits, camera stops, walking, sharpness |
| `src/mughal.js` | Patterns, flowers, petals and wind, picture frames, the garden and sky |
| `src/light.js` | Baked light and the shared shaders of every surface |
| `src/mirror.js` | The floor's reflection on phones |
| `src/shapes.js`, `src/img/shapes.bin` | Shapes worked out ahead of time |
| `src/style.css` | Text, buttons and the plain page |
| `public/` | Files served as they are: resume, icons, share picture, `CNAME` |
| `vite.config.js` | Build steps, including the offline helper `sw.js` |
| `design-previews/baked-light/` | Tools that bake the light, shapes and mirror pictures |
| `tools/phone-test.mjs` | Measures the built site on a real Android phone |
| `tools/resume.mjs` | Makes the resume PDF |
| `old-site/` | The previous website, kept whole |

## I want to change…

| What | Where | Also do |
|---|---|---|
| A sentence, link or job | `index.html` | Update `public/llms.txt` too. Look at that stop on a phone size: long text shrinks to stay clear of the ayah, but only to about two thirds |
| The resume | `design-previews/resume/resume.html` | `node tools/resume.mjs` makes a draft to look at, `node tools/resume.mjs publish` writes `public/resume.pdf` |
| A photo or screenshot | Same name and shape in `src/img/`, as WebP | `aurex` and `nure-desktop` have a small `-far` copy, shown first. The four pictures of the plain page also have a `-720` copy, 720 pixels wide. Replace every copy. Then `cook` (below) |
| The picture shown when the link is shared | `public/share.jpg`, 1200×630 | |
| An ayah or its translation | **Both** `index.html` and the list `Q` in `src/hall.js` | Check it letter by letter against Tanzil or Quran.com, then `cook`. The sources are listed in NOTES.md |
| Shape or place of an arch, frame or exhibit | `src/hall.js`, `src/mughal.js` | `cook` |
| Arches, lamps or sun, so the light changes | The same files and `bake.py` | `bake.py`, `pack.py`, then `cook` |
| Colour of a surface | Its material in `src/hall.js` or `src/mughal.js` | `cook`, so the phone's reflection matches |
| The entrance | As above | Retake `src/img/door-wide.webp` and `door-tall.webp`, the pictures shown while the hall loads. Leave the ayah panel in them empty |
| Speed of the walk | `walk` and the spring in `frame()` in `src/hall.js` | |

**`cook`** means these two commands, in this order. The first needs Google Chrome, the second Python with `numpy` and `Pillow`:

```
npm run cook
python design-previews/baked-light/mirror.py
```

Then open `src/img/mirror.webp` and check that every arch, lattice and exhibit is in it.

**Light:** `python design-previews/baked-light/bake.py` (about a minute), then `pack.py` in the same folder, then `cook`.

### Adding a stop

This is the largest change. Copy how an existing stop, such as Tayyab Chat, is done:

1. `index.html`: a new `<section>` with its ayah, text and buttons, in walking order.
2. `src/hall.js`: a line in `Q` for the ayah, a `plinth(...)` for the stand, a function that builds the exhibit, and its place in `later()`.
3. `src/hall.js`: one more camera position in **both** lists in `stops()` (upright and wide screens). The lists that name the exhibits in order (`[0,XN,X0,X1,X2,X3]` in `fitText`, the visibility list in `frame()`, and `standing`) need it too.
4. The stops are 16 m apart (`at:-18, -34, …`). A seventh ayah panel needs a longer hall: `END`, `LEN` and `MID` near the top, and `lampZ`.
5. `src/mirror.js`: a place for its picture in `AT`.
6. `cook`, then check every stop on a phone and a laptop.

Replacing a project in an existing stop is far easier than adding one.

## Rules that must not be broken

1. **The ayat are exact.** Never shorten, retype from memory or decorate them. Never cut letters out of the Quran font. Nothing may cover or crop an ayah, on any screen.
2. **No music over recitation**, in any video or sound.
3. **Every claim is true** and can be explained in an interview.
4. **This repository is public.** No keys, private notes or other people's details. `design-previews/NOTES-private.md` stays only on the owner's computer.
5. **On phones, sharp first, then smooth.** Aim: at least 30 frames a second on a Samsung A12s.
6. **Surfaces use the shared shaders** in `src/light.js`. Each extra kind of shader costs a phone 0.1 to 0.25 s on a first visit. Give new things a normal material: `matte()` converts it.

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

Then commit the source to `main`. `node_modules/` and an old `dist/` are still tracked by git from the early days, so **do not use `git add .`**. Add only what you changed, for example `git add src index.html public`.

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
