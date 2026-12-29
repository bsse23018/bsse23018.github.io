# tayyabnasir.me

Portfolio of Tayyab Nasir: a walk through a Mughal arcade, drawn in the browser with [three.js](https://threejs.org).

**Live:** https://tayyabnasir.me · **Version:** see [CHANGELOG.md](CHANGELOG.md)

## Run it

```
npm ci            install, once
npm run dev       work on it: http://localhost:5173/?hall   (add &lite for the phone version)
npm run build     make dist/
npm run preview   look at dist/ before publishing
```

## How the code is laid out

```
index.html          all words, links and search details
src/
  main.js           opens the hall, or falls back to the plain page
  hall.js           the table of contents: builds everything in order
  settings.js       numbers you may want to change
  stops/            one file for each stop: its ayah, exhibit, stand and camera
  building/         arches, walls, floor, lamps, end window, the name, the ayat
  exhibits/         parts the exhibits share: stands, phones, frames, flowers, photos
  outside/          garden, mosques, sky, petals, dust
  walk/             moving, buttons, fitting the screen, what happens in every frame
  graphics/         light, reflection, sharpness, shaders
public/             files served as they are
design-previews/    design notes, light tools, resume source
tools/              phone speed test, resume maker
old-site/           the previous website, kept whole
```

To add a project, copy `src/stops/template.js` and follow "Adding a project" in [HANDOVER.md](HANDOVER.md).

## Papers

| Read | To learn |
|---|---|
| [HANDOVER.md](HANDOVER.md) | How it works, how to change it, how to publish |
| [CONFIGURATION.md](CONFIGURATION.md) | Every configuration item, and how versions work |
| [CHANGELOG.md](CHANGELOG.md) | What each version changed |
| [src/stops/README.md](src/stops/README.md) | Every field of a stop file |
| [design-previews/LEARNING.md](design-previews/LEARNING.md) | Every optimisation, with its numbers |
| [design-previews/NOTES.md](design-previews/NOTES.md) | Design decisions and the sources of the ayat |
