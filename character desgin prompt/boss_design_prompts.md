# 傳奇群俠傳 Legend Heroes — 九個 Boss 重製 Prompt（6 欄 × 5 列，每格 72×72）

> 一次 Gemini 呼叫做一個 Boss。九段 prompt 各自包含同一組規格，逐段 copy 就得。
> 呢九隻係**我們自己設計嘅 Boss**（`src/systems/bossArt.js` 程序繪製），唔係怪物包素材，所以全部重畫。

## 一、規格

| 列 | 動作（引擎名） | 幀數 | 用到嘅格 | 留空格 |
|---|---|---|---|---|
| 1 | Idle `idle` | **4** | 第 1–4 欄 | 第 5–6 欄純背景 |
| 2 | Walk `walk` | **6** | 第 1–6 欄 | — |
| 3 | Attack `attack` | **6** | 第 1–6 欄 | — |
| 4 | Hurt `hurt` | **3** | 第 1–3 欄 | 第 4–6 欄純背景 |
| 5 | Death `death` | **5** | 第 1–5 欄 | 第 6 欄純背景 |
| | **合共** | **24 幀** | | |

- **每格 72×72 px，總圖 432×360 px**（`src/systems/bossArt.js` 的 `S = 72`；遊戲內 `setScale(1.7)` → 約 122 px，比主角 48×56 大一倍）。
- 面向**右**（three-quarter side view）、同一條腳底基線（離格底 ~3px）、佔格高 **88–94%**（Boss 要「頂到格」）、四邊留 2–3px（唔好碰到格邊）。
- 冇格線、冇邊框、冇文字／數字／label／watermark。
- 背景 flat `#2E2E2E`（想易退地就全部改 `#00FF00`）。
- Gemini 設定：**Aspect ratio 5:4**、最高解像度。
- 有概念圖就跟就喺 prompt 最前加：`Using the attached image of my original boss as strict visual reference, `。

> ⚠️ 現時引擎（`src/systems/bossArt.js` → `bossTex()`）只會用**一張靜態貼圖**（第 1 格），其餘 23 格係備用；將來接動畫時唔使再改 prompt。

### 九隻 Boss 一覽（`src/data/enemies.js`）

| # | 名 | id | 血 | 攻擊 | 主色 |
|---|---|---|---|---|---|
| 1 | 綠菌王 | `king` | 1400 | 26 | 苔綠 0x49b06a |
| 2 | 霜后 | `queen` | 3200 | 34 | 冰藍 0x6fc8e8 |
| 3 | 熔核 | `demon` | 6000 | 44 | 熔橙 0xe8683a |
| 4 | 鎧甲幽靈王 | `ghostking` | 2000 | 30 | 紫霧 0x8a7fd0 |
| 5 | 木乃伊王 | `mummy` | 2600 | 28 | 沙黃 0xd8c48a |
| 6 | 眼魔 | `beholder` | 3400 | 36 | 魔紫 0xb04ad0 |
| 7 | 玩具王 | `toyking` | 1800 | 24 | 木橙 0xe89a52 |
| 8 | 石像鬼 | `gargoyle` | 3000 | 32 | 石灰 0x8a8a96 |
| 9 | 混泥之影 | `chaos` | 7000 | 48 | 洋紅 0xff5ac8 |

---

## 1. 綠菌王 Moss King

