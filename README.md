# 倖存者 · Learn Survivor

一隻可以玩得完嘅「倖存者類」網頁遊戲骨架。研究 <https://rosurvivor.com/> 之後，用同一套做法（Phaser 3 + 自動攻擊 + 升級三選一）重寫一個乾淨版本，方便你日後改成教學遊戲。

**現在已經係完成、可以玩嘅遊戲**：6 個職業、61 個技能（三層技能樹）、8 種怪、3 隻王、升級三選一、**像素風**、香港小學數學題庫（78 題 / 18 個學習單位）、**錯題簿 + 間隔重複**、學習報告、死亡／勝利結算、最佳紀錄存檔、手機虛擬搖桿。

---

## 一、怎樣開

**雙擊 `start.bat`。**

它會開一個本機伺服器並自動開瀏覽器。玩完按 `Ctrl+C` 或直接關視窗。

> 唔可以就咁雙擊 `index.html`。瀏覽器基於安全理由，唔准 `file://` 載入 ES module，一定要經過 http。
>
> 如果你部機冇 Python，`start.bat` 會自動改用 Node（`serve.js`）。兩樣都冇就裝是但一樣。

---

## 二、檔案地圖

```
index.html            ← 介面外觀（HUD、血條、按鈕、搖桿）全部在 <style> 裡
start.bat             ← 一鍵啟動
serve.js              ← 冇 Python 時用的備用伺服器
assets/phaser.min.js  ← Phaser 3 引擎（本機檔，唔需要上網）

src/main.js           ← 遊戲設定 + 註冊場景
src/save.js           ← 最佳紀錄（localStorage）

src/data/config.js    ← ★ 所有數值：時間、難度、成長曲線、顏色
src/data/jobs.js      ← ★ 六個職業（血／攻／速／範圍／起始技能／可選技能池）
src/data/skills.js    ← ★ 技能：效果 + 傷害公式
src/data/enemies.js   ← ★ 怪物（血／攻／速／經驗／體型／顏色）
src/data/waves.js     ← ★ 幾時出咩怪、幾時出王
src/data/questions.js ← ★★★ 數學題庫（加題目就改這個檔案）

src/scenes/           ← 每個畫面一個檔案
  BootScene           建圖 + 生成貼圖
  TitleScene          主標題
  SelectScene         揀職業（6 格）
  ReportScene         學習報告（掌握度 / 錯題簿 / 換學生）
  GameScene           主戰場（核心都喺度）
  LevelUpScene        升級三選一
  QuizScene           知識補給（答題）
  PauseScene          暫停
  ResultScene         結算

src/systems/art.js    ← 美術總入口（★ 換真圖就改這裡）
src/systems/pixel.js  ← 用程式畫像素圖（⚔ 六職業 / 怪物 / 道具都在此畫）
src/systems/learning.js ← ★★ 錯題簿 + 間隔重複（Leitner 盒子）
src/systems/spawner.js← 出怪節奏
src/ui/hud.js         ← 血條 / 計時 / 擊殺 / 技能格
src/ui/stick.js       ← 手機虛擬搖桿
src/ui/widgets.js     ← 按鈕、文字樣式、置中 helper

docs/學習融合設計.md   ← ★ 怎樣把數學真正變成遊戲機制（五種方案）
```

**改完任何檔案 → 按 `Ctrl+Shift+R` 強制重新載入**（普通 F5 可能用快取）。

---

## 三、最常改的 5 個地方

### 1. 遊戲太難／太易

`src/data/config.js`：

| 參數 | 現在 | 意思 |
|---|---|---|
| `RUN.duration` | `300` | 撐幾多秒就贏。想 3 分鐘改成 `180` |
| `RUN.hpPerMin` | `0.60` | 每過一分鐘怪血量 +60%。**最影響難度**，調低到 `0.35` 會易好多 |
| `RUN.atkPerMin` | `0.28` | 每分鐘怪攻擊 +28% |
| `RUN.bossAt` | `[60,150,240]` | 第幾秒出王 |
| `RUN.maxEnemies` | `220` | 場上怪物上限。手機卡就調到 `120` |
| `PLAYER.invuln` | `700` | 受傷後無敵毫秒。調到 `1200` 會仁慈好多 |
| `PLAYER.pickup` | `74` | 吸經驗範圍。小朋友玩就調到 `120` |
| `XP.growth` | `1.26` | 升級需求成長。調到 `1.12` 會升級快好多 |

### 2. 職業太強／太弱

`src/data/jobs.js`，每個職業有 `hp / atk / speed / range / cd`。`pool` 是它可以抽到的技能。

### 3. 技能傷害

`src/data/skills.js`，傷害倍率寫在每個技能的 `cast` 裡，例如：

```js
slash: {
  ..., cd: 600,
  cast: (s, lv) => s.meleeArc({
    range: 84 + 6 * lv, arc: 1.75, knock: 70,
    dmg: s.atkPower() * (1 + 0.22 * lv),   // ← 改 0.22 就變強
  }),
},
```

`s.atkPower()` = 目前攻擊力（已計入所有加成）。`0.22 * lv` 就是「每級 +22%」。`cd` 是冷卻毫秒，改細就出招更密。

### 4. 怪物

`src/data/enemies.js` — 每隻怪的 `hp / atk / speed / xp / r / color`。改 `color` 就即刻換色，因為圖是程式畫的。

### 5. 出生節奏

`src/data/waves.js` — 一個時間表，例如：

```js
{ t: 0,  rate: 1.1, mobs: ['blob'] },
{ t: 45, rate: 1.6, mobs: ['blob', 'bat'] },
```

`t` = 第幾秒開始用這一行，`rate` = 每秒出幾隻，`mobs` = 出邊幾種。

---

## 四、換成你自己的美術圖

現在所有圖都是程式即場畫的（所以零圖檔都跑得）：

- `src/systems/pixel.js` 是「像素畫筆」：一格一筆、固定色階、斜俯視打光，畫出 2.5D 斜俯視的體積感
- `src/systems/art.js` 是總管：決定要畫哪幾張、要不要用真圖蓋過去

想用真圖：

1. 把 PNG 放入 `assets/sprites/`
2. 打開 `src/systems/art.js`，在最上面的 `SPRITE_FILES` 加一行：

