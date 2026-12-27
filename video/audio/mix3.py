"""'Tık Tık Kim Geldi?' ilk 6 hikâye: ses karışımı + zaman çizelgesi (public/h1..h6.wav, src/hikayeler.json). Kullanım: python mix3.py"""
src = open('mix2.py').read(); exec(src[:src.index('ev, voice')].replace("raw2/", "raw3/"))
from voices3_text import TEXT
def knock(n=3, gap=.17):
    o = np.zeros(int((n * gap + .3) * SR))
    for i in range(n): t = T(.2); x = (np.sin(2 * np.pi * 175 * t) + .6 * np.sin(2 * np.pi * 410 * t) + .25 * np.sin(2 * np.pi * 780 * t)) * np.exp(-t * 32) + lp(rnd.normal(size=len(t)), 1800) * np.exp(-t * 120) * .7; a = int(i * gap * SR); o[a:a + len(x)] += x
    return o * .8
def jingle():                                    # kanalın açılış melodisi
    o = np.zeros(int(1.5 * SR))
    for i, (n, at) in enumerate([(67, 0), (67, .17), (67, .34), (72, .62), (76, .78), (79, .94)]):
        t = T(.5); f = 440 * 2 ** ((n - 69) / 12); x = (np.sin(2 * np.pi * f * t) + .25 * np.sin(8 * np.pi * f * t) * np.exp(-t * 25)) * np.exp(-t * 8) * env(len(t)); a = int(at * SR); o[a:a + len(x)] += x * .4
    return o
def creak(d=.5): t = T(d); return lp(tone(150 + 120 * t / d + 14 * np.sin(2 * np.pi * 19 * t), d, 'tri'), 1300) * env(len(t), .05, .15) * .5
def growl(d=1.1): t = T(d); f = 78 + 40 * np.sin(2 * np.pi * 1.7 * t) + 16 * np.sin(2 * np.pi * 7 * t); return np.tanh(2.2 * lp(tone(f, d, 'tri') * (.55 + .45 * np.sin(2 * np.pi * 13 * t + 2 * np.sin(5 * t))), 700)) * env(len(t), .12, .3)
def snore(d=1.7):
    a = T(d * .5); i = lp(tone(82 + 18 * a, d * .5, 'tri') * (.5 + .5 * np.sign(np.sin(2 * np.pi * 27 * a))), 650) * np.sin(np.pi * a / a[-1]) ; b = T(d * .4); w = tone(640 - 330 * b / b[-1] + 12 * np.sin(2 * np.pi * 6 * b), d * .4) * np.sin(np.pi * b / b[-1]) * .16
    return np.concatenate([i * .9, np.zeros(int(.05 * SR)), w])
def crunch(): t = T(.16); return bp(rnd.normal(size=len(t)), 500, 2600) * np.exp(-t * 22) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 60 * t))) * .8
def splash(d=.5): t = T(d); return lp(rnd.normal(size=len(t)), 1500) * np.exp(-t * 8) * env(len(t), .01, .1) * .6
def gulp(): t = T(.3); return tone(330 - 200 * (t / .3) ** .6, .3) * env(len(t), .02, .1) * .8
_rd = rd; SON = {'h5': 1.65, 'h7': 2.25, 'e2': 1.3, 'c5': 1.6, 'k12': 1.85, 'k14': 1.35, 'k2': 1.75}   # repliğin gerçek bitişi (sn), sonrası model artığı
def rd(k):
    x = _rd(k)
    if k in SON: x = x[:int(SON[k] * SR)].copy(); x[-3000:] *= np.linspace(1, 0, 3000)
    return x
