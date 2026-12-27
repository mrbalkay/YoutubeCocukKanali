"""Uzun video 1 'Kapı'nın Doğum Günü': ses karışımı + zaman çizelgesi (public/dogum.wav, src/dogum.json). Kullanım: python mix4.py"""
import os
src = open('mix3.py').read(); exec(src[:src.index('# 1 Hapşu')])
import voices3_text, re, ast
s4 = open('voices4.py').read(); L4 = ast.literal_eval(s4[s4.index('L = {') + 4:s4.index("if __name__")].strip())
TEXT.update({k: t for c in L4.values() for k, t in c.items()}); TEXT['q46'] = 'Evet! Cepi’nin cebindeydi!'; WORDS = json.load(open('raw4/words.json')); OFF = {}
rd3 = rd
def rd(k):
    if k not in WORDS: return rd3(k if os.path.exists(f'raw3/{k}.wav') else 'k1')
    sr, x = wavfile.read(f'raw4/{k}.wav'); x = x.squeeze().astype(np.float64) / (32768 if x.dtype == np.int16 else 1); x = resample_poly(x, 2, 1)
    e = np.convolve(np.abs(x), np.ones(960) / 960, 'same'); on = np.where(e > .015)[0]; a = max(0, on[0] - 1200); OFF[k] = a / SR
    i = int(max(0, WORDS[k][-1][2] - .12) * SR); w = int(.16 * SR); cs = np.concatenate([[0], np.cumsum(e[i:] > .008)]); q = np.where(cs[w:] - cs[:-w] == 0)[0] if len(cs) > w else []; end = min(len(x), i + (q[0] if len(q) else 10 ** 9) + 3600, int((WORDS[k][-1][2] + .6) * SR), on[-1] + 2400)
    x = x[a:end].copy(); x[-2400:] *= np.linspace(1, 0, 2400); return x
def tick(): t = T(.09); return np.sin(2 * np.pi * 880 * t) * np.exp(-t * 55)
def tock(): t = T(.09); return np.sin(2 * np.pi * 660 * t) * np.exp(-t * 55)
def blow(d=.8): t = T(d); return bp(rnd.normal(size=len(t)), 350, 1500) * np.sin(np.pi * np.minimum(1, t / d)) ** .7 * .5
def splat(): t = T(.4); return lp(rnd.normal(size=len(t)), 900) * np.exp(-t * 12) + tone(190 - 110 * t / .4, .4) * np.exp(-t * 9) * .6
def clap(): t = T(.12); return bp(rnd.normal(size=len(t)), 700, 2800) * np.exp(-t * 45) * .7
def yay(d=1.6):                                 # kalabalık "yaşasın" uğultusu yerine yumuşak zil ve parıltı
    o = np.zeros(int(d * SR))
    for i, n in enumerate([72, 76, 79, 84, 79, 84, 88]): t = T(.5); f = 440 * 2 ** ((n - 69) / 12); x = (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 7); a = int(i * .11 * SR); o[a:a + len(x)] += x * .35
    return o
E = Ep('L'); C = E.C; sessiz = []
def word(k, i): return C[k] + max(0, WORDS[k][i][1] - OFF[k])
def guest(n, at, call, q, a, wait=2.0):
    """tıklama, ipucu, soru, çocuklar için bekleme, cevap, kapı açılışı"""
    C[n + 'kn'] = at; E.fx(knock(4 if n == 'g' else 3), at, 1.3 if n == 'g' else .9); e = E.say(call, at + .7, n + 'call'); C[n + 'clue'] = e + .05; E.fx(s_pop(), e + .1, .4); e = E.say(q, e + .45); C[n + 'wait'] = e
    for i in range(int(wait / .4)): E.fx(tick() if i % 2 == 0 else tock(), e + .25 + i * .4, .35)
    C[n + 'ans'] = e + wait; E.fx(s_ding(), e + wait - .05, .35); e = E.say(a, e + wait + .1); C[n + 'open'] = e; E.fx(creak(), e, .5); E.fx(s_boing(.5), e + .35, .35); E.fx(thud(), e + 1.6, .5); return e + 1.05
