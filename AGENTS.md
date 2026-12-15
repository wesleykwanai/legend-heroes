# 傳奇群俠傳 Legend Heroes — 專案規則

## ★ All Might（`gm_might`）永久規則
All Might 係用戶（遊戲管理員）**專屬角色**，獨一無二，同學生／普通玩家完全分開。

- 任何**通用特效、通用音效、通用 skill 動畫** 一律**唔可以**套落 All Might 身上。
- 檢查方式：`this.jobKey === 'gm_might'`（見 `src/scenes/GameScene.js` 的 `pfx()` wrapper）。
- 佢只有自己專屬的 SMASH 擬聲字 + 台詞（`src/systems/mightFx.js`、`assets/fx/smash1.png / smash2.png`）。
- 這個角色唔會出現在 `JOB_ORDER`，只有 `?gm=1` 才在選角頁見到。

## 其他慣例
- 零 build step 開發版：`node serve.js` → http://localhost:8123/
- 出街版：`node build-web.js`（esbuild → `assets/app.js`，會 bump index.html 版本號）、`node build-single.js`（→ `learn_survivor.html`）
- 素材授權見 `CREDITS.md`。
