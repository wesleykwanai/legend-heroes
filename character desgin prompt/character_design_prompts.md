# 傳奇群俠傳 Legend Heroes — 七角色重製 Prompt（v2：6 欄 × 5 列，跟遊戲現有幀數）

> **一次 Gemini 呼叫做一個角色**（6 欄 × 5 列 = 24 幀）。七段 prompt 已各自包含同一組規格，逐段 copy 就得。

## 一、規格（所有角色共用，跟 `src/systems/heroArt.js` 一模一樣）

| 列 | 動作（引擎名） | 幀數 | 用到嘅格 | 留空格 |
|---|---|---|---|---|
| 1 | Idle `idle` | **4** | 第 1–4 欄 | 第 5–6 欄純背景 |
| 2 | Walk `walk` | **6** | 第 1–6 欄 | — |
| 3 | Attack `attack` | **6** | 第 1–6 欄 | — |
| 4 | Hurt `hurt` | **3** | 第 1–3 欄 | 第 4–6 欄純背景 |
| 5 | Death `death` | **5** | 第 1–5 欄 | 第 6 欄純背景 |
| | **合共** | **24 幀** | | |

- **每格 64×64 px，總圖 384×320 px**；6 欄 × 5 列、每行由左邊開始填，右邊用唔到嘅格留空（純背景，唔好畫任何嘢）。
- 面向**右**（three-quarter side view）、同一條腳底基線（離格底 ~3px）、角色佔格高 **85–90%**、四邊留 2–4px 空位（唔好碰到格邊）。
- 冇格線、冇邊框、冇文字／數字／label／watermark。
- 背景 flat `#2E2E2E`（想易退地就把全部 prompt 的 `#2E2E2E` 改做 `#00FF00`）。
- Gemini 設定：**Aspect ratio 5:4**（6:5 唔在 Gemini 選項，5:4 最接近；每格會微微闊過高 4%，裁 64×64 時拉返正方就可以）；解像度揀最高（Nano Banana Pro / Gemini 3 Pro Image 可 2K–4K）。
- 有原圖要跟（概念圖／上一版）就在 prompt 最前面加：`Using the attached image of my original character as strict visual reference, ` —— 呢批由零開始，所以下面冇呢句。

### 遊戲實際攻擊（`jobs.js` + `skills.js`，今次**唔改**玩法，只係外觀）

| 職業 | 角色 | 武器（jobs.js） | 起始技（攻擊動作） | 攻擊期間出現嘅嘢 |
|---|---|---|---|---|
| 劍士 Swordsman | 奧德里克 Aldric | sword 劍 | 斬擊 `slash`（面前扇形揮砍） | 藍白斬擊弧 |
| 戰士 Warrior | 托瓦爾德 Torvald | axe 斧 | 重斬 `crush`（大扇形重擊） | 落地白色衝擊 |
| 弓箭手 Archer | 羅絲溫 Rhoswen | bow 弓 | 射擊 `arrow`（射一支箭） | 一支箭 |
| 獵人 Hunter | 科爾文 Corvin | （原素材）擲星 shuriken | 投矛 `throw`（遊戲射出長矛） | 紫色四角星 |
| 巫師 Wizard | 梅利斯 Maelis | staff 杖 | 魔法彈 `bolt`（魔力球） | 青藍魔力球 |
| 守誓者 Oathkeeper | 瑟拉菲娜 Seraphine | （原素材）大劍 greatsword | 聖光擊 `smite`（射出聖光） | 血紅劍弧 |
| 刺客 Assassin | 維斯珀 Vesper | dagger 匕首 | 背刺 `backstab`（極短窄角刺擊） | 白色短刺線 |

**七個角色全部保留原素材武器（用戶 2026-12 決定）：** 獵人維持紫忍者＋紫色擲星、守誓者維持黑甲 dark_lord＋血紅大劍（連角盔、紅眼、銀白長髮），其餘五個本来就係原素材武器。武器外觀不變，只重畫像素風格／姿勢。


---

## 1. 奧德里克 Aldric · 劍士 Swordsman

