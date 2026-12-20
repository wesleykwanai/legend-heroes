# 把 assets/ 內所有 PNG 轉成 128 色 palette PNG（pixel art 用），大幅減下載量。
# 用法：python tools/opt_png.py
# 規則：只會喺「變細」先覆蓋；原圖較細就保留。可重複執行（已量化嘅再跑唔會再細）。
import os, io, sys
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..', 'assets')
SKIP = {'preview'}

def targets():
    for dp, dn, fn in os.walk(ROOT):
        dn[:] = [d for d in dn if d not in SKIP]
        for f in fn:
            if f.lower().endswith('.png'):
                yield os.path.join(dp, f)

before = after = n = 0
for p in targets():
    try:
        im = Image.open(p)
    except Exception as e:
        print('skip', p, e); continue
    a = os.path.getsize(p)
    before += a
    if im.mode == 'P':
        after += a; continue
    im = im.convert('RGBA')
    q = im.quantize(colors=128, method=Image.FASTOCTREE, dither=Image.NONE)
    o = io.BytesIO()
    q.save(o, 'PNG', optimize=True)
    if o.tell() < a:
        open(p, 'wb').write(o.getvalue())
        after += o.tell(); n += 1
    else:
        after += a

print('optimized %d files: %.1f MB -> %.1f MB' % (n, before / 1e6, after / 1e6))
