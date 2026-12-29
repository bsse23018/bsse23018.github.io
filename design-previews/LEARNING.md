# How the hall was made fast: every optimisation, with its numbers

A learning record of the 3D Mughal hall at tayyabnasir.me, from the first draft to now. Each entry says what was slow, what changed, why it works, and what was measured. Things that were tried and did **not** help are here too: they teach just as much.

**Add a new entry each time something is optimised, tested or dropped.**

## Read the numbers correctly

- **Compare only inside one row.** The laptop runs at different speeds on battery, on mains power and when busy. The same version opened in 2.9 s one time and 4.6 s another.
- **"Simulated phone"** is Chrome on this laptop (Intel UHD 620) at a phone's screen size, with the processor slowed 2 or 4 times. It is **not** a real Samsung A12s.
- **"Hall opens"** was counted two ways. "From code start" begins when the hall's own code runs. "From tap" also includes the page and the code download, so it is longer.
- fps = frames a second (higher is better). ms per frame = work for one frame (lower is better; 30 fps allows 33 ms).
- "Not measured" means exactly that. No number was guessed.
- **"Live site" in Parts 4 to 10** means the first 3D version, published on 23 December 2026. It was replaced on 28 December 2026.

## The whole journey on one page

Three versions, from the base to now:

| | Old site (May 2026) | First 3D hall (23 December) | Now (28 December) |
|---|---|---|---|
| What it is | React page with a 3D background | Walk through a Mughal arcade | The same walk, prepared ahead of time |
| Hall opens, real A12s, first visit, without internet time | no hall | 9.2 to 9.8 s | **3.1 s** |
| Walking, real A12s | no hall | 29 fps | **31 to 37 fps** |
| Hall opens, laptop on the real internet | no hall | not measured the same way | **3.8 s first visit, 1.4 s return** |
| Triangles at the entrance, phone, without reflection | no hall | 168,000 | **89,000** |
| JavaScript, zipped | 306 KB | 165 KB | 176 KB |
| Whole site, unzipped / zipped | 1.58 / 0.74 MB | 2.09 / 1.60 MB | 2.46 / 1.96 MB |

- The new site is larger as a folder, because light, shapes and the reflection are now made before publishing and shipped. That is the trade: more bytes, much less work for the device.
- The old site's speed was not measured before it was replaced, so no speed-up is claimed against it.

Every optimisation by type, with its entry number:

| Type | Entries |
|---|---|
| Fewer bytes | 4 photos and fonts, 4b no React, 19 packed shapes, 53 smaller pictures |
| Work done before publishing | 18 baked light, 19 shapes and ayat layout, 33 flat pictures for the reflection |
| Fewer things to draw | 5 one shape many times, 21 hidden faces, 25 to 28 fewer triangles, 29 nothing behind the visitor |
| Less work per pixel | 1 lights and materials, 2 glow and floor, 10 sharpness that adapts, 13 phones draw straight to the screen |
| Less work at rest | 7 half as often, 15 frozen reflection |
| Shaders | 20 one per surface, 40 start early, 43 to 45 a few shared ones that start first, 46 hidden waits |
| Opening order | 6 small pieces, 8 picture first, 14 entrance first, 34 to 39 start, unpack and fit in a better order, 47 patterns off the graphics chip |
| Return visits | 9 files kept on the device |
| For devices without 3D | 11 plain page, 53 smaller pictures |
| Sharp text | 3 ayat on their own layer |
| Tried or considered, not used | 16, 17, 22, 23, 24, 30, 48, 59 |

## Where it stands (28 December 2026)

The first 3D version against the new one, simulated phone.

| | 23 December | New version | Change |
|---|---|---|---|
| Hall opens, from tap (4 pairs of runs) | 5.6 s | 3.8 s | about 1.5 s sooner |
| Walking, average (3 runs each) * | 37 fps | 50 fps | 35% faster |
| Slowest single walk * | 29 fps | 43 fps | +14 fps |
| Work in a normal frame * | 19 ms | 9 ms | 54% less |
| Work in a heavy frame * | 30 ms | 15 ms | 51% less |
| Whole site, unzipped | 2.09 MB | 2.29 MB | 0.2 MB more |
| Whole site, zipped | 1.60 MB | 1.79 MB | 0.19 MB more |

On a **real Samsung A12s**, a first visit opens in 3.1 s instead of 9.8 s (Part 10), and walking averaged 37 fps instead of 29 (entry 41, before Part 10, which makes a frame about 2.5% slower).

The table above is the simulated phone, before Part 10.

\* Measured just before the last step (entries 34 to 40). That step left walking speed unchanged: 54.5 fps after it, 53 to 54 before it.

---

## Part 0. The base: the old site (May 2026)