```js
export const SPRITE_FILES = {
  'p_warrior': 'assets/sprites/hero_knight.png',
  'p_wizard':  'assets/sprites/hero_mage.png',
};
```

3. 重新載入。程式見到有真圖就唔會再畫。

可用鍵名：

| 鍵名 | 用在哪 |
|---|---|
| `p_swordsman` `p_warrior` `p_archer` `p_hunter` `p_wizard` `p_healer` | 六個職業的玩家 |
| `e_<怪物id>` | 每隻怪，例如 `e_blob`、`e_bat`、`e_king`（id 見 `enemies.js`） |
| `gem` `heart` `star` | 經驗寶石 / 回血 / 答題獎勵 |
| `shot_arrow` `shot_lance` `shot_spear` `shot_orb` `shot_holy` | 五種投射物 |
| `fx_ring` `fx_pie` `fx_spark` | 衝擊環 / 扇形斬擊 / 命中火花 |

> 想有動畫（spritesheet），要在 `BootScene.js` 的 `preload()` 用 `this.load.spritesheet(...)`，再在 `GameScene` 用 `sprite.play('walk')`。這部分要少少程式知識，我可以幫你寫。

### 走路動畫是自動補的（重要）

現時每張角色圖都會自動多生一張 `_w` 幀（`p_archer` → `p_archer_w`）：

- **人形**（鍵名 `p_` 開頭）→ 上身抬高 1px、兩腿左右錯開 = 一步
- **非人形**（史萊姆、蝠、骨）→ 壓扁 5% = 彈一下

好處是換任何圖都自動有動畫；缺點是它只是硬切比例，不是真的逐幀。

**換成真 spritesheet 時，記得把 `src/systems/pixel.js` 最下面的 `WALK_AUTO` 改成 `false`**，否則它會在你的圖上硬切腿。

另外「出招」不是換圖，是全自動的壓扁拉伸（`GameScene.strike()`：scale 1.14 / 0.88，70ms 來回），所以不會影響碰撞。

---

## 四之二、挑選角色風格（4 個候選）

現在的角色有 **4 個不同版本**，不是換顏色，是**頭身比例真的不同**：

| 代號 | 名稱 | 頭高 / 身高 | 特點 |
|---|---|---|---|
| `s1` | 三頭身 Q 版 | 8 / 6 | 頭身平衡，層次最豐富，無粗黑邊 |
| `s2` | 五頭身冒險者 | 7 / 8 | 小頭長腿窄身，最似正統像素 RPG |
| `s3` | 繪本柔光 | 8 / 6 | 圓頭圓身、低飽和，最温柔 |
| `s4` | 硬派闊肩 | 7 / 7 | 窄頭闊膊、2px 粗黑邊 |

### 怎樣選

開瀏覽器去：

```
http://localhost:8123/styles.html
```

（`start.bat` 開著的時候，把上面那條網址貼到瀏覽器就可以。或者直接雙擊專案資料夾裡的 `styles.html` 不行 —— 要用 localhost 那條。）

每格會動，點「用這個」就會記住你的選擇（存在瀏覽器），開遊戲就會套用。

### 想固定一個（不需要讓學生自己選）

打開 `src/systems/pixel.js`，第 3 行附近找：

```js
const SAVED_STYLE = (() => { try { return localStorage.getItem('heroStyle'); } catch (e) { return null; } })();
let HERO_STYLE = HERO_STYLES[SAVED_STYLE] ? SAVED_STYLE : 's1';
```

把最後的 `'s1'` 改成你要的（`'s1'` / `'s2'` / `'s3'` / `'s4'`），學生就改不動了。

### 想改比例

同一個檔案的 `HERO_STYLES`：

```js
s2: { headH: 7, bodyH: 8, legH: 6, headW: 10, bodyW: 11, ... }
```

- `headH` 頭部行數、`bodyH` 身體行數、`legH` 腿行數（三個加起來要 ≤ 22，否則帽子會被切）
- `headW` / `bodyW` 頭寬 / 身寬（格數，畫布固定 24 格寬）

### 武器的位置

武器不是寫死座標，是 `weapon(g, kind, wx, by, bh)` —— `wx` 是「身體右邊外一格」，所以改身體寬度時武器會自己跟著走，不會插進身體裡。

---

## 五、五張科目地圖 + 題庫（Google Sheet）

### 流程

```
開始遊戲 → 選科目地圖（5 張）→ 選職業（6 個，自由選）→ 玩
```

**職業同科目冇綁定**：去數學圖都可以做劍士。

| 地圖 | 科目 | 題庫 key | 地面色 |
|---|---|---|---|
| 墨林 | 中文科 | `chi` | 竹綠 |
| 字塔 | 英文科 | `eng` | 石板藍 |
| 晶格荒原 | 數學科 | `mat` | 晶藍 |
| 熔岩實驗室 | 科學科 | `sci` | 岩褐 |
| 古城遺跡 | 人文科 | `hum` | 沙金 |

改地圖名稱、顏色、簡介：`src/data/maps.js`（五段，一改即見）。

### 題庫放 Google Sheet（建議）

1. 開一個 Google Sheet，**每科一個工作表**，tab 名要完全一樣：
   `中文`　`英文`　`數學`　`科學`　`人文`
2. 每個 tab 第一行是欄位（同 tug_hero 一模一樣）：

   | 課題 | 題目 | 正確答案 | 錯答1 | 錯答2 | 錯答3 | 解釋(可留空) |
   |---|---|---|---|---|---|---|
   | 4N1 | 23 × 14 = ? | 322 | 272 | 282 | 312 | 直式計算 |

3. 檔案 → 共用 → **知道連結的任何人（檢視者）**
4. 打開 **`bank.html`**（遊戲資料夾內的那個檔，用同一條網址開：
   `http://localhost:8123/bank.html`）→ 貼上 Sheet 網址 → 按「測試載入」
   → 見到五個分頁都有題數 → 按「儲存」
5. 回遊戲按 F5 即可。

> **不需要再改 `src/systems/bank.js`。** Sheet ID 會存在瀏覽器（localStorage），
> 所以同一部機同一瀏覽器一直有效；換機就重新在 `bank.html` 貼一次。
>
> `bank.html` 上有「下載範本 CSV」，用 Google Sheet 的「檔案 → 匯入」上傳即可開始填。

連不上時的行為：

