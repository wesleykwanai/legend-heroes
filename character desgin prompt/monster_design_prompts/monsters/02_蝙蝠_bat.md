# 2. 蝙蝠 `bat`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Bat, a small golden-brown cave bat: warm amber fur, torn edges on its oversized ears, leathery wings spread to both sides, glowing pale-yellow eyes, two tiny white fangs.
Palette: amber brown, darker umber wings, pale yellow eyes, white fangs.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. It sits on the same ground line about 3 px above the bottom of each cell, fills about 78–86% of the cell height, with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): hovers with wings folded and ears twitching. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): fast wing-flapping cycle, bob up and down.
- Row 3 — Attack (6 frames, columns 1–6): rears its head, opens its mouth showing fangs, and lunges forward with a bite.
- Row 4 — Hurt (3 frames, columns 1–3): wings snap back, frame 1 flashes white, recoils. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): tumbles upside down with wings curled, drops and lies still. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow. Flat solid background #2E2E2E.
```
