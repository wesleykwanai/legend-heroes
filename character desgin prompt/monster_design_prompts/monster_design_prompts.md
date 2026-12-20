# 傳奇群俠傳 Legend Heroes — 27 隻普通怪重製 Prompt（6 欄 × 5 列，每格 64×64）

> 一次 Gemini 呼叫做一隻怪，共 27 段。每段都已包含完整規格，逐段 copy 就得。
> 呢批要取代 `assets/monsters/`（Monster Anim Pack, CC0），全部由你自己設計、自己出圖。

## 一、規格（所有怪共用）

| 列 | 動作（引擎名） | 幀數 | 用到嘅格 | 留空格 |
|---|---|---|---|---|
| 1 | Idle `idle` | **4** | 第 1–4 欄 | 第 5–6 欄純背景 |
| 2 | Move `walk` | **6** | 第 1–6 欄 | — |
| 3 | Attack `attack` | **6** | 第 1–6 欄 | — |
| 4 | Hurt `hurt` | **3** | 第 1–3 欄 | 第 4–6 欄純背景 |
| 5 | Death `death` | **5** | 第 1–5 欄 | 第 6 欄純背景 |
| | **合共** | **24 幀** | | |

- **每格 64×64 px，總圖 384×320 px**；6 欄 × 5 列，每行由左邊開始填，右邊用唔到嘅格留空（純背景，唔好畫任何嘢）。
- **正面／俯視 3/4 視角，面向鏡頭（向下）** —— 同現有 monster pack 嘅 `down` 一行一樣；四方向唔需要。
- 同一條腳底基線（離格底 ~3–4 px），本體佔格高 **80–88%**，四邊留 2–4 px 空位（唔好碰到格邊）。
- 冇格線、冇邊框、冇文字／數字／label／watermark。
- 背景 flat `#2E2E2E`（想易退地就把全部 prompt 的 `#2E2E2E` 改做 `#00FF00`）。
- Gemini 設定：**Aspect ratio 5:4**，解像度揀最高（2K–4K）。
- 有自己概念圖要跟：在該段 prompt 最前面加 `Using the attached image of my original monster as strict visual reference, `。
- 想同一隻出多個色版：照抄同一段，只改 `Palette:` 那一句。

### 輸出檔案（出完圖之後）

存去 `C:\Users\kth\Documents\character packs\Legend-heroes\Monster\`，檔名 **`monster_<id>.png`**（id 見下表，例：`monster_blob.png`）。

| # | id | 名 | 色 | 大小（r） |
|---|---|---|---|---|
| 1 | `blob` | 布丁 | 紫 0xb46fd8 | 16 |
| 2 | `bat` | 蝙蝠 | 金棕 0xd8a24a | 13 |
| 3 | `sprout` | 芽怪 | 橙 0xd8703c | 19 |
| 4 | `beetle` | 甲蟲 | 褐 0xc07a3a | 20 |
| 5 | `wisp` | 鬼火 | 青 0x7fd0e8 | 14 |
| 6 | `crab` | 螃蟹 | 珊瑚紅 0xe07a6a | 21 |
| 7 | `ghost` | 幽靈 | 淡藍白 0xcfd8ee | 17 |
| 8 | `slime` | 大史萊姆 | 藍綠 0x5ab8c8 | 25 |
| 9 | `toy` | 玩具獸 | 橙 0xf0a860 | 14 |
| 10 | `dusk` | 黃昏弓手 | 沙金 0xd8c07a | 18 |
| 11 | `bog` | 澤鬼 | 苔綠 0x7a9a6a | 21 |
| 12 | `zombie` | 殭屍 | 灰綠 0x8aa86a | 20 |
| 13 | `dragonling` | 幼龍 | 磚紅 0xd0563a | 22 |
| 14 | `pirate` | 海盜 | 暗金 0xc9a45c | 17 |
| 15 | `brute` | 巨魔 | 紫 0x9a6ac8 | 27 |
| 16 | `paper` | 紙妖 | 米白 0xe8e0c8 | 15 |
| 17 | `ink` | 墨魘 | 深紫黑 0x3a3550 | 20 |
| 18 | `worm` | 書蟲 | 米黃 0xc8b48c | 16 |
| 19 | `spike` | 三角刺瘀 | 藍 0x6a8ac8 | 19 |
| 20 | `spider` | 圓規蜘蛛 | 灰銀 0x9a9aa8 | 15 |
| 21 | `tesla` | 電弧球 | 電藍 0x4a8ae8 | 17 |
| 22 | `feather` | 羽毛幽靈 | 淡紫白 0xd8d0e8 | 15 |
| 23 | `bottle` | 墨水瓶怪 | 墨藍 0x4a5a8a | 18 |
| 24 | `fungus` | 爆炸菌 | 橙紅 0xd86a4a | 17 |
| 25 | `pot` | 陶罐怪 | 土褐 0x9a7a5a | 20 |
| 26 | `terracotta` | 兵馬俑 | 灰褐 0x8a7a6a | 21 |
| 27 | `kite` | 風箏妖 | 粉紅 0xc85a8a | 16 |

---

## 1. 布丁 `blob`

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

---

## 2. 蝙蝠 `bat`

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

---

## 3. 芽怪 `sprout`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Sprout, an orange root creature: a plump carrot-orange tuber body like a walking seedling, two fresh green leaves sprouting from the top of its head, two small bright eyes, and two stubby root feet.
Palette: carrot orange, fresh leaf green, darker rust outline.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. Its feet stand on the same ground line about 3 px above the bottom of each cell, body fills about 82–88% of the cell height, with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): leaves sway gently, body breathes. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): waddling steps on its two root feet, leaves bouncing.
- Row 3 — Attack (6 frames, columns 1–6): bends its head down and head-butts forward, then springs back upright.
- Row 4 — Hurt (3 frames, columns 1–3): leaves flatten, frame 1 flashes white, staggers backwards. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): collapses onto the ground, leaves wilt and turn brown. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow. Flat solid background #2E2E2E.
```

