# 22. 羽毛幽靈 `feather`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Feather Wraith, a tall narrow feather ghost: a single large pale lavender feather standing upright with a face in the quill, two hollow dark eyes, soft downy wisps and a curling tip.
Palette: pale lavender white, cool grey shading, dark violet outline.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. It floats with its base about 3 px above the bottom of each cell, body fills about 84–90% of the cell height (it is tall and narrow), with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): sways gently in the air. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): floats across with its tip trailing behind.
- Row 3 — Attack (6 frames, columns 1–6): spins and slashes with its sharp vane.
- Row 4 — Hurt (3 frames, columns 1–3): bends backwards, frame 1 flashes white. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): dissolves into drifting feathers. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow. Flat solid background #2E2E2E.
```
