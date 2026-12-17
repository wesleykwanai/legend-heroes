# 把 pixelfx.io 的 Aseprite array sheet（每格 33ms）抽格、重新拼成細張的 sheet + 自己的 JSON。
# 用法：python tools/pfx_pack.py
# 抽格目的：原檔 97~139 格（3~4.6 秒）太長又太大；抽到約 34 格、遊戲內用 30fps 播 ≈ 1.1 秒。
import json, os, math
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'fx')
TARGET = 34          # 目標格數
SCALE = {            # 額外縮細（NEAREST，像素圖硬邊）
    'ice_frost-nova': 0.5,
    'pickups_chest-open': 0.5,
    'shadow_black-hole': 0.5,
    'spawn_spawn-portal': 0.5,
}

def pack(name):
    d = os.path.join(ROOT, name)
    src_png = os.path.join(d, 'sheet.png')
    src_json = os.path.join(d, 'sheet.json')
    if not os.path.exists(src_json):
        # 已經打包過（只剩 pack.json）
        return
    meta = json.load(open(src_json, encoding='utf-8'))
    frames = meta['frames']
    byname = {f['filename']: f for f in frames}
    # 檔案名通常係 ..._000.png；照檔名排先，否則照原本次序
    order = sorted(frames, key=lambda f: f['filename'])
    n = len(order)
    step = max(1, math.ceil(n / TARGET))
    keep = order[::step]
    sc = SCALE.get(name, 1)
    im = Image.open(src_png).convert('RGBA')
    cw = int(max(k['frame']['w'] for k in keep) * sc)
    ch = int(max(k['frame']['h'] for k in keep) * sc)
    cols = math.ceil(math.sqrt(len(keep)))
    rows = math.ceil(len(keep) / cols)
    out = Image.new('RGBA', (cols * cw, rows * ch), (0, 0, 0, 0))
    rects = []
    for i, k in enumerate(keep):
        f = k['frame']
        cell = im.crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h']))
        if sc != 1:
            cell = cell.resize((int(f['w'] * sc), int(f['h'] * sc)), Image.NEAREST)
        cx, cy = (i % cols) * cw, (i // cols) * ch
        # 底部置中，避免每格高度不同時抖動
        out.paste(cell, (cx + (cw - cell.width) // 2, cy + ch - cell.height), cell)
        rects.append([cx, cy, cw, ch])
    out.save(os.path.join(d, 'pack.png'), optimize=True)
    json.dump({'cols': cols, 'cell': [cw, ch], 'frames': rects, 'fps': 30},
              open(os.path.join(d, 'pack.json'), 'w', encoding='utf-8'), separators=(',', ':'))
    print('%-22s %3d → %3d 格  %dx%d  %dKB' % (name, n, len(keep), cols * cw, rows * ch,
                                             os.path.getsize(os.path.join(d, 'pack.png')) // 1024))
    os.remove(src_json)

for n in sorted(os.listdir(ROOT)):
    if os.path.isdir(os.path.join(ROOT, n)):
        pack(n)
