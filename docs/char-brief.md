# 角色設計規格書（可直接交給另一個 AI）

這份文件是給「負責畫角色」的 AI 看的。**它不需要看我們的程式碼**，只看這份就夠。

---

## 0. 一句話總結

> 畫 **6 個奇幻職業的像素角色**，側視圖（side view），少年身形（頭身比約 1:4），
> 原生 64×64 像素，中飽和色盤，乾淨硬邊，腳踩實地面。
> 用途：俯視角倖存者類遊戲，角色在畫面上只有 **56–58 px 高**。

---

## 1. 硬性規格（不可違反）

| 項目 | 規定 |
|---|---|
| 單幀畫布 | **64 × 64 px**，透明背景 |
| 角色高度 | **56–58 px**（佔畫布高度 88–90%） |
| 腳底位置 | 第 **59–60** 行（底部留 4–5 px 空行） |
| 水平位置 | 角色水平置中於第 32 欄 |
| 朝向 | **側視圖，面向右**（程式會左右翻轉） |
| 抗鋸齒 | **禁止**。必須是硬像素邊，無模糊、無漸層、無柔邊 |
| 縮放 | 只允許整數倍（64 / 32 / 16）。**禁止 3.6× 這類非整數** |
| 描邊 | 外輪廓 1 px，用**該部位自己的暗色**（例如鎧甲用深藍灰 #2a3444），**不要純黑 #000** |
| 色數 | 每角色 12–16 色（包含 3–4 段明暗） |
| 光源 | 左上方，統一 |

---

## 2. 比例規則（最重要，這裡最容易做錯）

頭身比 **1 : 4**（少年身形）。

以 56 px 高的角色換算：

```
頭（含頭髮）    12–14 px    ← 佔全高 22–25%
頸              1–2 px
上身（胸到腰）  16–18 px
下身（腰到腳）  22–24 px
```

**禁止的比例：**
- ❌ 頭佔全高 40% 以上（Q 版 / 大頭娃娃）
- ❌ 頭比肩膊闊
- ❌ 腿短於上身（會變成矮胖）

---

## 3. 風格方向

**「親切的半寫實」**（friendly semi-realistic）。

判斷標準：
- 遠看（56 px）**剪影要一眼分得出是哪個職業**
- 近看細節簡化但正確：有腰、有膝、有腳踝，不是一塊布
- 五官簡化：眼睛可以是 1–2 個深色像素點，**不要大眼水汪汪**
- 輪廓圓潤但結構清楚，不要尖銳稜角

**要避免的兩種極端：**

| ❌ 太可愛 | ❌ 太寫實 |
|---|---|
| 大頭、大眼睛、短手短腳 | 肌肉陰影、大量細節、暗沉色 |
| 粉色霓虹色 | 灰褐土色、全畫面看不清 |

**中飽和色盤參考**（從這裡選，不要用純色）：
```
紅 #b8433c    橙 #d08040    金 #d9a84e
綠 #4f9b52    青 #3f9aa0    藍 #4472b8
紫 #7b4fa8    棕 #8a6240    肉 #e0b088
鐵灰 #8f96a3  深藍灰 #2a3444  骨白 #e8e2d0
```

---

## 4. 六個職業的具體設計

每一個都要有**一眼可辨**的特徵。以下「關鍵特徵」是必須存在的。

### 1. 劍士 Swordsman
- 單手直劍（劍身 20–24 px 長），右手持
- 左手圓盾（直徑 10–12 px）
- 中甲：胸甲 + 護肩 + 護脛，頭盔露臉或不戴頭盔
- 關鍵特徵：**劍 + 盾同時可見**
- 主色：藍灰 + 鋼銀

### 2. 戰士 Warrior
- 雙手巨斧或雙手巨劍（武器 26–30 px）
- 重甲：厚肩甲、腰甲片
- **沒有盾**（與劍士的區別）
- 體型可比劍士壯 1–2 px
- 關鍵特徵：**武器比身體闊 / 雙手握持**
- 主色：鐵灰 + 暗紅

### 3. 弓手 Archer
- 長弓（高 20–24 px），左手持弓、右手拉弦
- 背後箭袋（露出 3–4 支箭羽）
- 皮甲 + 短披風
- 關鍵特徵：**弓的弧形剪影**
- 主色：森林綠 + 棕

### 4. 獵人 Hunter
- 短刃或投擲匕首（不要弓，與弓手區別）
- 深色兜帽 + 半臉面罩
- 腰間小包 / 繩索
- 身手輕快，體型最瘦
- 關鍵特徵：**兜帽輪廓 + 無大型武器**
- 主色：墨綠 + 深紫

### 5. 巫師 Wizard
- 長法杖（高 30–34 px，頂端有寶石或水晶）
- 長袍（下擺到腳踝，蓋住腳）
- 尖頂帽
- 關鍵特徵：**尖帽 + 長袍 + 法杖**
- 主色：深藍 / 紫 + 金色鑲邊