### 0. Where it started
- **What it was:** a React page with Framer Motion animations, Tailwind styles and a decorative 3D background (React Three Fiber). It is kept whole in `old-site/`.
- **Numbers:** one JavaScript file of 1.09 MB, 306 KB zipped. Styles 24 KB, 4.5 KB zipped. The whole site 1.58 MB, 0.74 MB zipped.
- **Speed:** opening time and fps were not measured before it was replaced.
- **For search engines:** two `<title>` tags, no `<h1>`, and a page that stayed empty until all the JavaScript had run.
- **Why it was replaced:** the design, not the speed. The new hall is far more to draw, so everything below is about paying for that.

## Part 1. The first draft (23 December 2026)

### 1. Fewer lights and cheaper materials
- **Problem:** after the flowers, garden and frame were added, the draft ran at 19 fps.
- **Change:** three lamp lights that walk with the visitor instead of eight fixed ones; matte surfaces use a simpler light formula (Lambert instead of Standard); the sky is drawn last; edge smoothing uses 2 samples instead of 4; the starting resolution is capped; fewer triangles in roses and upload boxes.
- **Why it works:** every pixel pays for every light. Drawing the sky last means the pixels hidden by walls are never painted.
- **Numbers:** 19 → 53 to 56 fps, for all of these together. Not measured one by one.

### 2. Cheaper glow and floor
- **Problem:** with motion switched on, scrolling ran at 33 fps.
- **Change:** the glow effect (bloom) works at a little over half size, the floor's blur takes 9 samples instead of 25, and the mirror picture is 512 pixels instead of 1,024.
- **Why it works:** a blurred picture loses nothing visible when it is worked out small.
- **Numbers:** scrolling 33 → 53 fps, Next button 58 fps.

### 3. Ayat on their own layer
- **Problem:** ayat drawn inside the 3D picture were blurry, because the 3D picture changes its resolution.
- **Change:** the words are drawn on a separate flat canvas above the hall, always at the screen's full resolution.
- **Why it works:** text sharpness no longer depends on 3D speed. The 3D picture can drop its resolution and the ayat never do.
- **Numbers:** a quality change; speed not measured.

## Part 2. The first real build (23 December 2026)

### 4. Smaller, later photos and self-hosted fonts
- **Change:** photos became WebP; a small photo shows first and the full one arrives after the hall opens; fonts come from the site itself instead of Google.
- **Why it works:** fewer bytes before opening, and no wait for a second server (the Google Fonts file alone took 1.6 s in one test).
- **Numbers:** first visit 1,069 KB → 584 KB. The hall needed about 380 KB before the full photos.

### 4b. No React in the new site
- **Change:** the hall is plain JavaScript with three.js. The words are ordinary HTML, already complete in the page.
- **Numbers:** zipped JavaScript 305 KB in the old site → 165 KB, 46% less, mostly from dropping React. On the live site gzip takes the hall's code from 606 to 164 KB.

### 5. One shape, drawn many times (instancing) and joined shapes
- **Problem:** each separate thing costs a "draw call", an instruction from the processor to the graphics chip.
- **Change:** lamps, arches, petals, flowers and trees are one shape each, drawn many times in a single call. Exhibit parts that share a material, and the six roof beams, are joined into one.
- **Numbers:** draw calls at the entrance 401 → 229 → 165 or fewer. Instancing alone saves about 94% of the calls that separate copies would need (about 18 times fewer).
- **What is reused, and how often** (counted in the code on 29 December 2026):

| Made once | Used |
|---|---|
| Arch across the hall, with its trim | 13 times |
| Side section: an arch on the left and one on the right, with trim | 14 times, so 28 arches |
| Hanging lamp | 12 times |
| Mosque outside | 4 times |
| Cypress tree | 64 times |
| Garden kiosk | 16 times |
| Petal | 430 times |
| Rose and leaf | every flower on the exhibits; only size, angle and colour differ |
| Block in the EduStream queue | up to 150 times |
| Layer that gives the name its depth | 16 times, 8 on phones |
| Exhibit stand, rounded box, picture frame, phone | one recipe each, called with other sizes |

- **The same idea elsewhere:** one 8-metre section of baked light serves the whole hall (entry 18), one picture of an arch serves its every reflection (entry 33), and three shaders serve every surface (entry 43).

### 6. Building in small pieces
- **Change:** the code pauses between building steps (`scheduler.yield`), and shaders and pictures are prepared before the hall shows.
- **Why it works:** the page can answer the visitor between pieces, and the first walk does not stutter while shaders compile.
- **Numbers:** hall opens 4.4 → 3.5 s at full speed and 13.2 → 11.5 s on 3G, together with two bug fixes from the same round. Not measured alone.
- The very first build opened in 11.4 s at full speed and 26.1 s on 3G, but that was timed **without** a graphics card, so it is not a fair comparison.

### 7. Draw half as often when nothing moves
- **Change:** when the visitor stands still, every second frame is drawn, and the floor's reflection refreshes once in six of those.
- **Why it works:** only lamps, dust and sky move, so nobody sees the difference. It saves battery and heat.
- **Numbers:** processor 51% → 32% busy while standing still.

