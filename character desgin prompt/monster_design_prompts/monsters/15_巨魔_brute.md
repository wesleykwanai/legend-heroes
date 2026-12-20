# 15. 巨魔 `brute`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Brute, a huge purple ogre: massive violet body, thick arms and short strong legs, big lower tusks, small angry eyes, a bone-horn shoulder guard, and a crude wooden club in one hand.
Palette: violet purple, lighter lavender highlights, bone ivory, dark plum outline.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. Its feet sit on the same ground line about 3 px above the bottom of each cell, body fills about 88–94% of the cell height (it is a big monster), with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): heavy breathing, club tapping the ground. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): lumbering stomping steps, shoulders swaying.
- Row 3 — Attack (6 frames, columns 1–6): raises the club high and slams it down in front.
- Row 4 — Hurt (3 frames, columns 1–3): staggers back, frame 1 flashes white. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): drops the club and falls face-down. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow. Flat solid background #2E2E2E.
```