### 6. 牧師 Healer
- 權杖（頂端是十字或聖徽，不是寶石）
- 白袍 + 兜帽
- 腰帶上有小藥瓶或聖書
- 關鍵特徵：**白色系 + 十字/聖徽**
- 主色：骨白 + 金 + 淡青

---

## 5. 動畫清單

每個職業都要出這 5 組。全部**側視圖**。

| 動作 | 幀數 | 要求 |
|---|---|---|
| **idle** 待機 | 4 | 呼吸起伏 1 px，武器/袍擺極輕微晃動 |
| **walk** 行走 | 6 | 完整步循環；前後腳交替，手臂反向擺；**腳底不離地** |
| **attack** 攻擊 | 6 | 蓄力(2) → 揮出(2) → 收勢(2)；武器有清晰的運動弧線 |
| **hurt** 受擊 | 3 | 身體後仰 2 px、頭微縮、表情或姿態受挫 |
| **death** 死亡 | 5 | 跪倒 → 側倒 → 消失（最後一幀可留殘影） |

**行走循環細節**（最容易做壞，請特別注意）：
```
幀1 中立（雙腳併攏）
幀2 左腳前、右腳後、身體下沉 1px
幀3 中立（過渡）
幀4 右腳前、左腳後、身體下沉 1px
幀5 中立（過渡）
幀6 回到幀1
```

**禁止的做法：**
- ❌ 只移動 1 px 當作「走」，看起來像抽筋
- ❌ 把同一張圖左右翻轉當成兩幀（會變成左右腳同動）
- ❌ 走路時腳離地（遊戲裡會看起來在飄）

---

## 6. 交付格式

每個職業兩張圖：

```
1) <job>_sheet.png        ← 全部動畫排成一條橫列
                              寬 = 64 × 總幀數(24)，高 = 64
                              順序：idle(4) walk(6) attack(6) hurt(3) death(5)
2) <job>_preview.png      ← 放大 4 倍預覽（方便肉眼檢查），背景放中灰色
```

或者直接給 5 張獨立 strip：
```
<job>_idle.png     (64 × 4 × 64)
<job>_walk.png     (64 × 6 × 64)
<job>_attack.png   (64 × 6 × 64)
<job>_hurt.png     (64 × 3 × 64)
<job>_death.png    (64 × 5 × 64)
```

**PNG，透明背景，不要置中留白以外的任何東西。**

---

## 7. 給 AI 的生成提示（可直接貼）

```
Create 6 pixel-art fantasy character sprite sheets.

STYLE: friendly semi-realistic pixel art, side view, facing right.
PROPORTION: 1:4 head-to-body ratio (teenager, NOT chibi, NOT big-head).
CANVAS: 64x64 px per frame, transparent background, character 56-58px tall,
feet resting at row 59-60, horizontally centered at column 32.
PIXELS: hard edges only, no anti-aliasing, no gradients, no blur.
1px outline using a darker shade of each material (never pure black).
Source light from upper-left. 12-16 colors per character.

PALETTE: medium saturation. NOT neon, NOT muddy brown-grey.
Use: #b8433c #d08040 #d9a84e #4f9b52 #3f9aa0 #4472b8 #7b4fa8
     #8a6240 #e0b088 #8f96a3 #2a3444 #e8e2d0

ANIMATIONS per character (side view, left-to-right in one strip):
idle 4 frames, walk 6 frames (full gait cycle, feet stay on ground),
attack 6 frames, hurt 3 frames, death 5 frames.

CHARACTERS (must be visually distinct at 56px silhouette):
1 swordsman - one-handed sword + round shield, medium armour, blue-grey/steel
2 warrior   - two-handed axe or greatsword, heavy armour, NO shield, iron/red
3 archer    - longbow held up, quiver of arrows on back, leather, forest green
4 hunter    - dark hood + face mask, short dagger, light build, moss green/purple
5 wizard    - tall staff with gem, long robe covering feet, pointed hat, blue/purple+gold
6 healer    - staff with cross emblem, white hooded robe, potions at belt, bone white/gold

DO NOT: chibi proportions, big anime eyes, 2px black outlines, neon colors,
non-integer scaling, floating feet, front view, 8-direction sheets.
```

---

## 8. 交回來之後我（程式方）會做的事

1. 檢查每張 strip 的寬高是否 **64 × 幀數**
2. 檢查腳底是否在第 59–60 行（不是就自動對齊）
3. 建立 Phaser 動畫：`idle / run / atk1 / hit / death`
4. 場上以 **0.9 倍**顯示（≈ 58 px 高）
5. 左右移動時自動翻轉

**所以只要尺寸和腳底對，其他我會自動接上。**