# 1 açılış
E.fx(jingle(), .4, .6); E.fx(yay(), 1.3, .5); C['t1'] = 3.3; e = E.say('q1', 3.6); e = E.say('q2', e + .25); C['hat'] = e; E.fx(s_pop(), e, .5); E.fx(s_spark(), e + .1, .4); e = E.say('q3', e + .7)
# 2 Çilek
e = guest('c', e + .4, 'k1', 'q4', 'q5'); e = E.say('c9', e); e = E.say('c10', e + .2); e = E.say('q6', e + .4); C['kutu'] = e + .2; E.fx(squish(.4), e + .2, .5); E.fx(s_spark(), e + .4, .4); e = E.say('c11', e + .7); e = E.say('k15', e + .1, 'gul1'); C['cgit'] = e + .1; E.fx(s_boing(.4), e + .1, .3)
# 3 Hapşu
e = guest('h', e + 1.0, 'k2', 'q7', 'q8'); e = E.say('h9', e); e = E.say('q9', e + .2); e = E.say('h10', e + .25); C['ah'] = e; e = E.say('h3', e + .05); E.boom('s1'); e = E.say('k3', max(e, C['s1'] + .6) + .15); e = E.say('q10', e + .35)
for i in range(3): C[f'r{i}'] = word('q10', i) if len(WORDS['q10']) >= 3 else C['q10'] + i * .8; E.fx(s_ding(), C[f'r{i}'], .25)
e = E.say('h11', e + .3); C['hgit'] = e + .1; E.fx(s_boing(.4), e + .1, .3)
# 4 Vıdı ile Bıdı
e = guest('v', e + 1.0, 'k1', 'q13', 'q14'); e = E.say('v1', e, 'v1'); e = E.say('b1', e + .05); C['cek'] = e
for i in range(9): E.fx(squish(.22), e + i * .28, .35)
e = E.say('v2', e + .1); e = E.say('q15', e + .05); C['ucus'] = e; E.fx(s_whoosh(.9), e, .8); E.fx(tone(300 + 500 * np.sin(np.pi * T(1.5) / 1.5), 1.5) * env(int(1.5 * SR), .1, .2) * .3, e, .5); C['kondu'] = e + 1.6; E.fx(thud(), e + 1.6, .8); E.fx(yay(), e + 1.7, .5); e = E.say('c12', e + 2.0); e = E.say('b2', e + .1); C['vgit'] = e; E.fx(s_boing(.4), e, .3)
# 5 Gümbür
e = guest('g', e + 1.0, 'k2', 'q16', 'q17'); e = E.say('g10', e + .1); e = E.say('g11', e + .2); C['kur'] = C['g11'] + .2; e = E.say('q18', e + .3); e = E.say('g12', e + .4); e = E.say('k15', e + .2, 'gul2'); e = E.say('b5', e - .5, 'gul3'); C['ggit'] = e + .1; E.fx(thud(), e + .5, .5); E.fx(s_whoosh(.6), e + .3, .4)
# 6 Cepi ve Horul
e = guest('e', e + 1.1, 'k1', 'q19', 'q20'); C['egel'] = e; e = E.say('e7', e + .5); C['dig1'] = e + .1; [E.fx(s_glup(), e + .15 + i * .22, .4) for i in range(3)]; C['pop1'] = e + .85; E.fx(s_pop(), e + .85, .6); e = E.say('e4', e + 1.05); E.fx(s_softquack(), e, .7); E.fx(s_softquack(), e + .28, .7); C['quack'] = e
C['dig2'] = e + .8; [E.fx(s_glup(), e + .85 + i * .22, .4) for i in range(4)]; E.fx(snore(), e + 1.0, .5); C['horul'] = e + 2.1; E.fx(s_pop(.6), e + 2.1, .7); E.fx(s_boing(), e + 2.2, .5); E.fx(thud(), e + 2.75, .8); e = E.say('e8', e + 3.0); E.fx(snore(), e, .8); e = E.say('o1', e + 1.6)
C['dig3'] = e + .3; [E.fx(s_glup(), e + .35 + i * .22, .4) for i in range(3)]; e = E.say('e9', e + 1.1); C['say'] = e; e = E.say('q21', e + .2)
for i in range(5): C[f'm{i}'] = word('q21', i) if len(WORDS['q21']) >= 5 else C['q21'] + i * .42; E.fx(s_pop(1 + i * .15), C[f'm{i}'], .5)
C['yak'] = e + .3; E.fx(s_spark(), e + .3, .5); e += 1.4
# 7 mumlar
C['uf'] = e; e = E.say('q26', e + .3)
C['u1'] = e + .3; E.fx(blow(.7), e + .3, .6); C['u2'] = e + 1.4; E.fx(blow(.7), e + 1.4, .6); C['u3'] = e + 2.5; E.fx(blow(.5), e + 2.5, .6); e = E.say('q27', e + 3.4); e = E.say('g13', e + .2); C['u4'] = e + .1; E.fx(blow(1.3), e + .1, 1.); C['kork'] = e + 1.5; e = E.say('g6', e + 1.6)
e = E.say('h12', e + .4); C['ah2'] = e + .1; e = E.say('h3', e + .15, 'hh'); pk = E.peak(); e2 = E.say('c14', C['ah2'] + .15); sessiz.append((C['ah2'], pk + 3.2))
C['bum'] = pk; E.fx(sneeze(), pk, .9); E.fx(lp(s_whoosh(.9), 1400), pk, 1.); [E.fx(splat(), pk + .25 + i * .13, .5) for i in range(6)]; e = max(e, pk + .9) + 1.1; C['bak'] = pk + .9; E.fx(tick(), pk + 1.3, .3); E.fx(tick(), pk + 1.8, .3); C['uyan'] = e; e = E.say('o5', e); C['ye'] = e; [E.fx(gulp(), e + .1 + i * .3, .4) for i in range(2)]; e = E.say('o6', e + .8)
e = E.say('k15', e + .15, 'gul4'); E.say('b5', e - .8, 'gul5'); E.say('v3', e - .6, 'gul6'); e = E.say('h13', e + .5); e = E.say('q28', e + .3)
# 7b hafıza oyunu
e = E.say('q40', e + .5); E.fx(yay(1.4), e - .1, .4)
for n, (a, b) in enumerate([('q41', 'q42'), ('q43', 'q44'), ('q45', 'q46')]):
    C[f'x{n}kn'] = e + .35; E.fx(s_pop(), e + .35, .4); e = E.say(a, e + .6); C[f'x{n}wait'] = e
    for i in range(6): E.fx(tick() if i % 2 == 0 else tock(), e + .25 + i * .4, .35)
    C[f'x{n}ans'] = e + 2.5; E.fx(s_ding(), e + 2.45, .35); E.fx(s_boing(.4), e + 2.7, .3); e = E.say(b, e + 2.6)
    if n == 1: e = max(e, E.say('v3', e - .1, 'x1v'))
    e += .35