### 8. Opening picture first
- **Change:** a small still picture of the entrance loads before the fonts and shows while the hall is built. The styles are inside the page, and the hall's code is fetched early (preload).
- **Numbers:** first picture after about 0.9 to 1.1 s. Hall opens 6.4 → 4.9 s on slow 4G and 3.2 → 3.0 s at full speed (together with entries 9 and 10).

### 9. Files kept on the device (service worker)
- **Change:** a small script keeps the site's files on the visitor's device. The page itself is always fetched fresh.
- **Why it works:** file names change when their contents change, so a kept file is never out of date.
- **Numbers:** return visit on 3G 11.1 → 1.3 s. It also works offline.

### 10. Sharpness that adapts
- **Problem:** the hall could get stuck at a low resolution.
- **Change:** full resolution when standing still. While walking, the sharpest level the device can keep smooth. It can climb back and is remembered for next time.
- **Numbers:** picture at rest 943×526 → 1887×1053 pixels. Walking 12 to 43 → 35 to 54 fps on the same screen.

### 11. A plain page for devices without 3D
- **Change:** no graphics card, very slow internet or data saving: start with the light page and offer the hall as a button.
- **Numbers:** the plain page is 18 KB, or 6.8 KB zipped. With fonts and script about 148 KB.

### 12. Lighthouse: an honest result
- **Numbers:** phone performance 65 → 66, desktop 74 → 73. The time the page was blocked on a phone fell from 5.1 to 3.2 s. Accessibility and best practices 100.
- **Lesson:** much better real behaviour hardly moved the score, because building a 3D scene is itself heavy.

## Part 3. The Samsung A12s (23 December 2026)

### 13. Phones draw straight to the screen
- **Problem:** on a real Samsung A12s the hall looked very blurry. The phone could not keep up, so resolution fell to 0.75, as low as about 310×690 pixels on a 720×1600 screen.
- **Change:** phones skip the effects stage. Fog and colour happen inside each material, the glow is a painted soft light, and there are two moving lights instead of three. Resolution never falls below 1.1.
- **Why it works:** the effects stage fills every pixel of the screen several more times, and filling pixels is what a weak graphics chip does worst.
- **Numbers:** each frame 25 to 55% less time at full sharpness, measured on the laptop at phone size. Confirmed on the real A12s: "Sharp now".

## Part 4. Opening sooner, first round (27 December 2026)

### 14. Build only what the entrance shows
- **Problem:** the visitor waited for the *whole* hall. Out of 9.4 s on a simulated phone with slow 4G, 3.1 s was download and the rest was the device working: 3.8 s building, 1.4 s shaders, about 1 s for the first picture.
- **Change:** the entrance and the first stops are built first. EduStream, Tayyab Chat, the portrait and the later ayat are prepared after the hall opens.
- **Numbers:** simulated phone, from code start, about 8.3 → 6.4 s (23% sooner). Laptop 1.5 to 2.4 → 1.2 to 1.9 s. The rest is ready about 2 s after opening.

### 15. Reflection frozen while a phone stands still
- **Change:** when a phone visitor stops, the floor gets one last clean reflection and keeps it. Standing still aims for 30 fps.
- **Numbers:** reflection redraws at rest: 2 to 3 a second → 0.

### 16. Tried: `willReadFrequently` canvases. Dropped here, used later in entry 47
- **Idea:** keep the pattern drawings in normal memory instead of on the graphics chip.
- **Numbers:** slower, 10.5 to 11 s against 4.7 to 6.8 s.

### 17. Tried: twice the detail on the chat screen. Dropped
- **Idea:** the chat text looked blurry, so double its picture size.
- **Result:** no visible change. The letters were simply too small. Making them larger fixed it.
- **Lesson:** find the real cause before spending memory on it.

### 17b. Small savings, not measured alone
- Only the first ayah is laid out before opening; the others follow after it, with the same words and font.
- The places of the menu words, needed so an ayah never passes behind them, are read once every 20 frames instead of in every frame.
- Birds, fountains, leaves and the far garden are left out of the phone's floor reflection.
- The full photos are unpacked in the background after opening.

## Part 5. Baked light (27 December 2026)

### 18. All light worked out ahead of time
- **Problem:** every pixel worked out sun, sky and lamps again in every frame, though they never change.
- **Change:** a Python script works out the light once, with bounces. Walls read it from a small picture (a lightmap). Exhibits and flowers read it from a grid of points (light probes). Game engines such as Unity do the same.
- **Why it is small:** the hall repeats every 8 metres, so one section serves the whole hall.
- **Numbers:** first test 14 KB extra; final light picture 13 KB, plus about 4 KB of probe data. Hall opens 6.2 → 4.1 s on a simulated phone (middle of 8 runs) and about 2.0 → 1.8 s on the laptop. That includes entries 19 to 21.
- **Walking:** no clear gain: 34 and 37 fps before, 36 and 39 after. The real gains were opening time and a much warmer look.

