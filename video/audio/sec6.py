"""voices6 denemelerinden son seçim: anlaşılırlık + tonlama + aynı kişi gibi duyulma. python sec6.py <v6.log ...> (chatterbox ortamında)"""
import sys, re, os, shutil, json
from kimlik import em, np
KIM = {'K': 'kapi', 'H': 'hapsu', 'G': 'gumbur', 'V': 'vidi', 'B': 'bidi', 'E': 'cepi', 'O': 'horul', 'C': 'skuisi', 'o': 'kapi'}
AD = os.environ.get('ADAY', 'aday6'); R = {k: em(f'ref5/{k}.wav') for k in set(KIM.values())}; A = {}
for lg in sys.argv[1:]:
    T = int(re.search(r'_t(\d+)', lg).group(1)) if '_t' in lg else 0
    for m in re.finditer(r'>> (\w+) (\d) ([\d.]+) \((\d+), ([\d.]+), ([\d.]+)\) ?(.*)', open(lg, errors='ignore').read()): A.setdefault(m[1], []).append((f'../out/{AD}/{m[1]}_{T + int(m[2])}.wav', float(m[3]), float(m[5]), m[7]))
for k, c in A.items():
    r = R[KIM[k[1]]]; b = []
    for p, o, s, h in c: e = em(p); q = float(e @ r / np.linalg.norm(e) / np.linalg.norm(r)); b.append((min(o, .95) * 10 + min(s, 5) * .25 + min(q, .85) * 8, p, o, round(q, 2), h))
    x = max(b); shutil.copy(x[1], f'raw{AD[4:]}/{k}.wav'); print('ZAYIF' if x[2] < .85 or x[3] < .68 else 'iyi  ', k, x[1][-9:-4], x[2], x[3], x[4])