- 某科失敗 → **只影響該科**，其餘照用 Sheet，失敗的那科用內建本機題庫
- 全部失敗 → 五科全部用本機題庫，**不會白畫面**
- 原因會直接顯示在 `bank.html`（HTTP 403 = 權限未開；404 = 網址錯）

> 注意：連結可讀的 Sheet 就是公開的。唔好放學生姓名。

### 不用 Google Sheet（完全離線）

把題目直接寫進 `src/data/questions.js`（數學）或 `src/data/bank/seeds.js`（其餘四科）。
`bank.html` 按「清除」就會返回這兩個檔的內容。

### 本機題庫（離線備份）

| 檔案 | 內容 |
|---|---|
| `src/data/questions.js` | 數學 78 題（原有） |
| `src/data/bank/seeds.js` | 中文／英文／科學／人文 各 10 題（示範用，請自行增補） |

Excel 保護格式：分數寫 `="9/4"`，程式會自動拆返開。

### 學習報告會分科

學習報告頁右上角有五個科目按鈕，切換就睇該科的掌握度同錯題。

---

`src/data/questions.js` 開頭就是對照表：

```js
export const QUIZ_EVERY = 2;      // 每升 2 級彈一題
export const QUIZ_SECONDS = 20;   // 每題作答時間（秒）

export const UNITS = {
  addsub:   '加減法',
  multdiv:  '乘除法',
  fraction: '分數',
  // …共 18 個學習單位
};
```

加一條題目就是抄一行：

```js
{ id: 'p4_mul_01', unit: 'p4_mul', lv: 2,
  q: '8 × 7 = ?', a: ['54', '56', '63', '48'], k: 1,
  why: '8×7=56。54 係把乘號當加號嘅混淆；63 係 9×7；48 係 6×8。' },
```

| 欄位 | 意思 |
|---|---|
| `id` | 全檔唯一，系統靠它記錄你邊題答錯（**一定要改**，唔可以重複） |
| `unit` | 屬於邊個學習單位（報告會自動按它統計掌握度） |
| `lv` | 難度 1=易 2=中 3=難 |
| `q` | 題目文字 |
| `a` | 選項陣列（3–4 個都支援，按鈕會自動排位） |
| `k` | 正確答案在 `a` 之中的位置（0 = 第一個） |
| `why` | 答完之後顯示的解釋（可以刪，唔會報錯） |

**加新學習單位**：在 `UNITS` 加一行 `'ratio': '比和比例',`，
然後題目的 `unit` 用這個 key，報告就會自動多一行掌握度。

**想換科目**（常識 / 中文 / 英文）：把 `UNITS` 同 `QUESTIONS` 整段換走就可以，
系統只認 `unit` / `lv` / `k`，唔理內容。

---

## 五之三、錯題簿與學習報告

`src/systems/learning.js` 用 **Leitner 盒子（間隔重複）**：

- 每條題目有一個 box 0–4。
- **答對 → box +1**（下次唔會問得咁密）。
- **答錯 → box 回 0**（短期內一定會再見到它）。
- 出題時優先抽「夠期要複習」的題目，box 越細越先出。
- 資料存在 localStorage，**每個學生分開一份**。

主選單 → **學習報告** 可以看到：
- 各單元掌握度（由弱到強，有彩色進度條）
- 錯題簿（題目、答案、錯了幾次）
- **換學生**（全班可以共用一部機，各自有紀錄）
- **複製報告** → 一鍵貼去 Word / 電郵 / Classroom

現在的行為：**答對 → 回血 + 攻擊加成**；答錯 / 超時 → 冇獎勵，**唔會扣血**
（小學生遊戲唔應該罰）。想改成「答錯扣血」或「答對才有下一關」，
改 `QuizScene.js` 的 `answer(i)` 那一段（約 20 行，有註解）。

---

## 六、加新技能

### 技能樹的結構

每個職業 **9 個技能**，分三層（`tier`），上層要靠下層「練夠」才會出現：

```
T1 起手技（4 個，開局就有 1 個）
 └─ T2（3 個，要前置技到 Lv2～3）
     └─ T3 終極技（2 個，要對應的 T2 到 Lv1）
```

三個欄位控制這件事：

| 欄位 | 意思 |
|---|---|
| `job: 'wizard'` | 只有這個職業抽得到 |
| `tier: 1 / 2 / 3` | 層級；T3 是終極技 |
| `req: { key: 'bolt', lv: 3 }` | 前置：`bolt` 要練到 3 級，這個技才會出現在抽卡池 |

抽卡權重在 `src/data/skills.js` 最尾的 `rollChoices()`：T3 一解鎖就**保證出現一張**，然後保證**至少 2 張本職卡**，其餘才隨機。

實測（模擬 200 局 × 30 級）：T2 解鎖率 99–100%、T3 61–97%。即是**一局內不可能全部練滿**，這是故意的 —— 有取捨才會有「下一局試另一個流派」。

### 動手加一個

1. 在 `src/data/skills.js` 加一個 entry（抄一個最似的再改）：

```js
laser: {
  name: '光束', icon: '🔆', kind: 'active', max: 5, cd: 900,
  desc: lv => `貫穿光束　傷害 ${Math.round((1.4 + 0.35 * lv) * 100)}%`,
  cast: (s, lv) => {
    const t = s.nearestEnemy();
    if (!t) return;
    s.fireShot({
      angle: Math.atan2(t.y - s.player.y, t.x - s.player.x),
      speed: 900, tex: 'shot_orb', pierce: 2,
      dmg: s.atkPower() * (1.4 + 0.35 * lv),
    });
  },
},
```

2. 在 `src/data/jobs.js` 把 `laser` 加入某個職業的 `pool`。

可用的 `scene.` 幫手（都在 `GameScene.js`）：

| 方法 | 做甚麼 |
|---|---|
| `scene.nearestEnemy(maxR)` | 找最近的怪 |
| `scene.aimAngle()` | 自動瞄準最近敵人的角度 |
| `scene.fireShot({angle, dmg, speed, tex, pierce, scale, tint})` | 射一發 |
| `scene.meleeArc({range, arc, dmg, knock, tint})` | 面前扇形斬 |
| `scene.blast({x, y, radius, dmg, knock, slow})` | 範圍爆炸（可加減速） |
| `scene.spark(x, y, tint)` | 命中火花 |
| `scene.atkPower()` | 目前攻擊力（已計入所有加成） |
| `scene.player` / `scene.mods` | 玩家 sprite / 加成值 |
| `scene.nearestEnemyFrom(x, y, maxR, exclude)` | 由某點找最近敵人（連鎖／追擊技要用） |
| `scene.heal(0.15)` | 回復 15% 最大 HP |
| `scene.buffStat('def', 0.4, 5000)` | 5 秒內減傷 40%（可 `atk` / `spd`） |