### 19. Shapes made ahead of time and zipped ("cooking")
- **Problem:** the phone worked out every arch, frame and box from formulas on every visit.
- **Change:** `npm run cook` makes them once and stores them in `shapes.bin`. Numbers are rounded to 16 bits and stored as the difference from the one before, which zips far smaller. The measured layout of the ayat is stored too.
- **Numbers:** first try 144 KB, too much; after removing hidden faces 76 KB; after entry 25, 71.6 KB.

### 20. One shader per surface on phones
- **Problem:** the screen and the mirror needed different versions of each shader, and the phone switched between them twice in every frame.
- **Change:** the mirror stores the finished picture, exactly as the screen does.
- **Numbers:** one shader where there were two, and half the mirror's memory. Time saved not measured alone.

### 21. Faces nobody can see
- **Your idea:** if only the front of a wall is visible, why build the back?
- **Change:** backs of boxes, outer walls, and the back and roof of the mosque are removed.
- **Numbers:** part of 144 → 76 KB in entry 19. No holes found, even on a very wide screen.

### 22. Tried: fewer petals on phones. Dropped
- **Numbers:** 31.5 fps with fewer petals, 34.6 with all of them. No gain, so the full gust stays.

### 23. Considered: WebAssembly. Not used
- **Reason:** it could speed up only the petals' movement, about 1% of the work.

### 24. Considered: Meshopt, Draco, Nanite, quad remeshers, flat trees. Not used
- **Meshopt / Draco:** the shapes are already packed in a similar way, and these need an extra decoder download.
- **Nanite:** exists only in Unreal Engine 5. **Quad remeshers:** made for messy hand-made models, not shapes from formulas.
- **Flat trees:** hiding *all* trees gave no clear saving. Everything outdoors took 1 to 4 ms of a 25 to 34 ms frame.

## Part 6. Fewer triangles (27 December 2026)

A separate agent did this, one item at a time, with frozen before-and-after pictures. The table shows the phone's entrance. Each row includes the rows above it.

| Step | Triangles | With reflection |
|---|---|---|
| Start | 167,530 | 294,492 |
| 25. Arch trim | 153,714 | 266,860 |
| 26. Roses | 131,454 | 222,340 |
| 27. Mosque, kiosks, lamps, trees | 120,014 | 210,900 |
| 28. Walls, sky, chains, exhibits | 111,088 | 193,048 |
| 29. Parts already walked past | 89,384 | 170,798 |

### 25. Arch trim: 8 well placed points instead of 10 even ones
- **Why it works:** points sit closer together where the curve bends most, so fewer points follow it equally well.

### 26. Lighter roses far away (level of detail)
- **Change:** beyond 24 m a rose has 63 triangles instead of 168, with shading copied from the full one.

### 27. Outdoors
- **Change:** dome rings that sit within about half a pixel of the curve, buried undersides and hidden backs are gone.

### 28. Walls, sky, lamp chains, exhibits
- **Numbers:** sky dome 2,976 → under 400 triangles; lamp chains 32 → 6 sides; EduStream draws only the blocks that exist, not all 150.

### 29. Do not draw what is behind the visitor
- **Change:** repeated parts are dropped once they can no longer be inside the view. Exhibits are dropped 2 m after passing instead of 5 m.
- **Numbers:** at the last stop on the laptop, with reflection, 148,719 → 55,043 triangles with **zero** changed pixels.

### The result of entries 25 to 29

| Phone, without reflection | Before | After | Less |
|---|---|---|---|
| Entrance | 168,000 | 89,000 | 47% |
| AUREX | 176,000 | 105,000 | 40% |
| Tayyab Chat | 124,000 | 43,000 | 65% |
| Contact | 108,000 | 23,000 | 79% |

- **Laptop entrance:** 151,090 → 89,212.
- **Walking speed, mesh alone:** too noisy to claim a gain (37 to 57 fps between runs).
- **Opening:** 2.8 → 2.7 s, almost nothing, because the shapes were already made ahead of time.

### 30. Tried in the mesh work and dropped
- **Near rose cut to 132 triangles:** tiny holes close up.
- **"Empty" leaf triangles removed:** they form the folded tip, and slits appeared.
- **Undersides on the floor removed:** the reflection still sees them.
- **Lamp brass left out of the mirror:** a visible change for under 1% less.
- **Not built after calculating:** simpler petals (2.6 pixels off), fewer dome sides (outline already at the limit), mosque split by side (saves about 3,600 triangles but adds draws).

### 31. A bug found on the way
- Rare bright dots in the floor came from petals seen edge-on. Reading the light inside the covered part of the pixel (`centroid`) fixed it.

## Part 7. The phone's reflection (27 December 2026)

