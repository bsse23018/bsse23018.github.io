# What is in a stop file

`index.js` holds the order of the stops. `template.js` is a starting point for a new one and is not part of the site.

| Field | Meaning |
|---|---|
| `name` | The name on the "Next" button |
| `ayah` | The exact wording and its English translation. `index.html` must hold the same words; in development the console says so if they differ. Optional: `readableFrom` and `fadesAt`, in metres |
| `camera` | Where the visitor stands. `side`: metres to the right of the middle. `lookAt`: the point they look at, to the right and up. `wide` for computers, `upright` for phones |
| `stand` | The marble stand. `x`, `width`, `depth`, `turn` (radians). `wide` and `upright`: its place and size on each kind of screen. `pictureDepth`: where its flat picture stands in the phone's reflection |
| `ready` | `'before opening'` if it can be seen from the entrance, otherwise `'after opening'` |
| `photos` | Pictures used in the exhibit. `preview` is a small copy shown until the full one has arrived |
| `build` | Builds the exhibit on its stand. It may return `animate(moment)`, called in every frame, and `isBusy(moment)`, which keeps the hall drawing at full speed |

`moment` holds `time` and `seconds` (since the last frame), `metres` (from the visitor to the stand) and `isHere` (the visitor is at this stop).