```
Generate a full-body 2D 16-bit pixel-art character sprite sheet: 6 columns × 5 rows of equal square cells, 24 frames on one canvas (image aspect ratio 5:4, 384×320 px equivalent).

CHARACTER (strict visual reference — keep 100% identical in every frame):
Aldric, a young human knight. Light skin, short tidy golden-blond hair with a side-swept fringe, blue eyes, clean-shaven, confident face.
Armour: white-and-silver plate cuirass with gold trim and gold-edged pauldrons; a royal-blue mantle/cape over the shoulders; a blue cloth tabard hanging at the hips; white gauntlets; silver greaves; white boots with gold knee guards.
Weapons: a royal-blue kite shield with gold trim and a gold cross emblem on his left arm; a straight steel longsword with a gold crossguard in his right hand.
Palette: royal blue, white/silver, gold, warm blond, steel blade.
Proportions: upright athletic young knight, about 3.5 heads tall, exactly the same height and footprint in every frame.

GRID & FRAME SPEC (exact): 6 columns × 5 rows of equal square cells (64×64 px per cell). Fill each row from the left; unused cells at the right end of a row stay plain background. Character always faces right in three-quarter side view, stands on the same foot baseline about 3 px above the bottom of the cell, fills about 85–90% of the cell height, with 2–4 px of empty background on every side (never touch or cross a cell edge). No borders, no grid lines.
- Row 1 — Idle (4 frames, columns 1–4): subtle breathing combat stance, shield up, sword ready; torso rises and falls 1–2 pixels, cape sways. Columns 5–6 empty.
- Row 2 — Walk (6 frames, columns 1–6): smooth forward walk cycle, shield held steady, sword low at his side.
- Row 3 — Attack (6 frames, columns 1–6): sword slash — wind-up with the sword drawn back over the shoulder, forward sweep with a bright blue-white crescent slash arc in front of him (frames 3–4 only), follow-through, settle back to guard.
- Row 4 — Hurt (3 frames, columns 1–3): impact recoil, stagger back with the shield raised, then recover. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): staggers, drops to one knee, sword slips from his hand, collapses sideways, lies still. Column 6 empty.

STYLE RULES:
- Authentic 16-bit pixel art: crisp 1-pixel dark outlines, hard-edged shading in 2–3 tones per colour, visible pixel grid. No anti-aliasing, no blur, no soft gradients, no glow bloom beyond tiny pixel highlights.
- Limited palette, about 12–16 colours. Top-left key light, same as the rest of the set.
- Solid flat dark-gray background #2E2E2E everywhere. No ground, no cast shadow, no props, no effects outside the character and the slash arc.
- Identical design in all 24 frames: no costume changes, no extra weapons, shield and sword always present except in the death fall.
- NO text, NO letters, NO numbers, NO labels, NO watermark, NO UI, NO frame borders.
- Square pixels, crisp edges (not upscaled or blurry).
```

---

## 2. 托瓦爾德 Torvald · 戰士 Warrior

```
Generate a full-body 2D 16-bit pixel-art character sprite sheet: 6 columns × 5 rows of equal square cells, 24 frames on one canvas (image aspect ratio 5:4, 384×320 px equivalent).

CHARACTER (strict visual reference — keep 100% identical in every frame):
Torvald, a stocky muscular human berserker. Tanned skin, long wild rust-red hair, a full red beard and moustache, heavy brows, dark eyes, fierce expression.
Outfit: grey-brown fur-and-leather harness across the chest with iron studs; a single big steel shoulder plate on his left shoulder; bare muscular arms with brown leather bracers and straps; a red-brown war kilt with a wide belt; fur-topped brown boots.
Weapon: a massive two-handed battle axe with a heavy grey steel head and a thick wooden haft, held in both hands.
Palette: rust red hair, brown leather and fur, iron grey steel, brass buckle.
Proportions: broad, heavy, barrel-chested, about 3.5 heads tall but visibly wider than the other heroes, exactly the same height and footprint in every frame.

GRID & FRAME SPEC (exact): 6 columns × 5 rows of equal square cells (64×64 px per cell). Fill each row from the left; unused cells at the right end of a row stay plain background. Character always faces right in three-quarter side view, stands on the same foot baseline about 3 px above the bottom of the cell, fills about 85–90% of the cell height, with 2–4 px of empty background on every side (never touch or cross a cell edge). No borders, no grid lines.
- Row 1 — Idle (4 frames, columns 1–4): heavy breathing combat stance, axe resting across the body; shoulders rise and fall 1–2 pixels, beard and fur sway. Columns 5–6 empty.
- Row 2 — Walk (6 frames, columns 1–6): heavy stomping forward walk cycle, axe carried over his shoulder.
- Row 3 — Attack (6 frames, columns 1–6): heavy cleave — both hands raise the axe overhead, downward cleave with a short white impact burst at the low point of the blade (frames 3–4 only), blade low, heave back up to stance.
- Row 4 — Hurt (3 frames, columns 1–3): heavy recoil, shoulders hunch back, one arm thrown up, then back to stance. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): staggers back, drops to one knee leaning on the axe, axe head slips from his hands, falls forward/sideways, lies still. Column 6 empty.

STYLE RULES:
- Authentic 16-bit pixel art: crisp 1-pixel dark outlines, hard-edged shading in 2–3 tones per colour, visible pixel grid. No anti-aliasing, no blur, no soft gradients, no glow bloom beyond tiny pixel highlights.
- Limited palette, about 12–16 colours. Top-left key light, same as the rest of the set.
- Solid flat dark-gray background #2E2E2E everywhere. No ground, no cast shadow, no props, no effects outside the character and the impact burst.
- Identical design in all 24 frames: no costume changes, the axe is always the same two-handed war axe.
- NO text, NO letters, NO numbers, NO labels, NO watermark, NO UI, NO frame borders.
- Square pixels, crisp edges (not upscaled or blurry).
```