```
Generate a full-body 2D 16-bit pixel-art BOSS sprite sheet: 6 columns × 5 rows of equal square cells, 24 frames on one canvas (image aspect ratio 5:4, 432×360 px equivalent).

CHARACTER (strict visual reference — keep 100% identical in every frame):
The Moss King, a huge walking mushroom king. A massive domed mushroom cap wider than his body, olive moss-green with darker green bands and scattered pale yellow-green fungus spots. A little golden crown sits on top of the cap. Beneath the cap: a short, thick mushroom stalk body with two blazing red eyes and a dark slit mouth.
Palette: moss green, deep forest green, pale lichen yellow-green, tarnished gold crown, glowing red eyes.
Proportions: squat and wide — the cap is the widest thing in the cell; fills 88–94% of the cell height, exactly the same size and footprint in every frame.

GRID & FRAME SPEC (exact): 6 columns × 5 rows of equal square cells (72×72 px per cell). Fill each row from the left; unused cells at the right end of a row stay plain background. Character always faces right in three-quarter side view, stands on the same foot baseline about 3 px above the bottom of the cell, fills about 88–94% of the cell height, with 2–3 px of empty background on every side (never touch or cross a cell edge). No borders, no grid lines.
- Row 1 — Idle (4 frames, columns 1–4): the cap rises and falls 1–2 pixels as it breathes, spores drift off the cap edge, crown glints. Columns 5–6 empty.
- Row 2 — Walk (6 frames, columns 1–6): heavy waddling hop, the whole cap tilting left and right.
- Row 3 — Attack (6 frames, columns 1–6): rears back, then slams the full weight of the cap down and forward with a burst of pale spores and a small green shock ring on impact (frames 3–4 only).
- Row 4 — Hurt (3 frames, columns 1–3): the cap wobbles violently, spores shake loose, body squashes down, then springs back. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): the cap tilts, the crown slips off, the stalk collapses sideways, the cap rolls off and deflates into a flat heap of moss, lies still. Column 6 empty.

STYLE RULES:
- Authentic 16-bit pixel art: crisp 1-pixel dark outlines, hard-edged shading in 2–3 tones per colour, visible pixel grid. No anti-aliasing, no blur, no soft gradients, no glow bloom beyond tiny pixel highlights.
- Limited palette, about 10–14 colours. Top-left key light, same as the rest of the set.
- Solid flat dark-gray background #2E2E2E everywhere. No ground, no cast shadow, no props, no effects outside the character and the spores/shock ring.
- Identical design in all 24 frames; the golden crown always on the cap except in the death sequence.
- NO text, NO letters, NO numbers, NO labels, NO watermark, NO UI, NO frame borders.
- Square pixels, crisp edges (not upscaled or blurry).
```

---

## 2. 霜后 Frost Queen

```
Generate a full-body 2D 16-bit pixel-art BOSS sprite sheet: 6 columns × 5 rows of equal square cells, 24 frames on one canvas (image aspect ratio 5:4, 432×360 px equivalent).

CHARACTER (strict visual reference — keep 100% identical in every frame):
The Frost Queen, a tall, thin ice-crystal sorceress. A long flowing ice-blue gown widening to the floor, a narrow torso in pale frost white, a small pale head with a tall crown of four sharp ice spires, and glowing cyan eyes. A ragged frost-blue cape / shawl drapes from her shoulders to both sides, and white ice crystals grow on her skirt.
Palette: pale frost white, glacier cyan, ice blue, deep steel blue, glowing cyan eyes.
Proportions: tall and slender, filling the whole cell height; same size and footprint in every frame.

GRID & FRAME SPEC (exact): 6 columns × 5 rows of equal square cells (72×72 px per cell). Fill each row from the left; unused cells at the right end of a row stay plain background. Character always faces right in three-quarter side view, stands on the same foot baseline about 3 px above the bottom of the cell, fills about 90–94% of the cell height, with 2–3 px of empty background on every side (never touch or cross a cell edge). No borders, no grid lines.
- Row 1 — Idle (4 frames, columns 1–4): she floats a pixel up and down, the cape edges flutter, a few snow sparkles drift upward. Columns 5–6 empty.
- Row 2 — Walk (6 frames, columns 1–6): gliding drift forward, gown hem swaying, cape trailing.
- Row 3 — Attack (6 frames, columns 1–6): both arms rise, ice gathers, then she casts a fan of frost-shards forward with a bright cyan flash and a short frost wave at her hands (frames 3–4 only).
- Row 4 — Hurt (3 frames, columns 1–3): she recoils backwards, the ice crown cracks with white chips flying, cape snaps out. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): the ice body cracks, the crown falls, she shatters into ice shards and collapses into a heap of frost, lies still. Column 6 empty.

STYLE RULES:
- Authentic 16-bit pixel art: crisp 1-pixel dark outlines, hard-edged shading in 2–3 tones per colour, visible pixel grid. No anti-aliasing, no blur, no soft gradients, no glow bloom beyond tiny pixel highlights.
- Limited palette, about 10–14 colours. Top-left key light.
- Solid flat dark-gray background #2E2E2E everywhere. No ground, no cast shadow, no props, no effects outside the character and the frost effects.
- Identical design in all 24 frames; ice crown and cape always present except in the death sequence.
- NO text, NO letters, NO numbers, NO labels, NO watermark, NO UI, NO frame borders.
- Square pixels, crisp edges (not upscaled or blurry).
```

