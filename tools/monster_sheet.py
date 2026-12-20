# 把 Gemini 出的 6欄×5列 怪物大圖（每格 256×260、4×4 像素格、燈灰底 #D2D2D2）
# 抽成遊戲用的 sprite sheet：每格 64×65、透明底，輸出 assets/monsters/<id>.png（384×325）。
#
# 用法：python tools/monster_sheet.py [來源資料夾]
# 來源預設：C:\Users\kth\Documents\character packs\Legend-heroes\monsters\_preview\light
#
# 行 = 動作：0 idle(4格) / 1 walk(6) / 2 attack(6) / 3 hurt(3) / 4 death(5)
import os, sys
from collections import deque
from PIL import Image

SRC = sys.argv[1] if len(sys.argv) > 1 else r"C:\Users\kth\Documents\character packs\Legend-heroes\monsters\_preview\light"
ROOT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'monsters')
BG = (210, 210, 210)
TOL = 14   # 每 channel 容差（背景灰嘅抗鋸齒邊）
COLS, ROWS = 6, 5
CELL_W, CELL_H = 64, 65   # 原生 4×4 block：256/4=64, 260/4=65

FILES = {
    'blob': 'monster_blob.png',
    'bat': 'monster_bat.png',
    'sprout': 'monster_sprout.png',
    'beetle': 'monster_beetle.png',
    'wisp': 'monster_wisp.png',
    'crab': 'monster_crab.png',
    'ghost': 'monster_ghost.png',
    'slime': 'monster_slime.png',
    'toy': 'monster_toy.png',
    'dusk': 'monster_dusk.png',
    'bog': 'monster_bog.png',
    'zombie': 'monster_zombie.png',
    'dragonling': 'monster_dragonling.png',
    'pirate': 'monster_pirate.png',
    'brute': 'monster_brute.png',
    'paper': 'monster_paper.png',
    'ink': 'monster_ink.png',
    'worm': 'monster_worm.png',
    'spike': 'monster_spike.png',
    'spider': 'monster_spider.png',
    'tesla': 'monster_tesla.png',
    'feather': 'monster_feather.png',
    'bottle': 'monster_bottle.png',
    'fungus': 'monster_fungus.png',
    'pot': 'monster_pot.png',
    'terracotta': 'monster_terracotta.png',
    'kite': 'monster_kite.png',
}


def is_bg(c):
    return abs(c[0] - BG[0]) <= TOL and abs(c[1] - BG[1]) <= TOL and abs(c[2] - BG[2]) <= TOL


def process(src_path):
    im = Image.open(src_path).convert('RGB')
    w, h = im.size
    bw, bh = w // 4, h // 4                     # 原生 pixel block 網格
    assert (bw, bh) == (COLS * CELL_W, ROWS * CELL_H), (bw, bh)
    px = im.load()
    grid = [[px[x * 4, y * 4] for x in range(bw)] for y in range(bh)]

    # 每格由邊界 flood fill 去背（保留格內同色但被封住嘅位，例如牙／眼白）
    out = [[(c[0], c[1], c[2], 0 if False else 255) for c in row] for row in grid]
    for r in range(ROWS):
        for c in range(COLS):
            ox, oy = c * CELL_W, r * CELL_H
            seen = [[False] * CELL_W for _ in range(CELL_H)]
            q = deque()
            for x in range(CELL_W):
                for y in (0, CELL_H - 1):
                    q.append((x, y))
            for y in range(CELL_H):
                for x in (0, CELL_W - 1):
                    q.append((x, y))
            while q:
                x, y = q.popleft()
                if x < 0 or y < 0 or x >= CELL_W or y >= CELL_H or seen[y][x]:
                    continue
                seen[y][x] = True
                cc = grid[oy + y][ox + x]
                if not is_bg(cc):
                    continue
                out[oy + y][ox + x] = (0, 0, 0, 0)
                q.append((x + 1, y)); q.append((x - 1, y)); q.append((x, y + 1)); q.append((x, y - 1))
            # 格內殘留嘅純背景色（被封住嘅洞）—— 唔動，寧願留都唔好鎅穿淺色角色

    # 裁走全張都係空嘅頂／底 block 行（通常頂 1 行、底 2 行）
    def row_empty(y):
        return all(out[y][x][3] == 0 for x in range(bw))
    top = 0
    while top < bh and row_empty(top): top += 1
    bot = bh
    while bot > top and row_empty(bot - 1): bot -= 1
    # 盡量對齊到每格底邊：裁到餘數為 CELL_H 嘅倍數唔一定得，索性逐格裁，再統一貼底
    content = []
    for r in range(ROWS):
        for c in range(COLS):
            cell = [out[r * CELL_H + y][c * CELL_W:(c + 1) * CELL_W] for y in range(CELL_H)]
            ys = [y for y in range(CELL_H) if any(cell[y][x][3] for x in range(CELL_W))]
            content.append((cell, (min(ys), max(ys)) if ys else None))
    # 每格底線 = 全張最底（各格應一致）
    bottoms = [b[1][1] for b in content if b[1]]
    base = max(bottoms) if bottoms else CELL_H - 1

    sheet = Image.new('RGBA', (COLS * CELL_W, ROWS * CELL_H), (0, 0, 0, 0))
    for i, (cell, ys) in enumerate(content):
        if not ys: continue
        r, c = divmod(i, COLS)
        shift = base - ys[1]     # 統一貼底
        for y in range(CELL_H):
            sy = y - shift
            if 0 <= sy < CELL_H:
                for x in range(CELL_W):
                    p = cell[sy][x]
                    if p[3]:
                        sheet.putpixel((c * CELL_W + x, r * CELL_H + y), p)
    return sheet, base


def main():
    os.makedirs(ROOT, exist_ok=True)
    for k, fn in FILES.items():
        p = os.path.join(SRC, fn)
        if not os.path.exists(p):
            print('skip (missing):', k, fn)
            continue
        sheet, base = process(p)
        outp = os.path.join(ROOT, k + '.png')
        sheet.save(outp)
        print('ok', k, sheet.size, 'baseline', base)


if __name__ == '__main__':
    main()
