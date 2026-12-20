# 8. 大史萊姆 `slime`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Big Slime, a large teal giant slime: a wide dome of glossy sea-teal jelly, thick and heavy, with bubbles inside, a small half-swallowed boot silhouette visible inside the jelly, two heavy-lidded eyes and a wide drooling mouth.
Palette: sea teal, lighter aqua highlights, deep blue-green outline.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. Its base sits on the same ground line about 3 px above the bottom of each cell, body fills about 85–90% of the cell height (it is a big monster), with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): slow heavy breathing wobble. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): lurches forward and slides, body sloshing side to side.
- Row 3 — Attack (6 frames, columns 1–6): rears up tall and slams its whole body down forward, splashing.
- Row 4 — Hurt (3 frames, columns 1–3): ripples across its surface, frame 1 flashes white, sags slightly. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): splashes into a wide teal puddle with a last bubble. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow. Flat solid background #2E2E2E.
```
