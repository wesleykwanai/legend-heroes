# 12. 殭屍 `zombie`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Zombie, a shambling green zombie: pale green rotting skin, a small exposed rib patch drawn in cartoon style (no gore), tattered brown shirt and torn trousers, one arm reaching forward, mismatched glowing yellow eyes.
Palette: sickly green skin, brown tattered clothes, glowing yellow eyes, dark moss outline.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. Its feet sit on the same ground line about 3 px above the bottom of each cell, body fills about 84–90% of the cell height, with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): sways side to side with one arm reaching. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): slow shamble, one leg dragging.
- Row 3 — Attack (6 frames, columns 1–6): lurches forward and grabs with both hands.
- Row 4 — Hurt (3 frames, columns 1–3): knocked back, frame 1 flashes white. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): crumples face-down to the ground. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow. Flat solid background #2E2E2E.
```