---

## 3. 熔核 Molten Core

```
Generate a full-body 2D 16-bit pixel-art BOSS sprite sheet: 6 columns × 5 rows of equal square cells, 24 frames on one canvas (image aspect ratio 5:4, 432×360 px equivalent).

CHARACTER (strict visual reference — keep 100% identical in every frame):
The Molten Core, a walking boulder of dark volcanic rock cracked open by glowing lava. Its round rocky shell is dark basalt with a jagged toothed rock rim on top, several blunt stone spikes on its shoulders and sides, and bright lava fissures running down its face and chest (orange, yellow-orange and white-hot cores). Two burning orange-yellow eyes smoulder in the rock; a small white-hot spot sits between them.
Palette: basalt grey-black, charred brown, lava orange, amber yellow, white-hot core.
Proportions: massive, round, bulky — the widest, heaviest boss; fills 90–94% of the cell height, same size in every frame.

GRID & FRAME SPEC (exact): 6 columns × 5 rows of equal square cells (72×72 px per cell). Fill each row from the left; unused cells at the right end of a row stay plain background. Character always faces right in three-quarter side view, rests on the same ground line about 3 px above the bottom of the cell, fills about 90–94% of the cell height, with 2–3 px of empty background on every side (never touch or cross a cell edge). No borders, no grid lines.
- Row 1 — Idle (4 frames, columns 1–4): lava glow pulses brighter/dimmer through the cracks, rock plates shift 1 pixel, thin smoke rises. Columns 5–6 empty.
- Row 2 — Walk (6 frames, columns 1–6): slow heavy rolling lumber, lava sloshing inside the cracks.
- Row 3 — Attack (6 frames, columns 1–6): crouches, glow surges white-hot, then erupts forward with a burst of lava spray and a small fiery shock arc (frames 3–4 only).
- Row 4 — Hurt (3 frames, columns 1–3): rock chips fly off, glow sputters, body rocks back, then steadies. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): the cracks split wider, the glow dies to dull red, the shell crumbles into a pile of cooling rubble with the last ember fading, lies still. Column 6 empty.

STYLE RULES:
- Authentic 16-bit pixel art: crisp 1-pixel dark outlines, hard-edged shading in 2–3 tones per colour, visible pixel grid. No anti-aliasing, no blur, no soft gradients, no glow bloom beyond tiny pixel highlights.
- Limited palette, about 10–14 colours. Top-left key light; the lava is the only warm light source.
- Solid flat dark-gray background #2E2E2E everywhere. No ground, no cast shadow, no props, no effects outside the character and the lava spray.
- Identical design in all 24 frames; the rock spikes and fissures always in the same places.
- NO text, NO letters, NO numbers, NO labels, NO watermark, NO UI, NO frame borders.
- Square pixels, crisp edges (not upscaled or blurry).
```

---

## 4. 鎧甲幽靈王 Armoured Ghost King

