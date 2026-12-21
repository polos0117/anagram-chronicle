#!/usr/bin/env python3
"""그림 여러 장을 한 장에 — 사람에게 보일 시트. python3 tools/sheet.py <시트.jpg> <그림> [<그림> …]  (왼쪽부터 1, 2, 3 …)"""
import sys
from PIL import Image, ImageDraw
if len(sys.argv) < 3: sys.exit(__doc__)
H = 1100; ims = [Image.open(f).convert('RGB') for f in sys.argv[2:]]; ims = [im.resize((round(im.width * H / im.height), H)) for im in ims]
sh = Image.new('RGB', (sum(i.width for i in ims) + 10 * (len(ims) - 1), H + 44), 'white'); d = ImageDraw.Draw(sh); x = 0
for n, im in enumerate(ims, 1): sh.paste(im, (x, 44)); d.text((x + 12, 10), str(n), fill='black'); x += im.width + 10
sh.save(sys.argv[1], quality=88); print(sys.argv[1], sh.size)