PITCH = {'v': 2.5, 'b': -1}
ALL = {}
class Ep:
    def __init__(s, n): s.n = n; s.ev = []; s.vo = []; s.lines = []; s.C = {}
    def fx(s, x, at, g=.5): s.ev.append((x, at, g))
    def say(s, k, at, cue=None):
        x = nat(rd(k), 3 if k == 'v3' else PITCH.get(k[0], 0)); d = len(x) / SR; s.vo.append((x, at, k[0])); s.C[cue or k] = at; s.C[(cue or k) + 'e'] = at + d
        s.lines.append(dict(id=k, start=round(at, 3), end=round(at + d, 3), text=TEXT[k])) if TEXT.get(k) else None; return at + d
    def peak(s):                                 # hapşırığın patladığı an
        x, at, _ = s.vo[-1]; w = np.convolve(np.abs(x), np.ones(4800) / 4800, 'same'); h = int(len(w) * .45); return at + (np.argmax(w[h:]) + h) / SR - .12
    def boom(s, c): s.C[c] = s.peak(); s.fx(sneeze(), s.C[c], .6); s.fx(lp(s_whoosh(.6), 1400), s.C[c], .7); s.fx(s_spark(), s.C[c] + .15, .35)
    def intro(s):
        s.fx(knock(), .12, .9); s.fx(jingle(), .12, .5); e = s.say('k1', .75); s.C['open'] = e - .05; s.fx(creak(), e - .05, .5); s.fx(s_boing(.5), e + .3, .35); s.C['shut'] = e + 1.25; s.fx(thud(), e + 1.55, .5); return e + .75
    def outro(s, at): s.C['end'] = at; s.fx(knock(), at + .1, .9); e = s.say('k2', at + .7); s.fx(jingle(), e - .2, .45); return e + .9
    def write(s, total, prog, bpm, bed=None, g=.11):
        N = int(total * FPS) * SR // FPS; V = np.zeros(N); O = np.zeros(N); am = {}
        for x, a, w in s.vo: i = int(a * SR); x = x[:N - i]; V[i:i + len(x)] += x; am.setdefault(w, np.zeros(N))[i:i + len(x)] += x
        for x, a, q in s.ev: i = int(a * SR); x = x[:max(0, N - i)]; O[i:i + len(x)] += x * q
        mus = lp(music(total + 1, prog, bpm, False), 3000)[:N]; k = np.ones(N); k[:SR] = np.linspace(.2, 1, SR)
        out = V * 1.15 + O + mus * g * k + (bed[:N] if bed is not None else 0); out = ff(out, 'loudnorm=I=-16:TP=-2:LRA=9')[:N]; out[-7200:] *= np.linspace(1, 0, 7200)
        wavfile.write(f'../public/h{s.n}.wav', SR, (np.clip(out, -1, 1) * 32767).astype(np.int16)); F = N * FPS // SR
        s.C['total'] = total; ALL[s.n] = dict(frames=F, lines=s.lines, cues={a: round(float(b), 3) for a, b in s.C.items()}, amp={w: [round(float(min(1, np.sqrt(np.mean(a[f * 1600:(f + 1) * 1600] ** 2)) / .2)), 2) for f in range(F)] for w, a in am.items()})
        print(s.n, round(total, 1), {a: round(float(b), 1) for a, b in s.C.items() if not a.endswith('e')})
HAPPY = [[60, 64, 67, 72], [65, 69, 72, 77], [57, 60, 64, 69], [67, 71, 74, 79]]; NIGHT = [[57, 60, 64, 69], [62, 65, 69, 74], [57, 60, 64, 69], [64, 68, 71, 76]]; LULL = [[60, 64, 67, 72], [57, 60, 64, 69], [65, 69, 72, 77], [67, 71, 74, 79]]