特效（`scene.fx.` 開頭，全部零圖檔、程式繪製）：

| 方法 | 做甚麼 |
|---|---|
| `fx.slash(x, y, angle, range, tint)` | 弧型斬痕 |
| `fx.ring(x, y, radius, tint)` | 擴散光環 |
| `fx.pillar(x, y, tint, scale)` | 从天而降的光柱（大招用） |
| `fx.beam(x, y, angle, len, tint)` | 直線光束 |
| `fx.aura(target, radius, tint)` | 在目標身周閃一圈 |
| `fx.decal(x, y, radius, tint)` | 地面印記（尾獸／陷阱區用） |
| `fx.burst(x, y, n, tint)` / `fx.chips(x, y, n, tint)` | 爆火花／碎屑 |

`kind` 只有兩個值：`'active'`（自動按 cd 施放，要寫 `cast`）或 `'passive'`（只改數值，要寫 `add`）。passive 的例子：

```js
might: {
  name: '力量', icon: '⚔', kind: 'passive', max: 5,
  desc: lv => `攻擊力 +${10 * lv}%`,
  add: (m, lv) => { m.atkPct += 0.10 * lv; },
},
```

`m` 是加成表，可改的欄位：`atkPct / hpPct / spdPct / cdPct / defPct / pickPct / regen`。

---

## 七、版面 / 手機

遊戲用 `Phaser.Scale.RESIZE`：canvas 貼滿整個視窗，HUD 用 CSS 百分比排位，所以**任何尺寸都自動適應**，唔需要調任何數值。

- 橫向（電腦、平板）：正常
- 直向（手機）：一樣玩得，但視野較窄，建議在 `GameScene.fitCamera()` 調 `setZoom` 下限
- 觸控：`src/ui/stick.js` 會在觸控裝置自動出現虛擬搖桿（電腦上唔會出現）

想改 HUD 外觀 → `index.html` 最上面 `<style>` 那一段，全部有註解。想改顏色 → 同一個檔案裡的 `#hud .bar`、`#hud .chip`。

---

## 八、已知限制（誠實講）

1. **美術是程式畫的**，形狀簡單（圓身 + 眼 + 武器記號）。看得出是「可以玩的樣子」，但唔係精緻美術。換 PNG 就會即刻提升，路已經留好。
2. **冇音效**。要加就在 `BootScene` 用 `this.load.audio`，再在 `GameScene` 的 `fireShot` / `killEnemy` 裡 `this.sound.play(...)`。
3. **冇手機實機測試過**。虛擬搖桿的邏輯寫好了，但只驗證過桌面（觸控元素在桌面上不會出現）。上手機前要試一次。
4. **數值平衡只做過粗調**：電腦自動跑（原地站＋繞圈）在 60 秒前滿血、136 秒左右死。真人走位會撐得久些。想小學生玩得開心，建議先把 `PLAYER.invuln` 調到 `1200`、`PLAYER.pickup` 調到 `120`。
5. 沒有「進化」（兩個技能滿級合成新技能）這種後期深度內容，也沒有 meta 進度（永久升級解鎖）。這是這個類型遊戲的主要留客機制，但骨架沒有做——因為做到那步之前你會先想清楚教學內容要怎樣放。
6. 世界是 2800×2800 的平地，**沒有障礙物／地形**。
7. **技能圖示用 emoji**（🗡 ⚡ 🔥 👟）。零圖檔、跨平台，但 emoji 是真實照片式風格，跟像素畫放在一起會覺得「唔夾」。要換就在 `skills.js` 把 `icon` 改成 `:sword:` 之類的鍵，再在 `art.js` 畫一組像素小圖示。
8. **走路動畫是硬切比例，唔是真逐幀**（見第四章）。距離真正的像素動畫還差一組 spritesheet。
9. **地面會見到平鋪感**：`gnd_tile` 是 48×48 px 重複鋪滿 2800 px，細心看會看到格紋。要根本解決就要用多張不同花紋拼貼（tileset），而不是單一張 tile。

---

## 九、下一步建議（如果目標是教學遊戲）

按性價比排：

1. **換題目**：`src/data/questions.js` 加你課堂的題目，這是最低工作量、最高教學價值的一步。
2. **看設計文件**：`docs/學習融合設計.md` —— 裡面有五種把數學真正變成遊戲機制的方法（最深一層是「算式裂隙」：地面出現三個寫著數字的門，走對門清場、走錯門生怪）。
3. **換美術**：六個職業 + 幾隻怪換成 PNG（把檔案放入 `assets/sprites/`，在 `art.js` 加一行），觀感即時提升。
4. **把「殺怪」對應到知識**：見設計文件的模式 2–5，比「殺怪時彈題目」更融入。
4. 之後才考慮加音效、加地形、加進化。

---

## 十、學習 × 遊戲節奏的設計（這一版的重點）

### ★ 設計原則：學習歸學習，build 歸 build

之前試過三個版本，前兩個被推翻，記錄下來避免再犯：

| 版本 | 做法 | 為何放棄 |
|---|---|---|
| v1 | 每 2 級出一題 | 升級靠殺怪 → **打得越好出題越密**，最強的學生被罰得最重 |
| v2 | 每 45 秒定時出一題 | 定時打斷手感，答題變成一種「稅」 |
| v3 | 升級三張卡各配一條算式，答對邊張就升 2 級 | **奪走 build 選擇權** —— 玩家想揀「魔法彈」，卻因為「15 ÷ 5」算錯而被迫拿「疾行」，佢會覺得莫名奇妙。等於換掉了 survivor 的核心樂趣 |

**現行設計：三條完全獨立的通道，互不干擾。**