```
Generate a full-body 2D 16-bit pixel-art BOSS sprite sheet: 6 columns × 5 rows of equal square cells, 24 frames on one canvas (image aspect ratio 5:4, 432×360 px equivalent).

CHARACTER (strict visual reference — keep 100% identical in every frame):
The Ghost King, an empty suit of haunted armour floating without legs. A deep purple-black breastplate with violet trim, big layered pauldrons, a closed helm with a dark visor slit and two cold pale-blue flame eyes, and a tarnished golden crown above the helm. Below the waist the armour dissolves into a ragged trail of violet mist instead of legs; a gold belt crosses the waist.
Palette: purple-black plate, violet, pale steel-lavender, tarnished gold, pale cyan-blue ghost eyes.
Proportions: tall and broad-shouldered, hovering with the mist tail reaching the ground line; fills 90–94% of the cell height, same in every frame.

GRID & FRAME SPEC (exact): 6 columns × 5 rows of equal square cells (72×72 px per cell). Fill each row from the left; unused cells at the right end of a row stay plain background. Character always faces right in three-quarter side view, the mist tail ends about 3 px above the bottom of the cell, fills about 90–94% of the cell height, with 2–3 px of empty background on every side (never touch or cross a cell edge). No borders, no grid lines.
- Row 1 — Idle (4 frames, columns 1–4): floats up and down 1–2 pixels, the mist tail curls, the blue eyes flicker. Columns 5–6 empty.
- Row 2 — Walk (6 frames, columns 1–6): glides forward, pauldrons bobbing, mist streaming behind.
- Row 3 — Attack (6 frames, columns 1–6): raises both gauntlets, gathers pale-blue ghost fire, then hurls it forward as a ghostly slash wave (frames 3–4 only).
- Row 4 — Hurt (3 frames, columns 1–3): breastplate dents, the helmet snaps back, mist scatters, then reforms. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): the crown falls, the armour breaks apart, the eyes dim and the plates drop into a fading pool of violet mist, lies still. Column 6 empty.

STYLE RULES:
- Authentic 16-bit pixel art: crisp 1-pixel dark outlines, hard-edged shading in 2–3 tones per colour, visible pixel grid. No anti-aliasing, no blur, no soft gradients, no glow bloom beyond tiny pixel highlights.
- Limited palette, about 10–14 colours. Top-left key light plus a faint cyan rim from the eyes.
- Solid flat dark-gray background #2E2E2E everywhere. No ground, no cast shadow, no props, no effects outside the character and the ghost-fire wave.
- Identical design in all 24 frames; helm, crown, pauldrons always present except in the death sequence.
- NO text, NO letters, NO numbers, NO labels, NO watermark, NO UI, NO frame borders.
- Square pixels, crisp edges (not upscaled or blurry).
```

---

## 5. 木乃伊王 Mummy King

```
Generate a full-body 2D 16-bit pixel-art BOSS sprite sheet: 6 columns × 5 rows of equal square cells, 24 frames on one canvas (image aspect ratio 5:4, 432×360 px equivalent).

CHARACTER (strict visual reference — keep 100% identical in every frame):
The Mummy King, a tall bandaged corpse-king. Whole body wrapped in layered sand-coloured bandages with darker brown gaps between the strips; a blue-grey guardian's headcloth with a gold band and hanging side lappets; two glowing green eyes in the dark face slit; one long bandaged arm reaching forward.
Palette: sand linen, dried-reed brown, dull gold, blue-grey cloth, glowing green eyes.
Proportions: tall and lean, one arm always extended forward/right; fills 90–94% of the cell height, same size in every frame.

GRID & FRAME SPEC (exact): 6 columns × 5 rows of equal square cells (72×72 px per cell). Fill each row from the left; unused cells at the right end of a row stay plain background. Character always faces right in three-quarter side view, stands on the same foot baseline about 3 px above the bottom of the cell, fills about 90–94% of the cell height, with 2–3 px of empty background on every side (never touch or cross a cell edge). No borders, no grid lines.
- Row 1 — Idle (4 frames, columns 1–4): slow heaving breath, the reaching arm twitches, loose bandage ends sway, eyes glow brighter. Columns 5–6 empty.
- Row 2 — Walk (6 frames, columns 1–6): stiff shuffling stride, the extended arm leading, bandage tails dragging.
- Row 3 — Attack (6 frames, columns 1–6): the extended arm swells, bandages unspool and lash forward as a whip in front of him (frames 3–4 only).
- Row 4 — Hurt (3 frames, columns 1–3): bandages unravel where hit, the headcloth jerks, body twists back, then re-wraps. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): the bandages come loose all at once, the headcloth falls, he collapses into a heap of cloth and dust, lies still. Column 6 empty.

STYLE RULES:
- Authentic 16-bit pixel art: crisp 1-pixel dark outlines, hard-edged shading in 2–3 tones per colour, visible pixel grid. No anti-aliasing, no blur, no soft gradients, no glow bloom beyond tiny pixel highlights.
- Limited palette, about 10–14 colours. Top-left key light.
- Solid flat dark-gray background #2E2E2E everywhere. No ground, no cast shadow, no props, no effects outside the character and the bandage whip.
- Identical design in all 24 frames; headcloth and gold band always present except in the death sequence.
- NO text, NO letters, NO numbers, NO labels, NO watermark, NO UI, NO frame borders.
- Square pixels, crisp edges (not upscaled or blurry).
```