---

## 3. 羅絲溫 Rhoswen · 弓箭手 Archer

```
Generate a full-body 2D 16-bit pixel-art character sprite sheet: 6 columns × 5 rows of equal square cells, 24 frames on one canvas (image aspect ratio 5:4, 384×320 px equivalent).

CHARACTER (strict visual reference — keep 100% identical in every frame):
Rhoswen, a slender female elf archer. Fair skin, long auburn-orange hair in a thick braid over one shoulder with loose strands, long pointed ears, green eyes, calm expression.
Outfit: a leaf-green tunic and short cape with lighter green trim and a leaf-shaped hem; a wide brown leather belt with a small pouch; brown leather bracers and tall brown boots; a brown quiver of white-fletched arrows on her back with a strap across the chest.
Weapon: a wooden recurve bow with a pale bowstring, held in her left hand; her arrows have wooden shafts and white feather fletching.
Palette: leaf green, auburn-orange hair, brown leather, pale wood, white fletching.
Proportions: slim, light, athletic elf, about 3.5 heads tall, exactly the same height and footprint in every frame.

GRID & FRAME SPEC (exact): 6 columns × 5 rows of equal square cells (64×64 px per cell). Fill each row from the left; unused cells at the right end of a row stay plain background. Character always faces right in three-quarter side view, stands on the same foot baseline about 3 px above the bottom of the cell, fills about 85–90% of the cell height, with 2–4 px of empty background on every side (never touch or cross a cell edge). No borders, no grid lines.
- Row 1 — Idle (4 frames, columns 1–4): light ready stance, bow held low in front; braid and cape sway 1–2 pixels, chest rises in a calm breath. Columns 5–6 empty.
- Row 2 — Walk (6 frames, columns 1–6): silent forward walk cycle, bow held steady, braid swinging.
- Row 3 — Attack (6 frames, columns 1–6): bow shot — nock an arrow, draw the bowstring back, hold, release with a single small arrow (wooden shaft, white fletching) flying to the right with a faint pale-green streak (frame 5 only), lower the bow.
- Row 4 — Hurt (3 frames, columns 1–3): light recoil, braid whips back, bow arm flinches, then recovers. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): staggers, bow slips from her hand, drops to her knees, falls back, lies still. Column 6 empty.

STYLE RULES:
- Authentic 16-bit pixel art: crisp 1-pixel dark outlines, hard-edged shading in 2–3 tones per colour, visible pixel grid. No anti-aliasing, no blur, no soft gradients, no glow bloom beyond tiny pixel highlights.
- Limited palette, about 12–16 colours. Top-left key light, same as the rest of the set.
- Solid flat dark-gray background #2E2E2E everywhere. No ground, no cast shadow, no props, no effects outside the character and the arrow streak.
- Identical design in all 24 frames: no costume changes, she always holds the same wooden bow.
- NO text, NO letters, NO numbers, NO labels, NO watermark, NO UI, NO frame borders.
- Square pixels, crisp edges (not upscaled or blurry).
```

---