# 1 Hapşu: Renkli Hapşırık
E = Ep(1); e = E.intro(); e = E.say('h1', e); E.C['itch'] = e; e = E.say('h2', e + .1); E.C['ah'] = e; e = E.say('h3', e + .05); E.boom('s1'); e = E.say('h5', max(e, E.C['s1'] + .6) + .1); e = E.say('k3', e + .1)
E.C['ah2'] = e; e = E.say('h6', e + .1); E.boom('s2'); e = E.say('h7', max(e, E.C['s2'] + .6) + .1); E.C['ah3'] = e + .1; e = E.say('k4', e + .15); E.boom('s3'); e = E.say('h8', max(e, E.C['s3'] + .7) + .1); E.write(E.outro(e + .15), HAPPY, 116)
# 2 Gümbür: Karanlıktaki Ses
E = Ep(2); e = E.intro(); e = E.say('g4', e); e = E.say('g5', e + .1); E.C['r1'] = e + .15; E.fx(growl(), e + .15, .75); e = E.say('g6', e + 1.25); E.C['r2'] = e + .1; E.fx(growl(1.3), e + .1, .85); e = E.say('g7', e + 1.0); E.C['r3'] = e + .25; E.fx(growl(1.0), e + .25, .7)
e = E.say('k5', e + 1.2); e = E.say('g8', e + .3); E.C['cookie'] = e + .1; E.fx(s_pop(), e + .1, .5); E.fx(s_spark(), e + .15, .3); E.C['eat'] = e + .8
for i in range(4): E.fx(crunch(), e + .85 + i * .24, .6)
E.C['ate'] = e + 1.75; e = E.say('g9', e + 1.95); e = E.say('k15', e + .1); E.write(E.outro(e + .1), NIGHT, 96)
# 3 Çilek: Saklambaç
E = Ep(3); e = E.intro(); e = E.say('c1', e); e = E.say('c5', e + .05); E.C['hide1'] = e + .2; E.fx(s_whoosh(.5), e + .2, .4); E.fx(squish(.4), e + .5, .4); e = E.say('k6', e + .1); e = E.say('k7', e + .55); e = E.say('c6', e + .05)
E.C['hide2'] = e + .1; E.fx(s_whoosh(.5), e + .1, .4); E.fx(squish(.4), e + .4, .4); e = E.say('k6', e + .1, 'k6b'); e = E.say('k8', e + .5); E.C['back'] = e; E.fx(s_boing(), e, .35); e = E.say('c7', e + .7); E.C['gulp'] = e; E.fx(gulp(), e, .7)
E.C['hide3'] = e + .35; E.fx(squish(.4), e + .4, .5); e = E.say('k6', e + .35, 'k6c'); e = E.say('k9', e + .5); E.C['reveal'] = e + .35; E.fx(s_spark(), e + .35, .4); e = E.say('c8', e + .4); E.write(E.outro(e + .1), HAPPY, 124)
# 4 Vıdı ile Bıdı: Tek Şemsiye
E = Ep(4); e = E.intro(); e = E.say('v1', e); e = E.say('b1', e + .05); E.C['rain'] = e + .1; e = E.say('k10', e + .3); E.C['umb'] = e; E.fx(s_pop(), e, .6); e = E.say('b3', e + .3); E.C['tug'] = e
for i in range(6): E.fx(squish(.2), e + i * .24, .35)
e = E.say('v2', e + .05); e = E.say('b4', e + .02); E.C['fly'] = max(e, E.C['tug'] + 1.5); E.fx(lp(s_whoosh(1.0), 1600), E.C['fly'] - .1, 1.); e = E.say('v5', E.C['fly'] + .45); E.C['wet'] = e; E.C['dance'] = e + .8
for i in range(12): E.fx(splash(.4), e + .85 + i * .3, .4)
e = E.say('b5', e + .9); e = E.say('v3', e - .1); E.C['sun'] = e; tot = E.outro(e + .3); n = int(tot * SR) + SR; r = lp(rnd.normal(size=n), 1100) * .035; tt = np.arange(n) / SR; r *= np.clip((tt - E.C['rain']) / .4, 0, 1) * np.clip((E.C['sun'] + .5 - tt) / .8, 0, 1); E.write(tot, HAPPY, 120, r)
# 5 Cepi: Horlayan Cep
E = Ep(5); e = E.intro(); e = E.say('e1', e); e = E.say('e2', e + .1)
for n, k in ((1, 'e3'), (2, 'e4')):
    E.C[f'dig{n}'] = e + .1; [E.fx(s_glup(), e + .15 + i * .22, .4) for i in range(3)]; E.C[f'pop{n}'] = e + .85; E.fx(s_pop(), e + .85, .6); e = E.say(k, e + 1.1)
E.fx(s_softquack(), e, .8); E.fx(s_softquack(), e + .28, .8); E.C['quack'] = e; E.C['sn1'] = e + .8; E.fx(snore(), e + .8, .8); e = E.say('e5', e + 2.2); E.C['head'] = e + .15; E.fx(s_pop(.7), e + .15, .6); E.C['sn2'] = e + .5; E.fx(snore(), e + .5, .8); e = E.say('e6', e + 2.1); E.C['sn3'] = e + .1; E.fx(snore(1.5), e + .1, .7); E.write(E.outro(e + 1.6), HAPPY, 112)
# 6 Horul: Uyan Horul!
E = Ep(6); E.fx(snore(1.2), .1, .5); e = E.intro(); E.C['sn1'] = e + .1; E.fx(snore(), e + .1, .8); e = E.say('k11', e + 1.8); e = E.say('o1', e + .3); E.C['sn2'] = e; E.fx(snore(), e, .8); e = E.say('k12', e + 1.7); e = E.say('k13', e + .15); E.C['wake'] = e - .15; E.fx(s_boing(), e - .15, .6); e = E.say('o2', e + .45)
e = E.say('k14', e + .3); E.C['ksn'] = e + .1; E.fx(snore(), e + .1, .7); e = E.say('o3', e + 1.8); e = E.say('o4', e + .25); E.C['sleep'] = e; E.fx(snore(1.6), e + .3, .7); E.C['end'] = e + .4; E.write(e + 2.3, LULL, 84)
json.dump(ALL, open('../src/hikayeler.json', 'w'), ensure_ascii=False)
