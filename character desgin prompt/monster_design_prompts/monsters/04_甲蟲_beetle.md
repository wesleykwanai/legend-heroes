# 4. 甲蟲 `beetle`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Beetle, a heavy brown stag beetle: chestnut-brown chitin shell with ridged plates, a large forked horn on its head, six short legs, two small amber eyes.
Palette: chestnut brown, dark umber plates, amber eyes.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. Its legs rest on the same ground line about 3 px above the bottom of each cell, body fills about 82–88% of the cell height, with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): antennae twitch, shell plates flex slightly. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): scuttling six-leg walk cycle, body low.
- Row 3 — Attack (6 frames, columns 1–6): lowers its head and charges forward, horn thrusting.
- Row 4 — Hurt (3 frames, columns 1–3): shell tilts back, frame 1 flashes white. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): flips onto its back with legs curling, lies still. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow. Flat solid background #2E2E2E.
```