1. **升級三選一 —— 純獎勵，永遠自由揀**（`LevelUpScene.js` 的 `this.mode = 'plain'`）。不會突然變成一道題。
2. **地圖裂隙 —— 學生自己決定何時答題**（`src/systems/learning.js`）。走過去、自己按、自己揀難度。答對 → 全場傷害 + 無敵；答錯 → 冇懲罰，只記錄。
3. **熟練度 → 解鎖技能樹「世代」**。同一學習單位累計答對 6 次 = Tier 2、14 次 = Tier 3。
   **答得多 → 技能樹開得更深**，這是唯一的「學習→戰力」通道，而且係「開啟新可能」而唔係「加數值」。

### 1. 升級時的答案卡已取消

`LevelUpScene.js` 內 `const sums = null; const word = null;` —— 保留是因為下面 `card()` 仍然讀它們，但永遠 `null`，所以升級畫面永遠是「選一個強化」。

想恢復舊版（技能卡配算式）就把那兩行改成原本的 `threeSums()` / `wordChallenge()` —— 相關函數仍在檔案內（現時是死碼），沒有刪。

### 2. 熟練度分級（技能樹世代）

```
src/data/config.js
QUIZ: {
  tier2At: 6,     // 同一學習單位累計答對 6 次 → 解鎖 Tier 2 技能
  tier3At: 14,    // 累計 14 次 → 解鎖 Tier 3（終極技）
}
```

`GameScene.proficiencyTier()` 讀 `learning.js` 的 `stats()` 計出 1 / 2 / 3，再傳給 `rollChoices(job, owned, 3, tier)`。Tier 2/3 技能未達標前**不會出現在三選一**。

想令技能樹更快開：把 `tier2At` 調到 3。

### 3. 重洗券（學習 → 主導權）

答對 3 題 = 1 張重洗券。升級三張卡唔啱？按「↻ 重洗」換一批。

```
src/save.js
  awardAnswer()   // 每答對一題呼叫（GameScene.rewardControl）
  spendTicket()   // LevelUpScene.reroll()
```

**為甚麼是重洗而不是加攻擊力**：重洗 = 給你更多選擇（主導權）；加數值 = 數學好的學生永遠強，數學差的學生會學到「我唔掂」。重洗兩邊都贏。

### 3b. 答對的獎勵 = 控制權，不是數值

舊版：答對 → 回血 25% + 攻擊 +30%。這有個隱患 —— **數學差的孩子永遠弱**，會學到「我唔掂」。

現在：答對 → **無敵 3 秒 + 所有技能即刻冷卻完**。你不會變強，但你會**爽**，而且人人平等。

想改：`src/data/config.js` 的 `QUIZ.rewardInvuln`（現時 `3000` 毫秒），或 `GameScene.js` 的 `rewardControl()`。

### 4. 隱藏式動態難度（學生不會知道）

系統會看最近 8 題的對錯：

| 最近 8 題答對率 | 判定 | 影響 |
|---|---|---|
| ≥ 80% | 順手 | 怪物血量／攻擊 **上調 14%**、出題偏向深題 |
| 40%–80% | 正常 | 不變 |
| ≤ 40% | 吃力 | 怪物血量／攻擊 **下調 14%**、出題偏向淺題（`lv ≤ 2`） |

**畫面上完全不會顯示**，所以不會有羞辱感。

想改幅度：`src/data/config.js` 的 `DDA.pace`（現時 `0.14`，設 `0` 就完全關閉）。

### 5. 沒做的事（誠實講）

- 選項仍然是四選一。更理想的題型是可操作題（拖方塊到數線、切披薩、天平放砝碼），因為那樣才看得到「**佢點錯**」而不只是「錯」。成本高很多。
- 沒有排行榜、沒有班級共同目標、沒有金幣獎勵 —— 這三個都是刻意不做的（小四小五的分數差距會變成羞辱放大器；外在獎勵會擠走內在動機）。

### 6. 局後錯題回顧 + 存檔碼

**結果畫面**會顯示「本局答題 2 / 3」以及最多 4 條錯題（`✗ 7 × 8 = ?　你答 54，正確 56`）。
資料來自 `GameScene.runQuiz = { picked:[], tried, ok, wrong[] }`，經 `finish()` 傳去 `ResultScene`。

