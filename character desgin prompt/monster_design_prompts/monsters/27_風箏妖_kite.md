# 27. 風箏妖 `kite`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Kite Spirit, a floating pink kite: a diamond-shaped pink paper kite body with painted eyes, a thin wooden cross-frame visible through the paper, and a long ribbon tail with a few bows trailing behind.
Palette: pink rose paper, pale cream frame, light ribbon, dark magenta outline.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. It floats with its tail about 3 px above the bottom of each cell, body fills about 80–86% of the cell height, with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): floats in place, tail looping slowly. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): darts and weaves forward, tail streaming.
- Row 3 — Attack (6 frames, columns 1–6): spins and whips its ribbon tail forward.
- Row 4 — Hurt (3 frames, columns 1–3): folds and flutters back, frame 1 flashes white. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): the paper tears and it drifts down in pieces. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow. Flat solid background #2E2E2E.
```
