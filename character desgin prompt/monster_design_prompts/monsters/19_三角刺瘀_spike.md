# 19. 三角刺瘀 `spike`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Spike Beast, a blue spiked creature: a round slate-blue body covered with large triangular spikes, small dark eyes, a clenched angry mouth; the spikes on its back are larger than the front ones.
Palette: slate blue, pale steel-blue spike tips, dark navy outline.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. Its base sits on the same ground line about 3 px above the bottom of each cell, body fills about 80–86% of the cell height, with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): spikes bristle slightly, body rocks. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): rolls and bounces forward, spikes rattling.
- Row 3 — Attack (6 frames, columns 1–6): tucks in then charges forward, spikes leading.
- Row 4 — Hurt (3 frames, columns 1–3): spikes retract, frame 1 flashes white. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): deflates, spikes droop, body collapses flat. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow. Flat solid background #2E2E2E.
```