**存檔碼**（HUD 右上角 `⤴`）：把 `save.js` 的存摺壓成 \`LSP1.\<base64\>\`，抄去另一部機貼回即可還原。
沒有伺服器、沒有帳號、沒有學生個人資料 —— 所以沒有私隱風險，也符合學校「不外傳」的要求。

### 7. 地圖裂隙（三種模式，改一個字切換）

裂隙 = 地上隨機出現的裂縫。走過去、自己按 **E**（或手機點它）才出題。戰鬥永遠不會自己彈題。

開 `src/data/config.js`，找到 `export const FISSURE`，改 `mode`：

| mode | 行為 | 適合 |
|---|---|---|
| `'pressure'`（**現行**） | 裂隙 45 秒後枯萎。枯萎一次 → 「懈怠」+1 層，每層經驗 −4%（最多 5 層 = −20%）。**答對一題 −1 層** | 想要軟推力：不理它不會死，但升級會慢 |
| `'free'` | 裂隙永遠不枯萎 | 完全自願。怕死/怕計數的學生會全程繞路走 |
| `'off'` | 完全不生成裂隙 | 學習只剩熟練度 Tier + 重洗券 |

其他可調：

```js
FISSURE = {
  mode: 'pressure',
  count: 3,          // 場上同時幾條
  lifeSec: 45,       // pressure 模式：幾秒後枯萎
  respawnSec: 10,    // 枯萎後幾秒補一條
  spawnMin: 260,     // 生成距離玩家最少多遠（防止生成在腳下）
  witherXp: 0.04,    // 每層懈怠 −4% 經驗
  witherMax: 5,      // 最多 5 層
};
```

**為甚麼是 −經驗而不是扣血**：扣血會讓學生把「學習」和「受傷」綁在一起；−經驗只是「進度慢一點」，不會製造恐懼，也不會直接死。

**實作位置**：`src/systems/fissure.js`。要改裂縫貼圖，改 `makeTexture()` 內那條折線座標。

---

## 附：技術選擇的理由

- **Phaser 3 + 零 build step**：沒有 npm、沒有編譯。所有檔案都是純文字，改完存檔、重新載入即刻見效。對「唔想碰命令行」的人這是唯一穩妥的方案。
- **Vite 版本**（`npm install` + `npm run dev`）會有熱更新和更好的錯誤提示，但多一層可能壞掉的東西，所以沒有用。
- **資料與邏輯分離**：`src/data/` 全部是純數字和文字，`src/scenes/` 和 `src/systems/` 才是程式。調難度不需要讀程式碼。


## 十一、畫面對比度（為甚麼要調、在那裡調）

survivor 類遊戲最常犯的錯：**主角、怪物、背景三者對比不夠**，學生會找不到自己在哪。

| 症狀 | 改這裡 | 現值 |
|---|---|---|
| 怪物看不見 | `src/data/maps.js` 每張圖的 `foeTint`（接近白色＝不染色） | `0xeef9f1` 等 |
| 找不到自己 | `GameScene.create()` 的 `this.pRing`（金色光環），改半徑 26 或 `0.42` 透明度 | r=26, α=0.42 |
| 傷害數字太搶眼 | `GameScene.dmgNumber()` 的 `fontSize` / pool 上限 | `13px` / 26 個 |
| 首領認不出 | `src/systems/pixel.js` 的 `bossAura()` / `bossHalo()`（金環＋紅寶石） | 自動套用 |
| 雜物似桌腳 | `pr_pillar`（斷柱）、`pr_rubble`（倒柱）；權重見 `PROPS` | pillar 1 / rubble 2 |
| 開局太空 | `GameScene` 出場半徑 `view * 0.52`；密度見 `src/data/waves.js` | 0.52 |

**原則**：怪物要「亮」、主角要「有光環」、地面要「暗而低飽和」。三者唔可以同一個明度。

## 十二、地面材質（每張地圖不同的「地板」）

五張地圖的地面唔再係同一種噪點換色，而係各有材質：

| 地圖 | `theme.mat` | 畫法 |
|---|---|---|
| 墨林（中文） | `grass` | 直立草葉 + 受光尖端 |
| 字塔（英文） | `stone` | 兩層磚 + 交錯直縫 |
| 晶格荒原（數學） | `crystal` | 鋸齒晶面斜光 + 十字微光 |
| 熔岩實驗室（科學） | `lava` | 暗色裂縫 + 橙紅餘燼 |
| 古城遺跡（人文） | `sand` | 橫向沙紋 + 明暗粒 |

**改法**：想加第六科，喺 `src/data/maps.js` 抄一段地圖，`theme.mat` 揀現有五種之一；想自創材質就喺 `src/systems/pixel.js` 的 `groundTile()` 加一個 `if (mat === '...')` 分支（16×16 tile，圖案要四邊無縫）。改完 seed 不變的話，紋理每次開機都一樣。

## 十三、視覺層級（邊個應該最搶眼）

次序：**主角光環 > 怪物 > 掉落寶石 > 地面**。寶石已由亮青綠色（`0x4fe0c0` + 白點）改成暗翡翠（`0x2e8f78`、弱高光、`dropXp` 縮到 `0.8`），因為佢係地上配角，唔應該同怪物爭目光。

## 十三之二、文字解像度（點解咁清、點樣調）

成個 canvas 而家係「視窗 × DPR」渲染：畫面像素圖照舊最近鄰（保留像素風），但**文字跟足螢幕原生解像度**。

- 全部喺 `src/main.js`：`CrispText` 類（文字 resolution = DPR、線性取樣）已直接蓋過 Phaser 內建 `text` factory，**任何場景 `this.add.text()` 自動生效，唔使改場景**。
- `scale.mode` 改咗 `NONE` + `gameSize × DPR` + `scale.zoom = 1/DPR` + 每場景相機 `zoom × DPR`（`SceneManager.create` wrapper）。Phaser 3.90 的 ScaleManager 唔支援 `resolution`，呢個係手動 DPR 嘅做法。
- 想調上限：網址加 `?dpr=1.5`（或 `?dpr=1`）。未寫就自動用螢幕 DPR，上限 2。
- **實測效能**：220 隻（上限）滿場、DPR 2（2080×2094 buffer）⇒ **平均 1.2 ms/幀**（60 fps 預算 16.7 ms，即 7%）。所以沒需要自動降質，就算壞機都只需手動 `?dpr=1`。
- 唔好喺場景入面自己 `setZoom` 完唔理：`GameScene.fitCamera()` 計縮放時要除返 `DPR`（已做），第日加新場景跟住做就得。
## 八之三、復活挑戰（死亡時的救命題）

死亡時不會立即結束，而是彈出 5 條題目；**答對 3 條（過一半）就可以復活**，血量回到 45%，無敵 2.2 秒，並自動放一次清場衝擊波（避免一復活就再死）。

- 一局最多復活 **3 次**；用完後死亡就是真結束。
- 有「放棄，直接結束」按鈕 —— 不強迫學生答題。
- 復活用的題目**同樣寫入錯題簿**，所以答錯照樣會被排進複習。
- 全部參數在 `src/data/config.js` 的 `REVIVE`：
  - `max` 設 `0` = 完全關閉（變回一死即結束）
  - `need` = 每次幾多題
  - `hpPct` = 復活血量比例
- 檔案：`src/scenes/ReviveScene.js`；接線在 `GameScene.onDeath()` / `GameScene.reviveNow()`。

## 八之四、金色稀有卡

升級三選一有 **8%** 機率其中一張變成金色「★ 稀有」，選了就**直接升 2 級**（普通卡只升 1 級）。

- 判定在 `src/data/skills.js` 的 `rollChoices()` 最尾（`Math.random() < 0.08`）。
- 保底治療卡不會變金卡；已滿級的技能也不會。
- 想調機率：改那個 `0.08`。

## 八之五、★ UI 縮放必須用 uiScale()

所有 UI 場景（標題、選職業、升級卡、結算…）都要用：

```js
import { uiScale } from '../ui/widgets.js';
const S = uiScale(this);
```

**不要寫** `this.scale.width / 1280`。因為畫布是「視窗 × DPR」的物理像素，直接除會令整個 UI 放大 1.8 倍而爆出畫面。`uiScale()` 內部用 `canvas.clientWidth`（真正的 CSS 像素），所以永遠正確。

## 九、知識碎片 / 武器進化 / 怪物圖鑑

### 9.1 知識碎片（跨局永久升級）
- **賺取**：每局結算時 `擊殺數 ÷ 5` 塊。輸了的一局也照樣有。
- **花費**：主選單 →「碎片商店」
- **檔案**：`src/data/shop.js`
- **加新項目**：抄一個最像的，改 `name / desc / max / cost / apply`
- **★ 陷阱**：`apply(g, lv)` 只可以改 `g.base`（attack / hp / speed / regen）。
  如果你改 `g.mods`，`recomputeStats()` 每次升級都會重算並洗掉你的加成。

### 9.2 武器進化
- 基礎攻擊升到 **Lv4**，升級三選一就會出現進化版。
- 進化是「取代」而不是「疊加」：`replaces` 欄位會把舊技能從 `owned` 移除，
  所以攻擊方式整個換掉，玩家看得見成長。
- **檔案**：`src/data/skills.js` 裡的 `evoSlash / evoCrush / evoArrow / evoThrow / evoBolt / evoSmite`
- **加新的**：抄一個，改 `job`、`req`（前置技能與等級）、`replaces`、`cast`

### 9.3 怪物圖鑑
- 打過（生成過）的怪物會自動登記，未見過的顯示「?」。
- **入口**：主選單 →「怪物圖鑑」
- **檔案**：`src/data/bestiary.js`
- 每隻怪配一個香港小學常識科概念：

| 怪物 | 常識連結 |
|---|---|
| 布丁 | 生物的分類（黏菌） |
| 蝙蝠 | 回聲定位 |
| 芽怪 | 種子發芽三要素 |
| 甲蟲 | 外骨骼 |
| 鬼火 | 磷的冷光 |
| 螃蟹 | 脫殼生長 |
| 幽靈 | 科學探究（錯覺） |
| 大史萊姆 | 水的壓力 |
| 綠菌王 | 黴菌繁殖條件 |
| 霜后 | 水結冰膨脹 |
| 熔核 | 地球內部岩漿 |

- **加新的**：`fact`（一句事實，學生自己讀）+ `key`（概念名稱，老師對課程用）

### 9.4 職業進化（見第一章的職業樹）
- **檔案**：`src/data/classes.js`
- 改 `next` 一行就改「誰升級成誰」；改 `req` 就改晉升門檻。
- 原則：**基礎職業永遠抽不到上級職業的技能**，但升職後舊技能全部保留。

---

## 十、驗證紀錄（我做過哪些測試）

| 項目 | 結果 |
|---|---|
| 基礎職業抽 200 次 | 出現外職業技能：0 |
| 升職後抽 300 次 | 專屬技能 32%、舊技能 100%、外職業 0 |
| 六職業晉升 | 全部成功，專屬技能各自不同 |
| 武器進化門檻 | Lv3 不出現、Lv4 出現率 22% |
| 碎片商店 | 200→160 正確扣款；錢不夠會拒絕 |
| 商店加成 | 攻擊力 28 → 29.12（+4%） |
| 擊殺 47 → 碎片 | 9 塊 |
| 排行榜 | 按時間排、跨地圖分開計、同分看擊殺 |
| 成績卡 PNG | 1181 KB 有效 PNG |
| 全部場景 | 0 runtime errors |
## 九、八段職業生涯（每段一個獨有技能）

六個基礎職業，每條線 8 段，一局內就能一路升上去：

| 線 | 8 段 |
|---|---|
| 劍士 | 劍士 → 劍術師 → 遊俠劍客 → 劍豪 → 劍聖 → 御劍師 → 劍宗 → 劍仙 |
| 戰士 | 戰士 → 重甲兵 → 破陣軍 → 百夫長 → 狂戰士 → 戰將 → 戰王 → 戰神 |
| 弓箭手 | 弓箭手 → 神射手 → 遊獵者 → 鷹眼 → 破空射手 → 箭聖 → 落日手 → 射日者 |
| 獵人 | 獵人 → 捕獸師 → 獸語者 → 荒野領主 → 獸王 → 馴龍者 → 森羅之主 → 森林之神 |
| 巫師 | 巫師 → 咒術師 → 元素師 → 大法師 → 奧術領主 → 星辰術士 → 天啟者 → 時空之主 |
| 牧師 | 牧師 → 聖職者 → 驅魔師 → 祭司 → 聖者 → 主教 → 天使長 → 神諭者 |

**每次升職會給你三樣東西：**
1. 換稱號（HUD 上方會顯示「⚜ 晉升！劍聖」）
2. **免費送一個該段獨有的技能**（max:1，所以不會再被抽到升級卡）
3. 永久體質加成 + 角色染色（越後段越亮）

### 想改？

| 想改甚麼 | 改哪個檔 | 改哪一行 |
|---|---|---|
| 幾時升職 | src/data/classes.js | PROMOTE.劍士線 的 eq: R(level, time) |
| 升級成甚麼名字 | src/data/classes.js | 
ext: 'xxx' |
| 送甚麼技能 | src/data/classes.js | gift: 'sigXxx' |
| 技能本身的效果 | src/data/careerSkills.js | 對應的 A(...) / P(...) 那行 |
| 加第 9 段 | 兩個檔各加一條 | 先加 CAREER_SKILLS，再加 PROMOTE + CLASSES |

### 技能寫法

```js
// 主動技：一行搞定
A('職業key', '名稱', '圖示', 冷卻ms, '說明', (s) => { ... })

