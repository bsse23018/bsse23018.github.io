# Portfolio redesign: notes

Two versions are kept, both in this folder:

- **Old:** `d-arcade.html`
- **New:** `e-arcade.html` (uses `e-arcade.js`, `e-mughal.js` and `img/`)

## What you asked for

- [x] Better view outside: garden, water channel, fountains, cypress trees, pavilions, mosque, crescent moon, stars, clouds, birds
- [x] First-position photo comes first, right after your name
- [x] Flowers and a gold and marble frame around it
- [x] You highlighted in the photo (second from left, light shirt)
- [x] Your enhanced AUREX photo and your new Mughal portrait are in their frames
- [x] More Mughal detail: star lattice, glazed tile panels, inlaid marble, mirror ceiling, cornices
- [x] An ayah for each stop, with English
- [x] Roundel lettering redone so nothing overlaps
- [x] No flowers on the walls: geometric patterns only
- [x] Smoother scrolling
- [x] Prompt for your pictures (below)
- [ ] Build the chosen version into the real site
- [ ] Test on a real phone, and add a simple version for devices without 3D

## Ayat on the walls

Each stop has its own ayah on a marble lintel, with the meaning in English under it.

| Stop | Ayah | English | Reference |
| --- | --- | --- | --- |
| Your name | بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ | In the name of Allah, the Most Gracious, the Most Merciful | 1:1 |
| Nure Asmir | وَلِبَاسُ ٱلتَّقْوَىٰ ذَٰلِكَ خَيْرٌ | The clothing of righteousness – that is best | 7:26, part |
| AUREX win | وَمَا تَوْفِيقِىٓ إِلَّا بِٱللَّهِ | And my success can only come from Allah | 11:88, part |
| EduStream | ٱلَّذِى عَلَّمَ بِٱلْقَلَمِ | He who taught by the pen | 96:4 |
| Tayyab Chat | وَقُولُوا۟ لِلنَّاسِ حُسْنًا | Speak good words to all people | 2:83, part |
| Experience | وَأَن لَّيْسَ لِلْإِنسَـٰنِ إِلَّا مَا سَعَىٰ | That man can have nothing but what he strives for | 53:39 |
| Contact | وَقُل رَّبِّ زِدْنِى عِلْمًا | And say, "My Lord, increase me in knowledge." | 20:114, part |

- **Arabic:** each phrase was compared by script with two sources, the alquran.cloud API and Quran.com. It matches both, apart from the stretching line and small recitation signs that printed editions write differently.
- **English:** published translations only, compared across 11 translators (alquran.cloud and Quran.com). 1:1 is one full ayah; the parts are marked above.
  - 1:1 wording chosen by Tayyab, after Yusuf Ali
  - 11:88 Yusuf Ali, without his bracketed "(in my task)"
  - 7:26 Saheeh International, without its opening "But"
  - 96:4 Talal Itani
  - 2:83 M.A.S. Abdel Haleem
  - 53:39 Yusuf Ali
  - 20:114 Saheeh International
- **Lettering:** Scheherazade New, a typeface made for Quranic text. Lines are spaced by measured ink so nothing overlaps.
- **Sharpness:** the ayat are drawn as live text at the full resolution of the screen, separate from the 3D scene. The scene may lower its own resolution for speed; the ayat never do. A lintel too far away to read stays plain marble.
- **Respect:** the ayat are not in the floor reflection, so they never appear underfoot.
- **Ready-made calligraphy:** not used. freeislamiccalligraphy.com does not allow its pieces on websites, khattaatt.com sells licences, and Wikimedia Commons could not be reached from this network.
- [ ] Please have a hafiz or scholar look at the walls before the site goes live.

## Speed

About 52 to 55 frames a second through a full scroll on this laptop (Intel UHD 620, 1280 x 760). The first build of the new version ran at 19. The page lowers its own resolution on slower machines.

## Walking, petals and the three reviews (23 December 2026)
- **Next and Back** walk to the next stop in one continuous glide of about 5 seconds. Right and Left arrow keys do the same. Scrolling still works and takes over at any moment.
- **Motion:** always on, with no switch, by Tayyab's choice. It ignores a computer's "animations off" setting.
- **Petals:** they lie on the floor. Scrolling or walking raises a gust that crosses the hall from left to right. It carries some petals out through the arches and drops new ones behind it. On a long walk it returns about every 5 seconds; when you stop, everything settles. Petals are held below the ayat.
- **Screen sizes:** each description is measured against its ayah and shrinks if needed, so the two never overlap.
- **Bismillah:** moved one arch nearer.
- **Phones:** iPhone and Android rebuilt, with brass and marble stands.
- **Tayyab Chat sizes:** the desktop screen is about five times as wide as a phone.
- **EduStream:** plays by itself, with no button. 60 videos arrive together, wait in the queue and three workers clear them. The number on the plinth counts the blocks in the display; it is not real traffic.
- **Menu:** an ayah fades out before it can pass behind a menu word.
- **Speed on this laptop, with motion on:** 53 frames a second scrolling, 58 using Next.

Fixed from the reviews:
- [x] Empty panels ahead looked like missing content: now shaded stone until you come near
- [x] Text over the bright window and the exhibits: stronger dark backing
- [x] No starting cue: "Walk in" button
- [x] Bismillah passed under the menu: the view now looks up as you walk
- [x] Android phone cut off on phone screens; "Work" missing from the phone menu
- [x] Demo buttons looked real: now "Simulate ...", and "Open the app" is the main button
- [x] EduStream exhibit unlabelled: "Queue" and "Workers", with play icons on the videos
- [x] The name's reflection was too strong