# 8 dans
e = E.say('q29', e + .5); C['dans'] = e + .3; B = .5; D = C['dans']; bar = 4 * B
C['zip'] = D + 2 * bar; E.say('q30', C['zip'] - .2); C['don'] = D + 5 * bar; E.say('q31', C['don'] - .2); C['alk'] = D + 8 * bar; E.say('q32', C['alk'] - .2)
for i in range(12): E.fx(clap(), C['alk'] + i * B, .7)
C['dur'] = D + 11 * bar; e = E.say('q33', C['dur'] + .05); E.fx(snore(1.8), e + .3, .9); C['dursn'] = e + .3; e = E.say('k15', e + 2.0, 'gul7'); C['dev'] = e + .2; C['bit'] = C['dev'] + 5 * bar; [E.fx(clap(), C['dev'] + i * B, .5) for i in range(20)]; E.fx(yay(), C['bit'], .6)
# 9 kapanış
C['aksam'] = C['bit'] + 1.2; e = E.say('q34', C['aksam'] + .5); C['kn'] = e + 1.0; E.fx(knock(), e + 1.0, 1.); e = E.say('q35', e + 2.1); C['iz'] = e - .2; E.fx(s_ufo(1.2), e - .1, .5); E.fx(s_babble(7), e + 1.0, .5); C['son'] = e + 2.4; E.fx(jingle(), e + 2.4, .6); total = e + 6.5; sessiz.append((C['kn'] - .3, C['son']))
# müzik: konuşmada kısık, dansta açık, donmada susar
N = int(total * SR); m1 = lp(music(total + 2, HAPPY, 112, False), 3000)[:N]; dl = C['dur'] - D; dm = music(dl + 14, [[60, 64, 67, 72], [65, 69, 72, 77], [67, 71, 74, 79], [60, 64, 67, 72]], 120, False); mel = np.zeros(len(dm))
TUNE = [(67, 0, .5), (67, .5, .5), (67, 1, 1), (72, 2, .5), (76, 2.5, .5), (79, 3, 1), (77, 4, .5), (77, 4.5, .5), (76, 5, .5), (74, 5.5, .5), (72, 6, 1), (76, 7, 1), (74, 8, .5), (74, 8.5, .5), (74, 9, 1), (79, 10, .5), (77, 10.5, .5), (74, 11, 1), (76, 12, .5), (74, 12.5, .5), (72, 13, 1), (67, 14, .5), (71, 14.5, .5), (72, 15, 1)]
for r in range(8):
    for n, b0, d in TUNE:
        a = int((r * 16 + b0) * B * SR); t = T(d * B + .15); f = 440 * 2 ** ((n - 69) / 12); x = (np.sin(2 * np.pi * f * t) + .3 * np.sin(6 * np.pi * f * t) * np.exp(-t * 14)) * np.exp(-t * 4) * env(len(t), .008, .06) * .5
        if a + len(x) < len(mel): mel[a:a + len(x)] += x
dm = lp(dm, 4500) + mel * .9; g = np.ones(N) * .085
for a, b in sessiz + [(D - .2, C['bit'] + .8)]: g[int(a * SR):int(b * SR)] = .0
k = SR // 5; g = np.convolve(g, np.ones(k) / k, 'same'); bed = m1 * g
def lay(x, at): i = int(at * SR); x = x[:N - i]; bed[i:i + len(x)] += x
p1 = dm[:int(dl * SR)].copy() * .2; p1[-1500:] *= np.linspace(1, 0, 1500); lay(p1, D); L2 = int(5 * bar * SR); p2 = dm[:L2 + SR].copy() * .2; p2[-SR:] *= np.linspace(1, 0, SR); lay(p2, C['dev'])
E.write(total, HAPPY, 112, bed, g=0)
d = ALL['L']; import shutil; shutil.move('../public/hL.wav', '../public/dogum.wav'); json.dump(d, open('../src/dogum.json', 'w'), ensure_ascii=False)