### 32. How much does the reflection cost?
- **Test:** a throwaway copy without it.
- **Numbers:** 36 → 47 fps on average, slowest walk 25 → 33 fps, heaviest frame 310,000 → 176,000 triangles, draw calls 167 → 91. The three pairs differed a lot (11%, 18% and 70%).
- **Lesson:** a mirror draws the hall twice, so it doubles the cost of everything in it.

### 33. A mirror made of flat pictures (impostors)
- **Change:** on phones the floor no longer mirrors the full hall. Each arch, wall, lamp and exhibit is photographed once and stands as a flat card in its true place, so the reflection still moves correctly. Petals, the name, the video queue and chat screens stay live.
- **Numbers:**

| At the entrance | Before | After |
|---|---|---|
| Draw calls for the reflection | 70 | 9 |
| Triangles for the reflection | 127,000 | 34,000 |
| A frame with reflection (average of 3 places) | 35 ms | 29 ms |
| Extra download | none | 88 KB picture, about 92 KB in all |

- **Surprise:** alone it gave **no** fps gain (34 before, 33 after). The old mirror was redrawn only every second to fourth frame, so its cost was already spread out. The new one can follow the camera in every frame.
- **It cost** about 0.2 s at opening (2.7 → 2.9 s), because its picture had to be unpacked. Entry 35 fixed that.
- **Mesh and mirror together** (6 pairs): average 46 → 49 fps, slowest walk 32 → 39 fps, heavy frames 20.5 → 14.6 ms, heaviest frame 310,000 → 147,000 triangles, most draw calls 167 → 99. Laptop unchanged (44 to 48 fps in both).

## Part 8. Opening sooner, second round (28 December 2026)

First the wait was split into parts (simulated phone, from tap, 6 runs):

| Part | Time |
|---|---|
| Page, graphics card test, hall code | 1.7 s |
| 3D setup, fonts, light and shape files | 0.4 s |
| Building the hall | 1.8 s |
| Shaders | 0.75 s |
| Sending pictures to the graphics chip | 0.35 s |
| First frame | 0.55 s |
| **Total** | **about 5.5 s** |

A 10 Mbps connection gave nearly the same total, so the wait is mostly the device's own work, not the download.

### 34. Start the graphics card once, and downloads before it
- **Problem:** the page started 3D only to test for it, threw it away, and the hall started it again. The test took about 0.4 s in one trace, and downloads waited behind it.
- **Change:** downloads start first. The canvas used for the test is the one the hall draws on.
- **Numbers:** time before the hall's code starts 2.8 → 1.6 s (8 runs each, on battery). The total fell by less, because some of that work moved to later: 6.2 → 5.6 s, together with entries 35 to 37.
- **Cost:** a computer without a graphics card now downloads some hall files it does not need.

### 35. Unpack pictures away from the main thread
- **Change:** `createImageBitmap` unpacks pictures in the background while the hall is built.
- **Numbers:** sending pictures 0.33 → about 0.03 s.

### 36. Fit the texts after opening
- **Problem:** each text is measured many times to stay clear of its ayah. All six were done before opening, though none shows yet.
- **Change:** they are fitted one at a time just after opening.
- **Numbers:** about 0.12 s in the profile. Camera and sizes, with entry 37: 0.29 → 0.015 s.

### 37. Set the canvas size once
- **Problem:** two calls each made the canvas memory again.
- **Change:** one call, `setDrawingBufferSize`.
- **Numbers:** about 0.08 s in the profile.

### 38. Stone texture in two colours, one after the other
- **Change:** 9,000 small marks are painted grouped by colour instead of changing colour at random.
- **Numbers:** not measured alone.

### 39. First frame without its reflection
- **Change:** the very first frame skips the reflection; the next one has it. The hall is still fully see-through at that moment, so nobody can see it.
- **Numbers:** entries 34 to 39 together: 2.87 → 2.48 s from tap (5 pairs on mains power, better in all 5).

### 40. Shaders start while the hall is still being built
- **Problem:** with the rest faster, the finished hall waited about 0.45 s for the graphics card to prepare its shaders.
- **Change:** the building's shaders start as soon as its materials exist, and the floor's and mirror's soon after.
- **Why it works:** the graphics card and the processor now work at the same time instead of one after the other.
- **Numbers:** 4.19 → 3.94 s (4 pairs, better in all 4).

### The result of entries 34 to 40

| From tap, simulated phone | Before | After |
|---|---|---|
| Against the version before this round (4 pairs) | 4.6 s | 4.0 s |
| Against the live site (4 pairs) | 5.6 s | 3.8 s |
| Against the live site, 4G-like connection (only 2 pairs, one of them equal) | 6.1 s | 5.0 s |

The guess beforehand was 0.7 to 1.2 s. The real saving was about 0.6 s.

## Part 9. The real Samsung A12s (28 December 2026)