---

## 4. 甲蟲 `beetle`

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

---

## 5. 鬼火 `wisp`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Wisp, a floating cyan will-o'-wisp: a small pale-blue flame with a white-hot core, two dark hollow eyes, trailing sparks and two curling tongues of flame at its tail. No legs.
Palette: cyan blue, white core, deep teal outline.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. It hovers just above the same baseline about 3 px above the bottom of each cell, body fills about 78–86% of the cell height, with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): bobbing flame flicker. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): zips forward with flame streaming and trailing sparks.
- Row 3 — Attack (6 frames, columns 1–6): flares brighter and bigger, then spits a sharp tongue of blue flame forward.
- Row 4 — Hurt (3 frames, columns 1–3): flame shrinks and sputters, frame 1 flashes white. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): puffs out into a few drifting embers that fade. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow beyond a tiny 1–2 px highlight. Flat solid background #2E2E2E.
```

---

## 6. 螃蟹 `crab`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Crab, a coral-red crab: a wide flat shell, two oversized pincers, four short legs on each side, two stalk eyes, pale cream underbelly.
Palette: coral red, cream belly, dark maroon outline.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. Its legs rest on the same ground line about 3 px above the bottom of each cell, body fills about 80–86% of the cell height, with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): pincers clack open and shut, eyes twitch. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): sideways scuttling legs cycle, body bobs.
- Row 3 — Attack (6 frames, columns 1–6): raises both pincers and snaps them forward in a pinch.
- Row 4 — Hurt (3 frames, columns 1–3): tucks its claws in, frame 1 flashes white. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): flips over onto its back with legs curling, lies still. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow. Flat solid background #2E2E2E.
```

---

