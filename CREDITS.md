# 素材授權 / Asset credits

## pixelfx.io — pixel art VFX (MIT)

`assets/fx/impacts_hit-spark`, `spawn_shatter-death`, `pickups_chest-open`,
`ui_level-up`, `ice_frost-nova`, `arcane_portal`, `shadow_black-hole`

- Source: https://pixelfx.io/ (effects library, MIT)
- Copyright (c) 2026 Patch (Hugo Duprez) and pixelfx contributors
- Licence: MIT — commercial use allowed with this notice.
- Modified: frames subsampled and repacked by `tools/pfx_pack.py` (fewer frames, smaller sheets).

```
MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 怪物素材（本專案原創）

`assets/monsters/*.png`（27 隻）由本專案自己寫 prompt 用 Gemini 生成，經 `tools/monster_sheet.py` 抽格。
舊 Monster Anim Pack (Cole Foster, CC0) 已不再使用（`ref/MonsterAnim/` 只留作參考）。

## 其他

- Phaser 3.90.0 — MIT
- 其餘程式繪製素材（`src/systems/pixel.js` 等）為本專案原創。