Android 13, Chrome 159, Mali-G52 graphics, on the charger and cool. Both versions were served from the laptop over USB, so internet time is left out.

### 41. First visit and later visits are two different tests
- **Problem:** the first phone test showed no gain at opening: live 2.55 s, new 2.65 s (3 runs each). The new version's very first run took 5.1 s.
- **Likely cause:** Chrome keeps finished shaders from earlier visits. The live site had probably been opened on this phone before, so its shaders were ready.
- **Change to the test:** every shader gets a different, useless first line, so nothing saved can be reused. That is what a new visitor gets.

| Real A12s | Live site | New version | Change |
|---|---|---|---|
| Hall opens, first visit (middle of 4 runs) | 9.2 s | 5.8 s | 3.4 s sooner, 37% |
| Hall opens, shaders already saved (middle of 3) | 2.55 s | 2.65 s | about the same |
| Walking, average of 6 walks | 29 fps | 37 fps | 29% faster |
| Slowest walk | 24 fps | 28 fps | +4 fps |

- **30 fps target:** the average passes it. The first walk (28 fps) does not quite; the second is exactly 30.
- **Lesson:** always say which visit was measured, first or repeat.

### 42. Where the first visit's 5.8 s goes on the A12s

| Part | Time |
|---|---|
| Page and hall code | about 0.4 s |
| Building the hall | about 0.8 s |
| **Waiting for the graphics chip to prepare shaders** | **about 4.5 s** |
| First frame | about 0.1 s |

- **Lesson:** the simulated phone hid this. Slowing a laptop's processor does not slow its graphics chip, and there shaders looked like only 0.75 s. On the real phone they are more than three quarters of the wait.
- **Next step:** fewer shaders. See Part 10.

## Part 10. A first visit under 4 seconds (28 December 2026)

Goal: on the A12s a new visitor should see the hall within 4 seconds. All times here are from the real phone, with nothing saved from earlier visits.

### 43. 36 shaders became 14, then 16
- **Problem:** the phone prepared 36 different shaders before opening, 58 to 258 ms each, 4.3 s in all, one after the other. Most were near copies: with a picture or without, with fog or without, inside or outside.
- **Change:** those differences are now settings (uniforms) of a shared shader instead of separate shaders. A plain white dot stands in where a surface has no picture. The dusk sky in the phone's reflection gets its colours from JavaScript instead of a shader.
- **Numbers:** preparing them 4.3 → 2.3 s with 14 shaders. It is 16 now, after entry 44. Hall opens 5.8 → 4.0 s, together with entry 45.

### 44. One shader for everything was too many
- **Problem:** with a single shared shader, each frame took about 9% longer on the A12s, because walls carried the maths for polished gold too.
- **Change:** three shared shaders: the building, polished metal and glass, everything else.
- **Numbers:** extra time per frame, over 8 places: 9% → 6% with walls separate → 2.5% with metal separate as well. The last is close to the noise of the test.
- **Lesson:** fewer shaders open faster, specialised shaders run faster. The best point is in between, and only measuring finds it.

### 45. Shaders start first, before anything is built
- **Change:** small stand-in shapes ask for the shared shaders at the very start.
- **Why it works:** the graphics chip works while the processor builds the hall.

### 46. Two hidden waits
- **Found by** recording the phone's graphics thread. The chip sat idle for 0.7 s because the browser had not passed the shaders on yet. Later, changing the canvas size froze the page for 1.3 s until every shader was finished.
- **Change:** `flush()` hands the shaders over at once. The canvas gets its size, and the chip is asked its limits, before the first shader.
- **Numbers:** the hall is built after 1.0 s instead of 2.6 s. The total did not fall yet, because the wait moved to the pictures.

### 47. Wall patterns drawn by the processor on phones
- **Problem:** the 27 pattern canvases were drawn by the graphics chip, which was busy with shaders: 1.2 s. A ready picture of similar size took 20 ms.
- **Change:** on phones the patterns are drawn in normal memory (`willReadFrequently`), while the chip prepares shaders. The name's letters use one pattern each instead of two.
- **Numbers:** hall opens about 4.0 → 2.6 s, together with entry 46.
- **Lesson:** this is the same idea as entry 16, which was slower in the simulation and dropped. On the real phone it was a large gain. The simulation slows the processor 4 times and leaves the graphics chip fast, the opposite of a cheap phone.

### 48. Considered: shipping ready-made shaders. Not possible
- **Your idea:** Chrome saves finished shaders, so why not send them along?
- **Reason:** finished shaders are made for one exact graphics chip and driver, and WebGL has no way to load them. Only the source text can be sent, and it is already inside the hall's code.

### The result of Part 10

| Real A12s, first visit | Live site | Before Part 10 | Now |
|---|---|---|---|
| Hall opens (middle of 4 runs) | 9.8 s | 5.8 s | **3.1 s** |