---

## 6. 眼魔 Beholder

```
Generate a full-body 2D 16-bit pixel-art BOSS sprite sheet: 6 columns × 5 rows of equal square cells, 24 frames on one canvas (image aspect ratio 5:4, 432×360 px equivalent).

CHARACTER (strict visual reference — keep 100% identical in every frame):
The Beholder, a floating purple eye-tyrant orb. A round violet body with a huge pale eye taking up the upper half — pale lavender sclera, big dark pupil with a glowing magenta iris. A wide dark mouth across the lower front lined with white triangular teeth. Four small stalk-eyes sprout from the top and sides, each with a bright pink eye.
Palette: deep violet, royal purple, pale lavender, glowing magenta/pink, bone white teeth.
Proportions: a big round orb, no legs, hovering; fills 90–94% of the cell height, same size in every frame.

GRID & FRAME SPEC (exact): 6 columns × 5 rows of equal square cells (72×72 px per cell). Fill each row from the left; unused cells at the right end of a row stay plain background. Character always faces right in three-quarter side view, the orb hovers about 4–6 px above the bottom of the cell, fills about 90–94% of the cell height, with 2–3 px of empty background on every side (never touch or cross a cell edge). No borders, no grid lines.
- Row 1 — Idle (4 frames, columns 1–4): the orb bobs up and down, the main eye's pupil dilates and the stalk-eyes squint in turn. Columns 5–6 empty.
- Row 2 — Walk (6 frames, columns 1–6): floats forward with the body rocking, the mouth half open, stalk-eyes trailing.
- Row 3 — Attack (6 frames, columns 1–6): the main eye dilates wide and glows bright, then fires a magenta energy beam forward with a bright flash at the pupil (frames 3–4 only).
- Row 4 — Hurt (3 frames, columns 1–3): the sclera flash red, the pupils snap shut, the orb squeezes then re-opens. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): the main eye dims to grey, teeth chatter, the orb deflates and puckers inward, collapses to a limp sack, lies still. Column 6 empty.

STYLE RULES:
- Authentic 16-bit pixel art: crisp 1-pixel dark outlines, hard-edged shading in 2–3 tones per colour, visible pixel grid. No anti-aliasing, no blur, no soft gradients, no glow bloom beyond tiny pixel highlights.
- Limited palette, about 10–14 colours. Top-left key light.
- Solid flat dark-gray background #2E2E2E everywhere. No ground, no cast shadow, no props, no effects outside the character and the beam flash.
- Identical design in all 24 frames; the stalk eyes stay in the same positions.
- NO text, NO letters, NO numbers, NO labels, NO watermark, NO UI, NO frame borders.
- Square pixels, crisp edges (not upscaled or blurry).
```

---

## 7. 玩具王 Toy King