## 4. 科爾文 Corvin · 獵人 Hunter

```
Generate a full-body 2D 16-bit pixel-art character sprite sheet: 6 columns × 5 rows of equal square cells, 24 frames on one canvas (image aspect ratio 5:4, 384×320 px equivalent).

CHARACTER (strict visual reference — keep 100% identical in every frame):
Corvin, a lean masked ninja-like hunter. Pale skin, sharp eyes; a deep-violet hood pulled up over his head and a crimson scarf wrapped around his neck and lower face so only his eyes show.
Outfit: a dark indigo sleeveless tunic with a wrapped, striped chest and a crimson sash at the waist; dark violet gloves and arm wraps; dark trousers; black boots with violet trim; a small belt pouch.
Weapon: a glowing violet four-point shuriken (throwing star) held in his right hand, with a small dark-violet energy sparkle on its edge.
Palette: deep violet, dark indigo, crimson, black, magenta-violet glow.
Proportions: lithe, compact, acrobatic, about 3.5 heads tall, exactly the same height and footprint in every frame.

GRID & FRAME SPEC (exact): 6 columns × 5 rows of equal square cells (64×64 px per cell). Fill each row from the left; unused cells at the right end of a row stay plain background. Character always faces right in three-quarter side view, stands on the same foot baseline about 3 px above the bottom of the cell, fills about 85–90% of the cell height, with 2–4 px of empty background on every side (never touch or cross a cell edge). No borders, no grid lines.
- Row 1 — Idle (4 frames, columns 1–4): crouched ninja ready stance, shuriken held forward; hood and scarf sway 1–2 pixels. Columns 5–6 empty.
- Row 2 — Walk (6 frames, columns 1–6): low, stealthy forward prowl, shuriken at the ready.
- Row 3 — Attack (6 frames, columns 1–6): shuriken throw — wind-up with the arm drawn back past the shoulder, forward throw: the violet four-point star flies to the right with a short purple trail (frame 5 only), the hand follows through.
- Row 4 — Hurt (3 frames, columns 1–3): recoil, hood pushed back slightly, arm flinches across the chest, then recovers. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): staggers, the shuriken slips from his hand, drops to one knee, falls sideways, lies still. Column 6 empty.

STYLE RULES:
- Authentic 16-bit pixel art: crisp 1-pixel dark outlines, hard-edged shading in 2–3 tones per colour, visible pixel grid. No anti-aliasing, no blur, no soft gradients, no glow bloom beyond tiny pixel highlights.
- Limited palette, about 12–16 colours. Top-left key light, same as the rest of the set.
- Solid flat dark-gray background #2E2E2E everywhere. No ground, no cast shadow, no props, no effects outside the character and the shuriken trail.
- Identical design in all 24 frames: hood, scarf and shuriken always present; no costume changes.
- NO text, NO letters, NO numbers, NO labels, NO watermark, NO UI, NO frame borders.
- Square pixels, crisp edges (not upscaled or blurry).
```

---

## 5. 梅利斯 Maelis · 巫師 Wizard

