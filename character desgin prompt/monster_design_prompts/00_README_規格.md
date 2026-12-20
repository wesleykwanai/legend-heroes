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
