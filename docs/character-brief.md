# 角色美術規格書（Character Art Brief）

> 用途：交給任何 AI 繪圖 / 像素美術生成工具，讓輸出可以直接接入本遊戲。
> 專案：`learn_survivor`（Phaser 3，香港小學倖存者類遊戲）
> 版本：v1 — 2026-11

---

## 0. 一句話定位

**西方中世紀奇幻、少年身形、像素風、親和而非寫實 —— 不是 Q 版大頭，也不是暗黑硬派。**

---

## 1. 硬性技術規格（不可改動）

| 項目 | 數值 | 原因 |
|---|---|---|
| 單幀畫布 | **64 × 64 px** | 遊戲貼圖固定 64，其他尺寸要補邊 |
| 角色實際佔高 | **56–60 px**（畫布內） | 留 4–8px 給武器、髮飾超出 |
| 腳底位置 | **第 59 行**（y=59 貼地） | 遊戲以腳底為原點，浮空會穿地 |
| 遊戲內顯示高度 | 約 **58 px** | 角色只佔畫面高 8%，唔係特寫 |
| 縮放 | **整數或接近整數**（0.9–1.0 / 2.0） | 非整數會令像素糊 |
| 視角 | **側視（side view）** | 遊戲用左右翻轉處理兩個方向 |
| 背景 | **完全透明** | PNG-32 |
| 抗鋸齒 | **關閉** | 純硬邊像素 |

⚠️ 曾否決一個素材包的原因：原圖 64px 被放大到 231px（3.609 倍，非整數）→ 像素糊。**這條是紅線。**

---

## 2. 造型原則

### 2.1 比例
```
頭     : 1.0 份（約 14–16 px 高）
軀幹+腿 : 3.0 份（約 42–44 px）
────────────────────────
頭身比 ≈ 1 : 4 至 1 : 4.5
```

**要**：少年感、肩窄、四肢細長、頭部略大於寫實但不誇張
**不要**：1:2 的大頭娃娃（chibi / Q 版）、1:7 的成年寫實

### 2.2 造型語言
- **圓潤輪廓**：肩、膝、肘都用弧線，少用直角
- **簡化五官**：眼睛 2–4 px 深色點，可加 1px 高光；不畫鼻孔、嘴唇線
- **剪影優先**：純黑色剪影也要看得出是哪個職業（靠帽子、武器、披風形狀）
- **體積感**：左側光源，右側暗部；每個部件至少 3 個色階（亮 / 中 / 暗）

### 2.3 可讀性
- 在 **58px 高** 下必須一眼分辨 6 個職業
- 靠 **頭部造型 + 手持武器** 區分，唔靠顏色（顏色會撞）
- 外輪廓 **不要用純黑**（#000），用深冷色（例 #2a2333），避免死硬

---

## 3. 六個職業

| # | 職業 | 主特徵 | 武器 | 主色 | 副色 |
|---|---|---|---|---|---|
| 1 | 劍士 Swordsman | 全身板甲、尖頂頭盔、小披風 | 長劍 | 鋼藍 `#8fa6c4` | 深藍 `#2c3a52` |
| 2 | 戰士 Warrior | 赤裸上身／皮甲、粗臂、短髮辮 | 雙刃斧 | 麥膚 `#d9a173` | 赭紅 `#8a3a2e` |
| 3 | 弓手 Archer | 尖帽兜、斗篷、腰間箭袋 | 長弓 | 森林綠 `#5f8f52` | 淺褐 `#a8814e` |
| 4 | 獵人 Hunter | 皮兜帽、蒙面、輕甲 | 短刀 ×2 | 灰褐 `#7d7266` | 墨綠 `#3f5140` |
| 5 | 巫師 Wizard | 尖頂長帽、長袍、長白鬚或兜帽 | 法杖（頂端發光） | 紫 `#7a63b8` | 金 `#d8b45a` |
| 6 | 牧師 Healer | 白袍、肩披、光環／聖徽 | 權杖 | 象牙白 `#e6e2d4` | 淡青 `#7fc8c0` |

**武器要握在手上**（唔係旁邊浮著），並且唔可以超出 64×64 畫布。

---

## 4. 色盤

### 4.1 原則
- **中飽和**（S ≈ 55–75%）：唔要霓虹，唔要灰褐沉悶
- **暖光冷影**：亮部偏暖、暗部偏冷（暗部加藍）
- **每部件 3–5 階**