```
Generate a full-body 2D 16-bit pixel-art BOSS sprite sheet: 6 columns × 5 rows of equal square cells, 24 frames on one canvas (image aspect ratio 5:4, 432×360 px equivalent).

CHARACTER (strict visual reference — keep 100% identical in every frame):
The Toy King, a big walking wooden toy. Boxy wooden body (warm orange-brown) with a square wooden head, two round black button eyes, a stitched dark mouth, and a crudely painted bright blue crown with chipped enamel. Blocky wooden arms and feet, and a big tin wind-up key sticking out of his back.
Palette: warm wood orange, pale wood, dark wood grain, black buttons, sky-blue painted crown, tin grey key.
Proportions: blocky and square, slightly taller than a hero; fills 88–94% of the cell height, same size in every frame.

GRID & FRAME SPEC (exact): 6 columns × 5 rows of equal square cells (72×72 px per cell). Fill each row from the left; unused cells at the right end of a row stay plain background. Character always faces right in three-quarter side view, stands on the same foot baseline about 3 px above the bottom of the cell, fills about 88–94% of the cell height, with 2–3 px of empty background on every side (never touch or cross a cell edge). No borders, no grid lines.
- Row 1 — Idle (4 frames, columns 1–4): the wind-up key on his back turns one notch, he rocks slightly, button eyes glint. Columns 5–6 empty.
- Row 2 — Walk (6 frames, columns 1–6): stiff wooden marching steps, arms swinging like a puppet.
- Row 3 — Attack (6 frames, columns 1–6): raises a blocky arm high and slams it down forward with a small burst of wood chips and a white impact flash (frames 3–4 only).
- Row 4 — Hurt (3 frames, columns 1–3): a chunk of paint and wood flies off, he rocks back, the key spins, then settles. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): the blue crown cracks off, the wooden joints come apart, he collapses into a heap of blocks and loose parts, lies still. Column 6 empty.

STYLE RULES:
- Authentic 16-bit pixel art: crisp 1-pixel dark outlines, hard-edged shading in 2–3 tones per colour, visible pixel grid. No anti-aliasing, no blur, no soft gradients, no glow bloom beyond tiny pixel highlights.
- Limited palette, about 10–14 colours. Top-left key light.
- Solid flat dark-gray background #2E2E2E everywhere. No ground, no cast shadow, no props, no effects outside the character and the wood chips.
- Identical design in all 24 frames; the tin wind-up key always on his back, the blue crown always on his head except in death.
- NO text, NO letters, NO numbers, NO labels, NO watermark, NO UI, NO frame borders.
- Square pixels, crisp edges (not upscaled or blurry).
```

---

## 8. 石像鬼 Gargoyle

```
Generate a full-body 2D 16-bit pixel-art BOSS sprite sheet: 6 columns × 5 rows of equal square cells, 24 frames on one canvas (image aspect ratio 5:4, 432×360 px equivalent).

CHARACTER (strict visual reference — keep 100% identical in every frame):
The Gargoyle, a crouching winged stone guardian. Grey granite skin with rough chiselled planes, a horned skull-like head with two short dark horns, glowing orange eyes, a heavy brow and a fanged scowl. Two big stone wings spread wide at its sides with three long rib-fingers each, clawed stone feet.
Palette: medium granite grey, dark slate stone, charcoal, glowing orange eyes and mouth-glow.
Proportions: broad, crouching, wingspan near the full cell width; fills 90–94% of the cell height, same size in every frame.

GRID & FRAME SPEC (exact): 6 columns × 5 rows of equal square cells (72×72 px per cell). Fill each row from the left; unused cells at the right end of a row stay plain background. Character always faces right in three-quarter side view, crouched on the same ground line about 3 px above the bottom of the cell, fills about 90–94% of the cell height, with 2–3 px of empty background on every side (never touch or cross a cell edge). No borders, no grid lines.
- Row 1 — Idle (4 frames, columns 1–4): slow stone breath, the wings half-fold and spread a little, the orange eyes flare. Columns 5–6 empty.
- Row 2 — Walk (6 frames, columns 1–6): hunched creeping stride, wings dragging and flaring for balance.
- Row 3 — Attack (6 frames, columns 1–6): wings snap wide, then it leaps/slashes forward with both claws and leaves three white claw arcs in front (frames 3–4 only).
- Row 4 — Hurt (3 frames, columns 1–3): stone chips fly off, wings flinch inward, it rocks back on its haunches. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): the orange eyes fade to grey, the body cracks, the wings crumble and it collapses into a heap of rubble, lies still. Column 6 empty.

STYLE RULES:
- Authentic 16-bit pixel art: crisp 1-pixel dark outlines, hard-edged shading in 2–3 tones per colour, visible pixel grid. No anti-aliasing, no blur, no soft gradients, no glow bloom beyond tiny pixel highlights.
- Limited palette, about 10–14 colours. Top-left key light.
- Solid flat dark-gray background #2E2E2E everywhere. No ground, no cast shadow, no props, no effects outside the character and the claw arcs.
- Identical design in all 24 frames; horns, wings always present except in the death sequence.
- NO text, NO letters, NO numbers, NO labels, NO watermark, NO UI, NO frame borders.
- Square pixels, crisp edges (not upscaled or blurry).
```