```
Generate a full-body 2D 16-bit pixel-art character sprite sheet: 6 columns × 5 rows of equal square cells, 24 frames on one canvas (image aspect ratio 5:4, 384×320 px equivalent).

CHARACTER (strict visual reference — keep 100% identical in every frame):
Maelis, an elderly human wizard. Fair skin, long white hair falling past his shoulders, a long white beard and moustache, pale eyes, calm wise expression.
Outfit: a long royal-purple robe with gold trim and a gold star-and-moon embroidery pattern near the hem; a deep-blue under-robe; a wide-brimmed pointed purple wizard hat with a gold band and a small gold star; purple sleeves with gold cuffs; brown leather shoes.
Weapon: a tall gnarled brown wooden staff, taller than he is, topped with a glowing cyan-blue orb held in a gold claw setting.
Palette: violet-purple, deep blue, gold, white hair, cyan-blue glow, brown wood.
Proportions: slightly stooped but upright when casting, about 3.5 heads tall, exactly the same height and footprint in every frame.

GRID & FRAME SPEC (exact): 6 columns × 5 rows of equal square cells (64×64 px per cell). Fill each row from the left; unused cells at the right end of a row stay plain background. Character always faces right in three-quarter side view, stands on the same foot baseline about 3 px above the bottom of the cell, fills about 85–90% of the cell height, with 2–4 px of empty background on every side (never touch or cross a cell edge). No borders, no grid lines.
- Row 1 — Idle (4 frames, columns 1–4): calm stance with the staff held vertical in front; robe hem and beard sway 1–2 pixels, the cyan orb pulses slightly. Columns 5–6 empty.
- Row 2 — Walk (6 frames, columns 1–6): gliding forward walk cycle, staff tapping forward, robe swinging.
- Row 3 — Attack (6 frames, columns 1–6): magic bolt — raise the staff, the cyan orb charges bright (frames 2–3), thrust it forward: a small round cyan-white magic orb shoots to the right with a short trail (frame 5 only), staff settles back.
- Row 4 — Hurt (3 frames, columns 1–3): recoil, hat brim tilts back, beard swings, free hand up, then recovers. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): staggers, staff tips over, drops to his knees, falls back, lies still with the hat fallen beside him. Column 6 empty.

STYLE RULES:
- Authentic 16-bit pixel art: crisp 1-pixel dark outlines, hard-edged shading in 2–3 tones per colour, visible pixel grid. No anti-aliasing, no blur, no soft gradients, no glow bloom beyond tiny pixel highlights.
- Limited palette, about 12–16 colours. Top-left key light, same as the rest of the set.
- Solid flat dark-gray background #2E2E2E everywhere. No ground, no cast shadow, no props, no effects outside the character and the magic orb.
- Identical design in all 24 frames: hat, beard and staff always present (except the hat fallen in the last death frame); no costume changes.
- NO text, NO letters, NO numbers, NO labels, NO watermark, NO UI, NO frame borders.
- Square pixels, crisp edges (not upscaled or blurry).
```

---

## 6. 瑟拉菲娜 Seraphine · 守誓者 Oathkeeper

```
Generate a full-body 2D 16-bit pixel-art character sprite sheet: 6 columns × 5 rows of equal square cells, 24 frames on one canvas (image aspect ratio 5:4, 384×320 px equivalent).

CHARACTER (strict visual reference — keep 100% identical in every frame):
Seraphine, an imposing oath-keeper knight in black plate armour. A dark charcoal horned helmet with a narrow face opening, two thin curved horns, and glowing crimson eyes inside; long silver-white hair flowing out from under the back of the helm.
Armour: charred black full plate with blood-red trim and a thin red line along each plate edge; a black half-cape; heavy black gauntlets and black armoured boots with red accents.
Weapon: a black greatsword with a glowing dark-red blade edge, held in her right hand.
Palette: charred black, charcoal grey, blood red, silver-white hair, crimson glow.
Proportions: tall, imposing, armoured, about 3.5 heads tall and slightly larger than the other heroes, exactly the same height and footprint in every frame.

GRID & FRAME SPEC (exact): 6 columns × 5 rows of equal square cells (64×64 px per cell). Fill each row from the left; unused cells at the right end of a row stay plain background. Character always faces right in three-quarter side view, stands on the same foot baseline about 3 px above the bottom of the cell, fills about 85–90% of the cell height, with 2–4 px of empty background on every side (never touch or cross a cell edge). No borders, no grid lines.
- Row 1 — Idle (4 frames, columns 1–4): grounded combat stance, greatsword point down at her side; cape and hair sway 1–2 pixels, the red blade edge pulses. Columns 5–6 empty.
- Row 2 — Walk (6 frames, columns 1–6): heavy armoured forward walk cycle, greatsword carried low, cape trailing.
- Row 3 — Attack (6 frames, columns 1–6): greatsword slam — wind-up overhead, downward strike with a crimson energy arc in front of her (frames 3–4 only), then recovers to guard.
- Row 4 — Hurt (3 frames, columns 1–3): armoured recoil, cape snaps back, sword arm braces, then recovers. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): staggers, the greatsword slips from her hand, drops to one knee, falls sideways, lies still. Column 6 empty.

STYLE RULES:
- Authentic 16-bit pixel art: crisp 1-pixel dark outlines, hard-edged shading in 2–3 tones per colour, visible pixel grid. No anti-aliasing, no blur, no soft gradients, no glow bloom beyond tiny pixel highlights.
- Limited palette, about 12–16 colours. Top-left key light, same as the rest of the set.
- Solid flat dark-gray background #2E2E2E everywhere. No ground, no cast shadow, no props, no effects outside the character and the crimson arc.
- Identical design in all 24 frames: horned helm and greatsword always present except in the death fall; no costume changes, no helmet removal.
- NO text, NO letters, NO numbers, NO labels, NO watermark, NO UI, NO frame borders.
- Square pixels, crisp edges (not upscaled or blurry).
```