### 4.2 通用色階模板
```
亮部  = 主色 + 25% 白
中間  = 主色
暗部  = 主色 - 35% 明度 + 10% 藍
描邊  = 主色 - 60% 明度（唔用純黑）
```

### 4.3 膚色
```
亮 #f0c8a0 / 中 #d9a173 / 暗 #b07a52
```

---

## 5. 動畫需求

| 動作 | 幀數 | 備註 |
|---|---|---|
| idle 待機 | 4 | 上下浮動 1px、呼吸 |
| walk 行走 | 6 | 手臂反向擺、腳跟先落地 |
| attack 攻擊 | 6 | 蓄力 1 → 揮擊 2 → 收勢 2 → 回位 1 |
| hurt 受擊 | 3 | 後仰 1px、變暗一格 |
| death 死亡 | 5 | 向後倒、淡出 |

**全部同一畫布、同一腳底位置**，否則播放時會跳。

---

## 6. 交付格式（三選一，越前越理想）

### A. 逐幀獨立 PNG（最好整合）
```
<job>/idle/idle_0.png ~ idle_3.png
<job>/walk/walk_0.png ~ walk_5.png
<job>/attack/attack_0.png ~ attack_5.png
<job>/hurt/hurt_0.png ~ hurt_2.png
<job>/death/death_0.png ~ death_4.png
```

### B. 橫向 strip（每動作一條，64px 一格）
```
<job>_idle.png     (256 × 64)
<job>_walk.png     (384 × 64)
<job>_attack.png   (384 × 64)
<job>_hurt.png     (192 × 64)
<job>_death.png    (320 × 64)
```

### C. 單張總表（8 欄 × 若干行，每格 64px）
```
每行一個動作，格與格之間唔留空隙，背景透明
```

---

## 7. 負面清單（negative）

```
no chibi / no big-head
no anti-aliasing / no soft blur / no gradients
no outline in pure black
no neon / no oversaturated colors
no realistic proportions (no 1:7 adult)
no side-floating weapon
no background, no shadow on ground, no text
no extra limbs, no 4-frame inconsistent anchor
```

---

## 8. 英文 Prompt（可直接貼給繪圖模型）

```
A single 64x64 pixel-art character sprite sheet, side view, western medieval
fantasy adventurer, young teen body proportion (head-to-body 1:4, NOT chibi
big-head), rounded soft silhouette, simplified 2-4 px eyes, 3-tone shading
with warm light and cool blue shadow, medium saturation, dark cool outline
(not pure black), transparent background, hard pixel edges, no anti-aliasing.

Style reference: Stardew Valley + Moonlighter + Octopath Traveler sprite
density. Friendly and heroic, readable at 58 pixel display height.

Character: [SWORDSMAN | WARRIOR | ARCHER | HUNTER | WIZARD | HEALER]
Weapon held in hand, must fit inside the 64x64 canvas, feet touching row 59.

Row 1: idle, 4 frames
Row 2: walk cycle, 6 frames
Row 3: attack, 6 frames
Row 4: hurt, 3 frames
Row 5: death, 5 frames

Consistent 64x64 grid, consistent foot position across all frames,
transparent background, no ground shadow, no text, no labels.
```

---

## 9. 仍未定的一件事（交稿前請先決定）

**「可愛」的程度**有兩種解法，會導出完全不同的成品：

| 取向 | 頭身比 | 眼 | 感覺 |
|---|---|---|---|
| **A. 圓潤少年**（我建議） | 1 : 4.5 | 2–4px 深點 + 高光 | 親和、英氣、唔幼稚 |
| **B. 半 Q 版** | 1 : 3.5 | 3–5px 大眼 | 更討小學生喜歡，但偏幼稚 |

目前專案用的是「半寫實」（約 1:4.5，但造型偏硬），**兩邊都不是**。

---

## 10. 驗收標準

1. 縮到 **58px 高**看，仍然分辨得出 6 個職業
2. 剪影填黑，仍然分辨得出
3. 六個角色的**腳底在同一水平線**
4. 任何兩幀重疊，**頭部高度差 ≤ 1px**（否則播放會抽搐）
5. 放大 400% 看，**相鄰像素邊緣是硬的，沒有漸層灰**