---

## 9. 混泥之影 Chaos Shadow

```
Generate a full-body 2D 16-bit pixel-art BOSS sprite sheet: 6 columns × 5 rows of equal square cells, 24 frames on one canvas (image aspect ratio 5:4, 432×360 px equivalent).

CHARACTER (strict visual reference — keep 100% identical in every frame):
The Chaos Shadow, a floating void-born horror. A pitch-dark body of layered black-violet void with a ragged outline, three glowing magenta eyes of different sizes across its upper body, a glowing pale-pink jagged mouth, four dark tendril limbs hanging below, and three small magenta light orbs orbiting around it.
Palette: void black, deep purple, hot magenta, pale pink glow.
Proportions: tall dark torso shape with tendrils; fills 90–94% of the cell height, same size in every frame.

GRID & FRAME SPEC (exact): 6 columns × 5 rows of equal square cells (72×72 px per cell). Fill each row from the left; unused cells at the right end of a row stay plain background. Character always faces right in three-quarter side view, the tendril tips end about 3 px above the bottom of the cell, fills about 90–94% of the cell height, with 2–3 px of empty background on every side (never touch or cross a cell edge). No borders, no grid lines.
- Row 1 — Idle (4 frames, columns 1–4): the three eyes blink out of sync, the tendrils sway, the orbiting orbs circle slowly. Columns 5–6 empty.
- Row 2 — Walk (6 frames, columns 1–6): drifting forward with the tendrils trailing, the orbs orbiting around.
- Row 3 — Attack (6 frames, columns 1–6): the three eyes flare bright and the mouth splits wide, then it fires a magenta void lance forward with a bright flash at the mouth (frames 3–4 only).
- Row 4 — Hurt (3 frames, columns 1–3): the dark body tears and flickers, the eyes squeeze shut, tendrils curl, then it re-forms. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): the eyes go dark one by one, the mouth closes, the void body thins and shreds apart into dissolving wisps, gone except a faint magenta ember. Column 6 empty.

STYLE RULES:
- Authentic 16-bit pixel art: crisp 1-pixel dark outlines, hard-edged shading in 2–3 tones per colour, visible pixel grid. No anti-aliasing, no blur, no soft gradients, no glow bloom beyond tiny pixel highlights.
- Limited palette, about 8–12 colours. Top-left key light; magenta is the only light source.
- Solid flat dark-gray background #2E2E2E everywhere. No ground, no cast shadow, no props, no effects outside the character and the void lance flash.
- Identical design in all 24 frames; the three eyes and four tendrils stay in the same arrangement.
- NO text, NO letters, NO numbers, NO labels, NO watermark, NO UI, NO frame borders.
- Square pixels, crisp edges (not upscaled or blurry).
```

---

## 六、出圖之後（整合）

1. 每張 sheet 裁 6×5 等格、縮做每格 **72×72**（Boss 目前只用第 1 格）→ 存 `assets/bosses/<id>.png`。
2. 我在 `src/systems/bossArt.js` 的 `bossTex()` 加一條路：有 PNG 就用 PNG，冇就跌落原本程序繪製（慢慢一隻一隻換都得）。
3. 其他數值／行為／血量全部唔變。
4. 將來要做動畫（idle/walk/attack/hurt/death）時，照 heroArt 的做法抽 5 條 strip 接上去。
