# 11. 澤鬼 `bog`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Bog Spectre, a hulking swamp bog figure: a body of dripping green-brown mud and hanging moss, two murky glowing green eyes, reeds and swamp weed growing from its shoulders, water dripping from its skin.
Palette: mossy green, swamp mud brown, murky glowing green eyes, dark olive outline.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. Its base sits on the same ground line about 3 px above the bottom of each cell, body fills about 84–90% of the cell height, with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): slow ooze, dripping mud and swaying moss. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): heavy wading dragging steps, mud trailing.
- Row 3 — Attack (6 frames, columns 1–6): a long muddy arm swings forward in a heavy swipe.
- Row 4 — Hurt (3 frames, columns 1–3): mud splatters off, frame 1 flashes white, it slumps back. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): melts down into a mossy sludge pile. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow. Flat solid background #2E2E2E.
```
