#!/usr/bin/env python3
"""KataGo .bin.gz(판 8) -> net.bin. 배치 정규화를 미리 합치고 반정밀도로 줄인다.
   python3 pack_net.py g170-b6c96-s175395328-d26788732.bin.gz net.bin"""
import sys, gzip, struct, numpy as np
d = gzip.open(sys.argv[1]).read(); i = 0
def tok():
    global i
    while d[i] in b' \n\r\t': i += 1
    s = i
    while d[i] not in b' \n\r\t': i += 1
    return d[s:i].decode()
I = lambda: int(tok())
def fl(n):
    global i
    while d[i] in b' \n\r\t': i += 1
    assert d[i:i+5] == b'@BIN@'; i += 5; a = np.frombuffer(d, '<f4', n, i); i += 4*n; return a
out = []; put = lambda a: out.append(np.asarray(a, np.float32).ravel())
def conv():
    n = tok(); ky, kx, a, b, dy, dx = [I() for _ in range(6)]; w = fl(ky*kx*a*b); log.append((n, ky, a, b)); put(w); return ky, a, b
def mat(): n = tok(); a, b = I(), I(); log.append((n, a, b)); put(fl(a*b)); return a, b
def bias(): n = tok(); a = I(); log.append((n, a)); put(fl(a))
def bn():
    tok(); c = I(); eps = float(tok()); hs, hb = I(), I(); m, v = fl(c), fl(c); s = fl(c) if hs else np.ones(c); b = fl(c) if hb else np.zeros(c)
    k = s/np.sqrt(v+eps); put(k); put(b-k*m)
act = tok; log = []
name = tok(); ver = I(); nin, ng = I(), I(); assert ver == 8
tok(); nb, C, mid, reg, _, gp = [I() for _ in range(6)]
k1 = conv()[0]; mat(); kinds = []
for _ in range(nb):
    t = tok(); tok(); kinds.append(int(t == 'gpool_block'))
    if t == 'ordinary_block': bn(); act(); conv(); bn(); act(); conv()
    else: bn(); act(); conv(); conv(); bn(); act(); mat(); bn(); act(); conv()
bn(); act(); tok(); P = conv()[2]; conv(); bn(); act(); mat(); bn(); act(); po = conv()[2]; mat()
tok(); V = conv()[2]; bn(); act(); V2 = mat()[1]; bias(); act(); mat(); bias(); sv = mat()[1]; bias(); conv()
print(name, dict(nb=nb, C=C, mid=mid, reg=reg, gp=gp, k1=k1, P=P, po=po, V=V, V2=V2, sv=sv, kinds=kinds)); print(log[:4], log[-9:])
h = struct.pack('<16i', 0x4b6f6e31, nb, C, mid, reg, gp, k1, P, po, V, V2, sv, sum(k << n for n, k in enumerate(kinds)), 0, 0, 0)
a = np.concatenate(out); open(sys.argv[2], 'wb').write(h+a.astype('<f2').tobytes()); print(len(a), abs(a).max())
