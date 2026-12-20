# 5. 鬼火 `wisp`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Wisp, a floating cyan will-o'-wisp: a small pale-blue flame with a white-hot core, two dark hollow eyes, trailing sparks and two curling tongues of flame at its tail. No legs.
Palette: cyan blue, white core, deep teal outline.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. It hovers just above the same baseline about 3 px above the bottom of each cell, body fills about 78–86% of the cell height, with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): bobbing flame flicker. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): zips forward with flame streaming and trailing sparks.
- Row 3 — Attack (6 frames, columns 1–6): flares brighter and bigger, then spits a sharp tongue of blue flame forward.
- Row 4 — Hurt (3 frames, columns 1–3): flame shrinks and sputters, frame 1 flashes white. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): puffs out into a few drifting embers that fade. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow beyond a tiny 1–2 px highlight. Flat solid background #2E2E2E.
```
