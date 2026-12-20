# 26. 兵馬俑 `terracotta`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Terracotta Warrior, a clay soldier statue brought to life: a grey-brown terracotta soldier with lamellar armour, hair in a topknot, a stern face, a long spear in one hand, chipped clay spots and pale dust.
Palette: clay grey-brown, dusty beige, dark stone outline, steel spear tip.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. Its feet sit on the same ground line about 3 px above the bottom of each cell, body fills about 86–92% of the cell height, with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): stands nearly statue-still, only the shoulders breathing. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): stiff marching steps.
- Row 3 — Attack (6 frames, columns 1–6): thrusts the spear forward with both hands.
- Row 4 — Hurt (3 frames, columns 1–3): clay chips fly, it staggers, frame 1 flashes white. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): cracks apart and collapses into a heap of clay chunks. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow. Flat solid background #2E2E2E.
```