## 7. 幽靈 `ghost`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Ghost, a pale blue-white sheet ghost: a floating rounded ghost with a wispy ragged tail, hollow dark eyes and mouth, faint bluish rim shading.
Palette: pale blue-white, cool grey shading, dark navy outline.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. It floats with its tail about 3 px above the bottom of each cell, body fills about 80–88% of the cell height, with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): floats in place, tail sways. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): glides forward leaning ahead, tail streaming behind.
- Row 3 — Attack (6 frames, columns 1–6): mouth opens wide, arms spread, and it lunges forward.
- Row 4 — Hurt (3 frames, columns 1–3): flickers and recoils, frame 1 flashes white. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): thins out into a wisp of smoke that dissipates. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow. Flat solid background #2E2E2E.
```

---

## 8. 大史萊姆 `slime`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Big Slime, a large teal giant slime: a wide dome of glossy sea-teal jelly, thick and heavy, with bubbles inside, a small half-swallowed boot silhouette visible inside the jelly, two heavy-lidded eyes and a wide drooling mouth.
Palette: sea teal, lighter aqua highlights, deep blue-green outline.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. Its base sits on the same ground line about 3 px above the bottom of each cell, body fills about 85–90% of the cell height (it is a big monster), with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): slow heavy breathing wobble. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): lurches forward and slides, body sloshing side to side.
- Row 3 — Attack (6 frames, columns 1–6): rears up tall and slams its whole body down forward, splashing.
- Row 4 — Hurt (3 frames, columns 1–3): ripples across its surface, frame 1 flashes white, sags slightly. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): splashes into a wide teal puddle with a last bubble. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow. Flat solid background #2E2E2E.
```

---

## 9. 玩具獸 `toy`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Toy Beast, a wind-up wooden toy beast: an orange painted wooden lion-dog body, a brass wind-up key sticking out of its back, visible wooden joints, painted black eyes and white painted fangs, small chips in the paint.
Palette: toy orange, brass gold key, dark wood brown, cream paint details.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. Its feet sit on the same ground line about 3 px above the bottom of each cell, body fills about 80–86% of the cell height, with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): the wind-up key clicks slightly, body trembles. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): stiff hopping march, key spinning on its back.
- Row 3 — Attack (6 frames, columns 1–6): springs forward with jaw open and front paws out, biting.
- Row 4 — Hurt (3 frames, columns 1–3): tilts back, paint chips fly, frame 1 flashes white. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): falls over, key spins to a stop, a few wooden parts scatter. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow. Flat solid background #2E2E2E.
```

---

## 10. 黃昏弓手 `dusk`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Dusk Archer, a small dusty-gold hooded archer: ochre dusty-yellow cloak and hood, shadowed face with two pale glowing eyes, a short curved bow in one hand, a quiver of arrows on its back, light leather armour.
Palette: dusty gold, ochre shading, dark brown leather, pale glowing eyes.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. Its feet sit on the same ground line about 3 px above the bottom of each cell, body fills about 84–90% of the cell height, with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): bow held low, hood flutters. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): light running steps, cloak flowing behind.
- Row 3 — Attack (6 frames, columns 1–6): draws the bow fully, then releases — the string snaps forward with an arrow flying off.
- Row 4 — Hurt (3 frames, columns 1–3): bows backwards, frame 1 flashes white. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): drops its bow and collapses to the ground. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow. Flat solid background #2E2E2E.
```

---

## 11. 澤鬼 `bog`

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

---

## 12. 殭屍 `zombie`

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

---

## 13. 幼龍 `dragonling`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Dragonling, a small red drake hatchling: brick-red scales, a cream belly, short dark horns, small flapping wings, sharp little fangs, and an orange fiery glow in its throat.
Palette: brick red, cream belly, dark maroon horns, orange flame glow.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. Its feet and tail rest on the same ground line about 3 px above the bottom of each cell, body fills about 82–88% of the cell height, with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): wings half-folded, a small puff of smoke from the nostrils. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): quick hop-run with short wings flapping.
- Row 3 — Attack (6 frames, columns 1–6): rears its head back and breathes a burst of orange flame forward (flame puff on frames 3–5).
- Row 4 — Hurt (3 frames, columns 1–3): recoils with wings flared, frame 1 flashes white. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): collapses and fades into a tiny ember wisp. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow beyond a tiny 1–2 px highlight. Flat solid background #2E2E2E.
```

---

## 14. 海盜 `pirate`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Pirate, a small pirate creature: a dark-coated imp sailor with a red bandana, a single golden tooth, an eye patch, a tattered gold-trimmed coat, and a curved cutlass in its hand.
Palette: dark navy coat, gold trim, red bandana, bone-white face, steel cutlass.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. Its feet sit on the same ground line about 3 px above the bottom of each cell, body fills about 82–88% of the cell height, with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): cutlass resting, body bobbing. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): quick rolling run with the coat flapping.
- Row 3 — Attack (6 frames, columns 1–6): wide cutlass slash across the front.
- Row 4 — Hurt (3 frames, columns 1–3): head snaps back, frame 1 flashes white. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): falls backwards and the cutlass drops from its hand. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow. Flat solid background #2E2E2E.
```