---

## 7. 維斯珀 Vesper · 刺客 Assassin

```
Generate a full-body 2D 16-bit pixel-art character sprite sheet: 6 columns × 5 rows of equal square cells, 24 frames on one canvas (image aspect ratio 5:4, 384×320 px equivalent).

CHARACTER (strict visual reference — keep 100% identical in every frame):
Vesper, a compact masked assassin. Only her sharp eyes are visible above a crimson cloth mask wrapped over her nose, mouth and chin; short messy black hair peeking out above the cloth; cropped black fingerless gloves.
Outfit: a sleeveless charcoal-black top with crimson-wrapped shoulders and a crimson sash at the waist; crossed crimson leather belts; dark trousers with wrapped shins; black boots with red straps; a small knife sheath on the thigh.
Weapons: twin steel daggers with short white blades and dark hilts, one in each hand (held in reverse grip).
Palette: charcoal black, crimson red, steel-white blades, pale skin around the eyes.
Proportions: small, quick, compact, about 3.5 heads tall, exactly the same height and footprint in every frame.

GRID & FRAME SPEC (exact): 6 columns × 5 rows of equal square cells (64×64 px per cell). Fill each row from the left; unused cells at the right end of a row stay plain background. Character always faces right in three-quarter side view, stands on the same foot baseline about 3 px above the bottom of the cell, fills about 85–90% of the cell height, with 2–4 px of empty background on every side (never touch or cross a cell edge). No borders, no grid lines.
- Row 1 — Idle (4 frames, columns 1–4): low crouched knife-fighter stance, both daggers ready; sash ends and hair sway 1–2 pixels. Columns 5–6 empty.
- Row 2 — Walk (6 frames, columns 1–6): light silent forward step, daggers held low and back.
- Row 3 — Attack (6 frames, columns 1–6): quick backstab — low lunge forward, short narrow thrust with the lead dagger and a thin white thrust line in front of the blade (frames 3–4 only), the other dagger guards, snap back to crouch.
- Row 4 — Hurt (3 frames, columns 1–3): sharp recoil, head snaps back, one dagger thrown wide, then recovers to crouch. Columns 4–6 empty.
- Row 5 — Death (5 frames, columns 1–5): staggers, both daggers drop from her hands, drops to her knees, falls sideways, lies still. Column 6 empty.

STYLE RULES:
- Authentic 16-bit pixel art: crisp 1-pixel dark outlines, hard-edged shading in 2–3 tones per colour, visible pixel grid. No anti-aliasing, no blur, no soft gradients, no glow bloom beyond tiny pixel highlights.
- Limited palette, about 12–16 colours. Top-left key light, same as the rest of the set.
- Solid flat dark-gray background #2E2E2E everywhere. No ground, no cast shadow, no props, no effects outside the character and the thrust line.
- Identical design in all 24 frames: mask and twin daggers always present except in the death fall; no costume changes, never show the face.
- NO text, NO letters, NO numbers, NO labels, NO watermark, NO UI, NO frame borders.
- Square pixels, crisp edges (not upscaled or blurry).
```

---

## 五、出圖之後（整合，同 All Might 一樣做法）

1. 每張 sheet 裁 6×5 等格、縮做每格 64×64 → 每行存一條橫向 strip：
   `assets/characters/<pack>/side_view/strips/<pack>_idle.png`（4 幀 = 256×64）
   `…_walk.png`（6 幀 = 384×64）／`…_attack.png`（6 幀）／`…_hurt.png`（3 幀）／`…_death.png`（5 幀）
2. 我在 `src/systems/heroArt.js` 的 `CHARS` 改 pack 名（7 行），同一時間只需要 idle→death 5 條 strip、64×64、面向右、腳底對齊。
3. 如果某 pack 出嚟嘅幀數／面向唔同，我會好似 All Might 咁用 `NATIVE_FRAMES` / `RATE_MULT` / `flipInv` 補償，唔使改遊戲邏輯。
4. 對白／技能／數值全部唔變 —— 純粹換皮。