Waiting for Tayyab:
- [ ] Proof for "85%" (before and after times), "under 100 ms" (how measured) and "heavy traffic"
- [ ] AUREX: which part was his, and which was the team's
- [ ] EduStream: a code, demo or diagram link
- [ ] Degree, graduation date and main languages

Design ideas not done yet:
- [ ] A richer EduStream exhibit: brass-edged glass and detailed servers
- [ ] Dimmer walls and a warm spotlight on each exhibit
- [ ] The opening name in marble or brass

## In the real site (23 December 2026)
- The approved design now lives in `index.html` and `src/`, whose folders are explained in `HANDOVER.md`. The words are in `index.html`.
- The previous site is kept whole in `old-site/`. The preview files here are unchanged.
- An ayah's wording is in two places that must match: `index.html` and the stop's file in `src/stops/`.
- Devices without 3D get the same words, ayat and pictures as a plain page.
- `public/CNAME` keeps tayyabnasir.me connected when the site is deployed with `npm run deploy`. Run `npm run build` first.
- `public/share.jpg` is the picture shown when the link is shared.
- React, Tailwind and the other old packages are still in `package.json`, because `old-site/` uses them. The new site needs only `three` and `vite`.

### Speed, search and publishing
- Fonts are served from the site itself, unmodified. Do not cut letters or marks out of the Quran font.
- The hall opens with a small photograph and loads the full ones afterwards. Originals are in `design-previews/img/`.
- `src/img/door-wide.webp` and `door-tall.webp` show while the hall loads. The ayah panel in them is left blank on purpose, so no ayah is ever shown blurry. Retake them if the entrance changes.
- Very slow or data-saving connections start on the plain page, with a button into the hall. `?hall` in the address always opens the hall.
- Repeated things (lamps, arches, petals, flowers, wall patterns) are made once and reused. Parts of an exhibit that share a material are joined into one shape.
- When nothing moves except lamps, dust and sky, the hall draws every second frame to save battery.
- When the content changes, also update `public/llms.txt`, the dates in `public/sitemap.xml` and the `application/ld+json` block in `index.html`.
- The site that was live before this one is commit `adefd2390a451686d7537e420bf12579e44e37cc` on the `gh-pages` branch.
- While the visitor stands still, the floor's reflection is kept and refreshed only now and then. It is live while walking. A phone holds it completely while standing still.
- The hall opens once everything visible from the entrance is ready. EduStream, Tayyab Chat, the portrait and the layout of the later ayat are prepared just after (step 7 in `src/hall.js`).
- All light is baked. `src/graphics/baked-light.js` holds the shaders every surface uses; nothing is lit live. `bake.py` then `pack.py` in `design-previews/baked-light/` work the light out again (needed if the arches, lamps or sun change), about a minute.
- Fixed shapes and the measured layout of the ayat are made ahead of time: `npm run cook` writes `src/img/shapes.bin`. Run it after changing a shape, an ayah or its size. Faces that cannot be seen from the walk or in the floor are left out.
- Fewer triangles, same look: arch curves use 8 better placed points per cusp, roses beyond 24 m use a lighter flower, hidden undersides and backs are gone, and repeated parts already walked past are not drawn (`repeat` and `drawOnlyAhead` in `src/graphics/shapes.js`). At the entrance a phone draws about 89,000 triangles instead of 168,000, and at the last stop 23,000 instead of 108,000.
- On phones the floor mirrors flat pictures of the arches, walls, lamps and exhibits, each standing in its true place, so the reflection still moves with the visitor. Petals, the name, the video queue and the chat screens are mirrored live. `npm run cook` takes the pictures and `design-previews/baked-light/mirror.py` packs them into `src/img/mirror.webp`: run both after changing how the hall or an exhibit looks.
- Three shared shaders serve every surface (`share` and `bake` in `src/graphics/baked-light.js`); differences are settings, not new shaders. Each extra shader costs a phone 0.1 to 0.25 s on a first visit. `early` asks for them before the hall is built.
- Every optimisation, with its before and after numbers, is recorded in `design-previews/LEARNING.md`. Add to it with each new one.
- Opening sooner: `index.html` starts the downloads first, then tests the graphics card on the same canvas the hall draws on. Pictures unpack away from the main thread (`unpack` in `src/graphics/baked-light.js`), shaders of the building start while the rest is still being made (`begin` in `src/graphics/shaders.js`), and the texts of the other stops are fitted after the hall is open.
- On phones the floor's mirror holds the finished picture, so each surface needs one shader instead of two.
- Tried and left out: fewer petals on phones (not measurably smoother), WebAssembly (the petals' movement is about 1% of the work).
- `npm run deploy` now builds first. It publishes to the `bsse23018` GitHub account, so that account must be the active one (`gh auth status` shows it).
- The site was opened to search on 28 December 2026: the `noindex` line is gone, and `robots.txt`, `sitemap.xml` and `llms.txt` are in `public/`.
- Sharpness: standing still uses the screen's full resolution (up to 2x). Walking uses the sharpest level the device can keep smooth, can climb back up, and is remembered for the next visit.
- `vite.config.js` also writes `sw.js`, which keeps the site's files on the visitor's device. The page itself is always fetched fresh, so a new deploy shows at once.
- Computers without a graphics card start on the plain page, with a button into the hall.

## Phones
Touch screens under 900 px draw the hall straight to the screen (`phone` in `src/graphics/device.js`): full screen pixels when standing still, never below 1.1 while walking, painted lamp glow instead of the bloom effect. All light is baked, so there are no moving lights any more. Add `?lite` to the address to see that version on a computer. Reason: on a Samsung A12s the first version dropped to 0.75 and looked blurred.