---

## 15. 巨魔 `brute`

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

---

## 16. 紙妖 `paper`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Paper Spirit, a floating animated sheet of paper: an off-white parchment sheet with torn edges, inked dark eyes and a scribbled mouth, one corner folded like an arm, and faint ink markings on the paper.
Palette: parchment cream, faded ink black, light warm grey shading.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. It floats with its lower edge about 3 px above the bottom of each cell, body fills about 78–86% of the cell height, with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): flutters softly in the air. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): glides and spins lightly, corners flapping.
- Row 3 — Attack (6 frames, columns 1–6): folds itself into a sharp paper dart and thrusts forward.
- Row 4 — Hurt (3 frames, columns 1–3): crinkles and folds inward, frame 1 flashes white. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): shreds into scattered paper scraps drifting down. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow. Flat solid background #2E2E2E.
```

---

## 17. 墨魘 `ink`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Ink Fiend, a dark ink monster: a squat round blob of glossy near-black purple ink with a drooping cap-like top, thick drips trailing down like short tentacles, and two dim white eyes.
Palette: near-black violet ink, deep purple highlights, dull white eyes.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. Its base sits on the same ground line about 3 px above the bottom of each cell, body fills about 82–88% of the cell height, with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): slow ink breathing with drips forming. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): creeps forward, leaving ink droplets behind.
- Row 3 — Attack (6 frames, columns 1–6): lashes out with a whipping ink tentacle.
- Row 4 — Hurt (3 frames, columns 1–3): ink splashes off, frame 1 flashes white. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): splatters down into a dark ink pool. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow. Flat solid background #2E2E2E.
```

---

## 18. 書蟲 `worm`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Bookworm, a three-segment beige bookworm: a chubby caterpillar body of three round segments, one big circular toothy mouth at the front, tiny stubby legs, ink stains, and a torn book page stuck to its back.
Palette: beige cream, warm tan shading, ink black, paper white.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. Its belly sits on the same ground line about 3 px above the bottom of each cell, body fills about 78–84% of the cell height, with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): the three segments ripple in sequence. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): inchworm crawl, segments rising and stretching.
- Row 3 — Attack (6 frames, columns 1–6): rears up and bites with its round toothed mouth.
- Row 4 — Hurt (3 frames, columns 1–3): flinches backwards, frame 1 flashes white. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): goes limp and collapses in a curve. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow. Flat solid background #2E2E2E.
```

---

## 19. 三角刺瘀 `spike`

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

---

## 20. 圓規蜘蛛 `spider`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Compass Spider, a swift silver-grey spider: its round body looks like a brass drawing compass, with long slender needle-tipped legs like compass legs, and two bright cyan eyes.
Palette: silver grey, brass accents, cyan eyes, dark charcoal outline.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. Its leg tips rest on the same ground line about 3 px above the bottom of each cell, body fills about 78–88% of the cell height, with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): leg tips tap lightly. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): fast skittering leg cycle.
- Row 3 — Attack (6 frames, columns 1–6): rears up and stabs down forward with its two front needle legs.
- Row 4 — Hurt (3 frames, columns 1–3): legs tuck in, frame 1 flashes white. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): legs fold and the body drops flat. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow. Flat solid background #2E2E2E.
```

---

## 21. 電弧球 `tesla`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Tesla Orb, a floating electric sphere: a dark blue metal orb wrapped in copper coil rings, crackling blue-white lightning arcs around its body, a glowing white core, no legs.
Palette: deep electric blue, copper coil, white-blue lightning, dark steel outline.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. It hovers just above the same baseline about 3 px above the bottom of each cell, body fills about 78–86% of the cell height, with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): small arcs crackle faintly around the coil. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): hovers forward while rotating, arcs trailing.
- Row 3 — Attack (6 frames, columns 1–6): arcs flare bright and it discharges a bolt of lightning forward.
- Row 4 — Hurt (3 frames, columns 1–3): sparks fly, coils shake, frame 1 flashes white. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): short-circuits, drops and bursts in a puff of smoke and sparks. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow beyond tiny 1–2 px highlights. Flat solid background #2E2E2E.
```

---

## 22. 羽毛幽靈 `feather`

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

---

## 23. 墨水瓶怪 `bottle`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Ink Bottle Creature, a living square ink bottle: a heavy cobalt-blue glass bottle body with squared edges and a cork stopper on top, dark ink sloshing inside, two eyes on the glass, and little stubby legs.
Palette: cobalt blue glass, pale glass highlights, dark ink, cork brown.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. Its feet sit on the same ground line about 3 px above the bottom of each cell, body fills about 82–88% of the cell height, with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): ink sloshes gently inside. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): waddles forward, ink sloshing.
- Row 3 — Attack (6 frames, columns 1–6): the cork pops off and it spits a jet of ink forward.
- Row 4 — Hurt (3 frames, columns 1–3): tilts and sloshes, frame 1 flashes white. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): cracks and shatters, ink spills out. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow. Flat solid background #2E2E2E.
```