- The live site and the new version were measured in turns. 5.8 s is from an hour earlier, when the live site took 9.2 s.
- An earlier build with one shared shader opened in 2.6 s. Half a second of that was given back for smooth walking (entry 44).
- **Laptop:** opening unchanged, 3.1 s before and 2.9 s after (4 runs each). Pictures of six of the seven stops are practically identical to before; at the entrance only the edges of the name differ by a hair.
- **Not included:** internet time, because the files came over USB. **Not tested:** weaker phones such as the Samsung A10s.

---

## Part 11. Live, and why the laptop does not open in 1 second (28 December 2026)

### 49. The new version on the real internet
- **Published** 28 December 2026. Every published file checked was the same as the build.
- **Laptop (Intel UHD 620, on battery):** a first visit opens in **3.8 s**, a return visit in **1.4 s**.
- **Why a return visit is faster:** the browser already has the files and the finished shaders (entry 48 explains why shaders cannot be sent along).

### 50. Where the laptop's time goes
Without the internet (files on the same laptop), about 2.0 s:

| Stage | Time |
|---|---|
| Page and code start | 0.55 s |
| Light and shapes arrive | 0.15 s |
| Setting up, fonts | 0.13 s |
| Building the hall | 0.2 s |
| Waiting for shaders | 0.4 s |
| Drawing the first frame | 0.55 s |

- On the live site, 2.1 s of the 3.8 s pass before the hall's code runs. Most of that is download.
- **So 1 second is not realistic for a first visit**: without any internet time it still takes 2 s. The next things to shorten are the first frame and the wait for shaders. Not started.

### 51. A tool that measures the real phone
- `npm run build`, then `node tools/phone-test.mjs` with an Android phone on USB. It forces true first visits, prints each stage and the fps of six walks, and cleans up.
- **Numbers on the A12s after Part 10:** opens in 3.3 and 3.2 s. The walks ran at 32, 32, 32, 35, 31 and 37 fps, so all six are above 30.

### 52. A fault found while testing the handover steps
- **Problem:** `npm run cook` photographs the hall for the phone's reflection. The hall had learned to skip what the visitor has walked past, and the photographs skipped it too. The new picture lost the arch patterns and a lattice window.
- **The live site was never wrong:** its picture was taken before the skipping was added. The next change to the hall would have broken it.
- **Change:** `whole()` in `src/shapes.js` brings everything back before the photographs. Checked by eye against the live picture; the ready-made shapes came out byte for byte the same.
- **Lesson:** a speed trick made for the visitor's view is wrong for any other view. Run the instructions you write down.

### 53. Smaller pictures for the plain page
- **Found by** Google PageSpeed on 28 December 2026: three pictures were larger than shown, 204 KB too much. Its test machine saw the plain page, the one without 3D.
- **Change:** a copy 720 pixels wide of the four pictures on the plain page. The browser picks the size that fits the screen (`srcset`).
- **Numbers:** the four pictures 359 → 150 KB on a phone screen of ordinary sharpness and on a laptop. Very sharp screens still take the large ones.
- **The hall is unchanged:** checked at laptop and phone size, it uses only its own full-size pictures. The site's folder grows by 150 KB, which hall visitors do not download.

### 54. Two PageSpeed notes that need no change
- **"Use efficient cache lifetimes, 592 KB":** GitHub Pages tells browsers to keep files for 10 minutes only, and this cannot be changed there. The service worker already keeps the files on the device, so a return visit does not download them again.
- **"Network dependency tree, 600 ms":** page, small script, hall. Where 3D can run, the page already asks for the hall's code at once, without waiting for the small script.

---

## Part 12. Search engines, and what the scores mean (28 December 2026)

### 55. All words are in the page itself
- **Change:** every word is ordinary HTML, ready before any script runs (static, made once and served as it is). The old site showed nothing without its JavaScript.
- **Why it works:** search engines and AI tools read the page at once, and it is also the page for devices without 3D.

### 56. Opened to search
- **Before:** a `noindex` line kept the site out of search results on purpose until it was finished. It cost points: Lighthouse's SEO score was 66.
- **Change:** the line is gone. `robots.txt` allows everyone and names the site map, `sitemap.xml` lists the page, and `llms.txt` gives AI tools a short summary.
- **Checked:** the page answers normally to the names of Google's, Bing's, OpenAI's, Anthropic's and Perplexity's crawlers.
- **Not known yet:** the place in search results. That takes days to weeks.

### 57. Details that Google and Bing pointed out
- **Google's test:** the profile data is valid. One small note, `dateModified` had no time and time zone. Fixed.
- **Bing's report:** two titles and no `<h1>`. Both belong to the **old** site, which Bing still remembered. The new page has one of each.
- **Description:** 171 → 148 characters, because search results cut it at about 160.

