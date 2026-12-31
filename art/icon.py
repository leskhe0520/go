#!/usr/bin/env python3
"""앱 아이콘: 나무판 위의 흑돌과 백돌. art.json의 그림을 쓴다"""
import json, base64, io, pathlib
from PIL import Image, ImageDraw
R = pathlib.Path(__file__).parent; A = json.loads((R/'art.json').read_text())['wood']; dec = lambda u: Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA')
im = dec(A['board']).crop((150, 150, 1174, 1174)); d = ImageDraw.Draw(im)
for k in range(4): v = 176+k*224; d.line((v, 0, v, 1024), fill=(59, 36, 9, 255), width=7); d.line((0, v, 1024, v), fill=(59, 36, 9, 255), width=7)
def st(u, x, y, r=208): s = int(208*r/82); q = dec(u).resize((s, s), Image.LANCZOS); im.alpha_composite(q, (int(x-100*r/82), int(y-100*r/82)))
st(A['b'][0], 400, 400, 190); st(A['w'][0], 624, 624, 190)
for s in (192, 512): im.convert('RGB').resize((s, s), Image.LANCZOS).save(R.parent/f'docs/icon-{s}.png')