// 被動技
P('職業key', '名稱', '圖示', '說明', (stats) => { stats.atkPct += 0.2 })
```

s 是場景物件，可用：s.atkPower()、s.meleeArc({})、s.blast({})、
s.fireShot({})、s.buffAttack(pct, ms)、s.buffStat('def', pct, ms)、
s.heal(0.1)、s.aimAngle()。
```


## 十、第二批特效與「領域／召喚」系統

### 版權（重要）

src/systems/fxPack.js 裡的每一個圖形，都是**程式用幾何圖形即時畫出來的**
（矩形、圓、三角、扇形），沒有下載、沒有抄襲、沒有使用任何第三方素材或字型圖庫。
所以：**零版權風險，可商業使用，可任意修改，隨時可以整批關掉**（刪掉
rt.js 裡那一行 uildFxPack(scene) 就回到舊版）。

想換成你自己買／下載的圖，在 src/systems/art.js 的 SPRITE_FILES 加一行：

```js
export const SPRITE_FILES = {
  'shot_claw': 'assets/sprites/claw.png',
  'sum_wolf':  'assets/sprites/wolf.png',
};
```

### 新增貼圖

| 貼圖 | 用途 |
|---|---|
| shot_claw / shot_leaf / shot_dragon | 獵人線：獸爪、葉刃、龍息 |
| shot_star / shot_shadow | 巫師線：星芒、暗影 |
| shot_hammer / shot_feather | 戰士戰鎚、牧師聖光羽 |
| sum_wolf / sum_angel / sum_sword | 召喚物 |
| x_burst / x_slash | 命中爆點、月牙斬 |