### 58. PageSpeed: 98 on a phone, and an honest reading
- **Numbers:** performance on a phone 98, everything else 100, as reported by the owner on 28 December 2026, before entry 53 was live.
- **What it measured:** the plain page, not the 3D hall, most likely because Google's test machine has no graphics card. In entry 12 the hall itself was measured on this laptop: 66 on a phone, 73 on a computer.
- **Lesson:** never quote the 98 as the hall's speed. For the hall, use the A12s and laptop numbers.

### 59. Ideas that were discussed and not built
- **A fixed limit of 30 fps on phones:** 30 is the aim, not a lock. A lock does not help the moments below 30, and it does not make the hall open sooner. It would save heat and battery, so it can still be useful.
- **Drawing only what changes while walking:** when the camera moves, every pixel changes, so nothing can be kept. At rest it would work, but there the speed is already fine.
- **One fixed reflection while walking:** it would slide with the floor like a sticker. Entries 15 and 33 took the useful half: frozen at rest, cheap flat pictures while moving.
- **Moving the whole hall to a second processor thread:** a large rebuild with an uncertain gain, because the longest wait was the graphics chip. Unpacking pictures does happen in the background (entry 35).
- **Blurring the background while walking:** not built and not measured.

---

## Part 13. The code in small files (29 December 2026)

### 60. Splitting the code without slowing it down
- **Before:** five large files. `hall.js` alone was 437 dense lines in one function, so every change meant searching through all of it.
- **Change:** 51 files named after what they hold, with `hall.js` as the table of contents. The build still joins them into one file, so a visitor downloads no extra files.
- **Size:** the hall's code went from 625 to 631 KB, or 174.6 to 178.0 KB zipped (+3.4 KB). Clear names inside shared objects cannot be shortened by the build.
- **Speed:** no slower. First visit on the laptop, without internet time, the middle of 8 turns each: 2.07 s before, 1.88 s after. The turns differed by more than that, so it is not counted as a gain. The A12s was not measured again.
- **Proof that nothing changed:** both versions were walked with the same clock and the same "random" numbers, and 14 moments were pictured on each of two screens. At first three.js's random IDs shifted the flowers; with those set apart, the pictures matched to a few pixels, apart from differences the old version also shows against itself.
- **What the pictures caught:** one real mistake, a wrongly rounded inner edge on the two picture frames, which no error message had shown. Comparing the ready-made shapes caught a second one: a changed name made the two frames be built on the spot instead of read from the file.
- **Names above this entry:** older entries may name files that have moved. `mughal.js` became `building/patterns.js`, `exhibits/` and `outside/`; `light.js`, `mirror.js` and `shapes.js` are now in `graphics/`.

---

## What each stage did to the size

| Version | Unzipped | Zipped |
|---|---|---|
| Old site, before the hall | 1.58 MB | 0.74 MB |
| First 3D version | 2.09 MB | 1.60 MB |
| + baked light and ready-made shapes | 2.19 MB | 1.71 MB |
| + fewer triangles | 2.19 MB | 1.70 MB |
| + phone reflection | 2.29 MB | 1.79 MB |
| + opening sooner | 2.29 MB | 1.79 MB |
| + shared shaders | 2.29 MB | 1.79 MB |
| + smaller extra pictures, search files, new resume | 2.46 MB | 1.96 MB |

- The hall's code is 631 KB, or 178 KB zipped. Pictures and fonts hardly shrink, because they are already compressed.
- These are whole folders. A visitor downloads only part of that: in the first 3D version about 400 KB to open the hall and 890 KB for a full visit.

## Lessons worth repeating in an interview

1. **Measure first.** Most of the wait was the processor and graphics card, not the network.
2. **Do the work once, ahead of time.** Light, shapes, text layout and the phone's reflection never change, so they are made before publishing.
3. **Do not draw what nobody sees.** Behind the visitor, back faces, far detail, a still floor.
4. **Let things happen at the same time.** Downloads, picture unpacking and shaders now overlap with building.
5. **Show something early, finish later.** A still picture, then the entrance, then the rest.
6. **A smaller part is not always a faster whole.** The new reflection was far lighter and gave no fps by itself.
7. **Test fairly.** Run old and new in turns, on the same power, with nothing else running. One reading of 27 against 43 fps was only another test running at the same time.
8. **Test on the real device.** The simulation hid the biggest cost and gave the wrong answer about one fix.
9. **Write down what failed, and why.** Fewer petals and WebAssembly sounded right and were not. `willReadFrequently` failed in the simulation and was a large gain on the real phone, and only the note about it brought it back.
10. **Know which visit and which page was measured.** First or return visit, 3D hall or plain page: each gives a different number.

## Still open

- A weaker phone than the A12s, such as the Samsung A10s: not tested.
- Opening over a real mobile connection: not measured on the phone.
- On the laptop, the first frame (about 0.55 s) and the wait for shaders (0.4 s).
- Building the hall takes about 0.8 s on the A12s. Parts of the garden, exhibits and patterns could also be made ahead of time.
