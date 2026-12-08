Fantasy RPG Characters
======================
7 animated fantasy RPG characters in one unified pixel art style - free to use

CONTENTS
- Holy Knight  (folder: holy_knight/)  attack: sword combo with holy slash trail
- Arcane Mage  (folder: arcane_mage/)  attack: arcane spell burst from a crystal staff
- Elven Archer  (folder: elven_archer/)  attack: bow shot: reach, draw, aim, release
- Dagger Assassin  (folder: dagger_assassin/)  attack: dual dagger double slash and finishing strike
- Shuriken Assassin  (folder: shuriken_assassin/)  attack: magic shuriken throw (violet variant)
- Berserker  (folder: berserker/)  attack: heavy two-handed axe slam with impact
- Dark Lord  (folder: dark_lord/)  attack: cursed greatsword slam with dark energy wave

FORMATS (every character)
side_view/
  <name>_side_64x64.png        6 x 5 grid, 384 x 320 px, facing right
                               row 1 idle (4) | row 2 walk (6) | row 3 attack (6) | row 4 hurt (3) | row 5 death (5)
  <name>_side.json             rows, frame counts, frame durations (ms), loop flags
  <name>_side_preview.gif      animated preview
  <name>_side_preview_x4.png   4x enlarged sheet
  strips/<name>_<anim>.png     each animation as a single horizontal strip (64 px tall)
topdown_8dir/
  <name>_8dir_64x64.png        14 x 8 grid, 896 x 512 px
                               one row per direction: down, down_right, right, up_right, up, up_left, left, down_left
                               columns 0-3 idle, 4-9 walk, 10-13 attack
  <name>_8dir.json             directions, start columns, frame counts, durations
  <name>_8dir_preview.gif      all 8 directions animated
  <name>_8dir_preview_x3.png   3x enlarged sheet

SPECS
- 64 x 64 px per frame, transparent PNG, no padding between cells
- Same baseline (feet at y = 58), same layout and outline style for every character
- Crisp pixel art: import with nearest-neighbour filtering

ENGINE TIPS
- Godot 4: Sprite2D/AnimatedSprite2D, texture filter = Nearest; Hframes/Vframes = 6/5 (side) or 14/8 (8-dir)
- Unity: Sprite Mode = Multiple, Slice Grid By Cell Size 64 x 64, Pixels Per Unit 64,
  Filter Mode = Point, Compression = None
- GameMaker: import the strips in /strips with "Import Strip Image", frame size 64 x 64

LICENSE: see LICENSE.txt (commercial use allowed, no reselling of the assets).
AI DISCLOSURE: these sprites were created with the help of AI tools.