---

## 24. 爆炸菌 `fungus`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Explosive Fungus, a wide-capped mushroom monster: an orange-red cap with glowing yellow-orange spots, a short thick pale stem, two eyes under the cap, and small stubby feet.
Palette: orange-red cap, glowing yellow spots, pale cream stem, dark brown outline.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. Its feet sit on the same ground line about 3 px above the bottom of each cell, body fills about 80–86% of the cell height, with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): the glowing spots pulse slowly. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): quick waddle, cap bouncing.
- Row 3 — Attack (6 frames, columns 1–6): swells up red and bursts with a fiery puff (frames 3–5 show the burst).
- Row 4 — Hurt (3 frames, columns 1–3): cap squashes down, frame 1 flashes white. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): topples over, cap deflates, dry spores puff out. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow beyond tiny 1–2 px highlights. Flat solid background #2E2E2E.
```

---

## 25. 陶罐怪 `pot`

```
Generate a full-body 2D 16-bit pixel-art monster sprite sheet for a top-down survivor game: 6 columns x 5 rows of equal square cells, 24 frames on one canvas (384x320 px equivalent, image aspect ratio 5:4).

MONSTER (keep 100% identical in every frame):
Clay Pot Creature, an ancient terracotta pot come to life: a round brown clay pot body with cracked glaze, warm light glowing from the cracks, two eyes and a jagged mouth, short clay feet and stubby arms.
Palette: terracotta brown, dusty ochre highlights, warm glowing amber cracks, dark clay outline.

FACING & SCALE: front view facing the camera, top-down three-quarter view as seen from above. Its feet sit on the same ground line about 3 px above the bottom of each cell, body fills about 84–90% of the cell height, with 2–4 px empty background on every side (never touch or cross a cell edge).

GRID SPEC: 6 columns x 5 rows of equal 64x64 px cells. Fill each row from the left; unused cells at the right end stay plain background. No grid lines, no borders, no text, numbers, labels or watermark.
- Row 1 — Idle (4 frames, columns 1–4): the glow in the cracks flickers. Columns 5–6 empty.
- Row 2 — Move (6 frames, columns 1–6): heavy shuffling steps.
- Row 3 — Attack (6 frames, columns 1–6): slams its body forward, cracks flaring bright.
- Row 4 — Hurt (3 frames, columns 1–3): chips of clay flake off, frame 1 flashes white. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): cracks spread and it crumbles into shards as the glow dies. Column 6 empty.

STYLE RULES: authentic 16-bit pixel art — crisp 1-pixel dark outline, flat colours with 2–3 shades, hard-edged shading, visible pixels. No anti-aliasing, no blur, no soft gradients, no glow beyond tiny 1–2 px highlights. Flat solid background #2E2E2E.
```

---

## 26. 兵馬俑 `terracotta`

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

---

## 27. 風箏妖 `kite`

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

---

## 出完圖之後

- 27 張存成 `monster_<id>.png`（6 欄 × 5 列 = 384×320；Gemini 出嘅係 5:4，每格會闊少少，我接入時會切 64×64 同 resize）。
- 我會寫 `tools/monster_sheet.py`（跟 `tools/boss_sheet.py` 一樣做法：切格 → 去背景 → 縮成 64×64 → 排回 384×320 張 sheet）同改 `src/systems/monsterArt.js` 用新 sheet（唔再用 monster pack）。
- 未出齊都可以先出幾隻，我逐隻接入都得。
