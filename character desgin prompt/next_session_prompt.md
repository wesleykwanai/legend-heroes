# NEXT SESSION PROMPT — 把 Gemini 出圖切成動畫 strip（只做素材）

Copy the block below into a new Pi session.

---

## Task: turn 7 AI-generated sprite sheets into game-ready animation strips (sprite work only)

### Input
The user will give you **7 PNG image files**, one per character. Each file is a single big grid sheet:
- **6 columns × 5 rows** of equal square cells.
- Row 1 = Idle, **4 frames** (cols 1–4; cols 5–6 blank)
- Row 2 = Walk, **6 frames** (cols 1–6)
- Row 3 = Attack, **6 frames** (cols 1–6)
- Row 4 = Hurt, **3 frames** (cols 1–3; cols 4–6 blank)
- Row 5 = Death, **5 frames** (cols 1–5; col 6 blank)

**First ask the user: where are the files, which file is which character, and what background colour was used** (assume `#2E2E2E` dark grey unless told otherwise; sometimes `#00FF00`).

### Output — exactly like the All Might pack
Reference that already exists and must be matched: `assets/characters/gm_allmight/side_view/strips/`
(`gm_allmight_idle.png`, `_walk.png`, `_attack.png`, `_hurt.png`, `_death.png`)

For each new character write 5 horizontal strips into a NEW folder
`assets/characters/<newpack>/side_view/strips/<newpack>_<anim>.png`:

| file | frames | pixels |
|---|---|---|
| `<pack>_idle.png` | 4 | 256 × 64 |
| `<pack>_walk.png` | 6 | 384 × 64 |
| `<pack>_attack.png` | 6 | 384 × 64 |
| `<pack>_hurt.png` | 3 | 192 × 64 |
| `<pack>_death.png` | 5 | 320 × 64 |

Every frame is exactly **64 × 64 px**, frames laid side by side left→right, RGBA PNG with transparent background, hard pixel-art edges (nearest-neighbour only, no blur / no smoothing).

### Rules for building each strip
1. Cell size = `imageWidth / 6` × `imageHeight / 5`. Cut the 24 used cells out.
2. Remove the background → alpha 0. Flood-fill from the cell borders with a colour tolerance (so dark outlines/shading inside the figure are never eaten); or exact colour key if the background is a pure chroma like `#00FF00`.
3. Trim each cell to the figure's bounding box.
4. Compute **one scale factor for the whole character** from the tallest figure of that sheet (target: figure fills ~85–90 % of the 64 px cell, i.e. ~55–58 px tall). Use that same scale on every frame — never scale frames independently. Nearest-neighbour.
5. Place every frame so the **lowest opaque pixel (the feet) sits on row 59** of the 64 px cell, horizontally centred around x = 32. Same offset rule for all frames of that character.
6. Character must face **right**. If a sheet faces left, mirror every frame horizontally instead of asking for a redo.
7. Save as RGBA PNG. Do not touch or delete any existing character packs.

### Verification (check, and report results)
- Strip widths ÷ 64 = 4 / 6 / 6 / 3 / 5 exactly.
- Height = 64 for every strip; transparency present (corner pixels alpha 0).
- For each strip, the lowest non-transparent row in every frame = 59.
- Visual sanity: no frame clipped at the 64 px border, no background pixels left, no missing frame.
- Save a small contact-sheet preview PNG of each character (frames enlarged 4×) so the user can eyeball it.

### Tools
No image npm packages are installed (`node_modules` only has esbuild and ffmpeg-static). Write plain Node helpers using `zlib` + CRC32 for PNG decode/encode — existing examples in `tools/png-stat.js`, `tools/foot-row.js`, `tools/dewhite-rim.js` show the pattern. PowerShell `System.Drawing` also works.

### Constraints
- Sprite work only — do not edit game code, stats, skills, sfx or any website file.
- If a sheet's grid is visibly uneven (cells not equal, figure crossing a cell edge), don't guess silently: report which sheet and what is off before cutting.
- Suggested new pack names: `n_aldric`, `n_torvald`, `n_rhoswen`, `n_corvin`, `n_maelis`, `n_seraphine`, `n_vesper`.