### 持續領域 uraAt(s, {...})

```js
auraAt(s, { radius: 175, dmg: 20, ms: 5000, tick: 500, tint: 0x8fe07a, tex: 'fx_ring' })
```

每 	ick 毫秒對圈內所有敵人造成 dmg，持續 ms 毫秒，預設跟住玩家移動。

### 召喚物 summon(s, {...})

```js
summon(s, { count: 2, tex: 'sum_wolf', tex2: 'shot_claw', dmg: 30, ms: 9000, cd: 520 })
```

召喚 count 隻，繞住玩家轉，每 cd 毫秒自動射最近敵人，ms 毫秒後消失。
兩者都**不需要改 GameScene 一行**（conjure.js 自己掛 timer 同 scene 事件）。

### 使用中的職業技能

| 技能 | 類型 |
|---|---|
| 劍域（劍宗） | aura |
| 荊棘領域（荒野領主） | aura |
| 森羅（森羅之主） | aura + 首擊 |
| 聖域（聖者） | aura + 減傷 |
| 狼群（獸語者） | 召喚 2 狼 |
| 天使降臨（主教） | 召喚 2 天使 |
| 誅仙劍陣（劍仙） | 召喚 3 劍靈 |

### 平衡旋鈕

src/data/careerSkills.js 第一行 const POWER = 1.0;
- 1.2 = 全部專屬技能強 20%
-  .8 = 全部弱 20%

---

## 九、2026 年改動記錄（2.5D 化與學習層）

### 9.1 視覺

| 項目 | 檔案 | 說明 |
|---|---|---|
| 地磚改純顆粒 | `src/systems/pixel.js` `groundTile()` | 由 16px 改 32px（128px 重複）。**刪掉磚縫、草葉、晶格** —— 那些在 16px 內畫形狀會形成可見的重複格。材質差異改由顏色 + 大塊暗斑承擔。 |
| 新增大塊暗斑 | `src/systems/pixel.js` `gnd_blot` | 64×46 破碎污漬，52 塊散佈全圖。`config.js` 的 `THEME.blots` 控制數量。 |
| 調色盤降飽和 | `src/data/maps.js` | 五張地圖 `theme.{bg,ground,groundAlt}` 全部降飽和約 15%，保留色相識別。 |
| 攻擊範圍停留 | `src/systems/fx.js` `ring()` | 由 240ms 一閃 → 130ms 張開 + 170ms 全亮 + 760–900ms 淡出。範圍圈從「特效」變成「玩家要讀的資訊」。 |
| 傷害數字 | `src/scenes/GameScene.js` `dmgNumber()` | 13px/描邊3 → **22px/描邊5**，並加 1.35× 彈入。 |
| 黑洞傳送門 | `src/systems/fissure.js` `makeTexture()` | 貼圖 key 改為 `wormhole_v2`。8 層紫色引力光環 + 純黑事件視界 + 斜置吸積盤 + 四段旋臂。 |

### 9.2 難度

| 參數 | 位置 | 現值 | 說明 |
|---|---|---|---|
| `RUN.density` | `src/data/config.js:10` | **1.35** | 出怪密度倍率。實測 1.8 時 20 秒場上有 103 隻（對小學生太狠）。課堂建議 1.2–1.35，放學自玩可 1.8。 |
| `RUN.hpPerMin` | `src/data/config.js:11` | 0.60 | 每分鐘怪物血量 +60%。第 5 分鐘 ≈ ×4.0。 |
| `RUN.atkPerMin` | `src/data/config.js:12` | 0.28 | 每分鐘怪物攻擊 +28%。第 5 分鐘 ≈ ×2.4。**覺得後期太致命就降到 0.15。** |
| `FISSURE.count` | `src/data/config.js` | 6 | 場上同時存在幾個黑洞。改之前是 3。 |
| `FISSURE.lifeSec` | `src/data/config.js` | 60 | 黑洞存在秒數（改之前 45）。 |
| `FISSURE.respawnSec` | `src/data/config.js` | 5 | 枯萎後幾秒補一個（改之前 10）。 |

> **重要更正**：怪物會隨時間變強這件事**一直都有實作**（`spawnEnemy()` 內 `def.hp * (1 + RUN.hpPerMin * min * pace)`）。之前文件誤稱「`enemyHpPerMin` 是死碼、怪物不會變強」是錯誤的 —— 已全樹搜尋確認 `enemyHpPerMin` / `enemyAtkPerMin` 不存在於任何檔案。

### 9.3 學習層

| 功能 | 檔案 | 說明 |
|---|---|---|
| 錯題復仇 | `src/systems/learning.js` `pick()` | 答錯且之後未答對的題，**排在所有規則之前**優先再出。實測：造 3 道錯題後抽 30 次，命中 30 次（100%）。 |
| 熟練度可見 | `src/scenes/QuizScene.js` | 答對後多一行「「分數」累計答對 N 題」，對應形態技能的解鎖條件。 |
| 知識圖騰 | `src/scenes/ResultScene.js` | 單元答對 ≥5 題即點亮。**由既有 `learn.unitCorrect()` 推算，沒有新增存檔欄位**，舊存檔自動相容。 |
| 同種子幽靈 | `src/scenes/ResultScene.js` | 同一 seed 的最佳擊殺數。存在獨立 localStorage key `ls_ghost_v1`，**不碰 `save.js` 的 schema**，所以主存檔不可能因此損壞。 |

### 9.4 已知限制

- **視覺驗證只做過機械讀值**（貼圖存在性、物件計數、字級、存檔內容），沒有真人手感測試。
- **完整 300 秒一局從未跑過完整驗證**，只驗到 20 秒。
- 音效系統存在但未實測全流程。
