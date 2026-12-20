# 1. 布丁 `blob`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Blob, a small wobbly purple jelly pudding: a semi-translucent grape-purple gelatin blob with rounded corners, a few tiny air bubbles inside, a pale glossy highlight on top, two round dark eyes and a tiny mouth at the front. No limbs.
Palette: grape purple, pale lavender highlight, dark plum outline.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. Its base sits on the same ground line about 3 px above the bottom of each cell, body fills about 82–88% of the cell height, with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): gentle jiggle, body squashes and stretches 1–2 px as it breathes. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): hopping bounce cycle — squash, spring up, land, squash.
- Row 3 — Attack (6 frames, columns 1–6): winds up flat, springs forward and splashes at the target, then recovers.
- Row 4 — Hurt (3 frames, columns 1–3): squashes backwards, frame 1 flashes white, then recovers. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): wobbles, melts down into a flat purple puddle with a last bubble. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow. Flat solid background #2E2E2E.
```
