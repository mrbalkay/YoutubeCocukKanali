"""Karakter seslerini işler, efekt ve müziği sentezler, tek ses dosyası ve zaman çizelgesi üretir."""
import json, subprocess, numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly, butter, sosfilt
SR = 48000; FPS = 30
rnd = np.random.default_rng(4)
from texts import LINES

def load(k):
    sr, x = wavfile.read(f'raw/{k}.wav'); x = x.squeeze()
    x = x.astype(np.float64) / (32768 if x.dtype == np.int16 else 1)
    x = resample_poly(x, SR // 1000, sr // 1000)
    e = np.convolve(np.abs(x), np.ones(960) / 960, 'same'); on = np.where(e > 0.012 * max(1, e.max() / 0.2))[0]
    a = max(0, on[0] - 1200); end = on[-1] + 2400
    q = e[on[0]:] < 0.03; run = 0                  # ilk uzun sessizlikten sonrası model artığıdır: at
    for i in range(0, len(q), 240):
        run = run + 240 if q[i] else 0
        if run >= 0.36 * SR: end = min(end, on[0] + i - run + 3400); break
    x = x[a:end].copy(); x[-1500:] *= np.linspace(1, 0, 1500); return x
def ff(x, flt):
    p = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', flt, '-f', 'f64le', '-ar', str(SR), '-'], input=x.tobytes(), capture_output=True, check=True)
    return np.frombuffer(p.stdout).copy()
def norm(x, rms=0.15):
    a = x[np.abs(x) > 0.01]; x = x * rms / (np.sqrt(np.mean(a ** 2)) + 1e-9); return np.tanh(x * 1.2) / 1.2
def shift(x, st, tempo):
    f = 2 ** (st / 12); return ff(x, f'asetrate={int(SR * f)},aresample={SR},atempo={tempo / f:.4f}')
def deess(x, lo=4200, thr=0.020, ratio=5):      # yalnızca s/ş anlarında tizleri kısar
    hi = sosfilt(butter(2, lo, 'high', fs=SR, output='sos'), x); low = x - hi
    e = np.sqrt(np.convolve(hi ** 2, np.ones(480) / 480, 'same')) + 1e-9
    g = np.where(e > thr, (thr / e) ** (1 - 1 / ratio), 1.0); g = np.convolve(g, np.ones(240) / 240, 'same')
    return low + hi * g
def soft(x, pitch, formant, tempo, warm=2.5):
    """pitch: toplam incelme (yarım ton), formant: bunun ne kadarının 'minikleşme' olduğu"""
    f = 2 ** (formant / 12)
    x = ff(x, f'rubberband=pitch={2 ** ((pitch - formant) / 12):.5f}:formant=preserved:pitchq=quality')
    x = ff(x, f'asetrate={int(SR * f)},aresample={SR},rubberband=tempo={tempo / f:.5f}')
    x = x * 0.15 / np.sqrt(np.mean(x[np.abs(x) > 0.01] ** 2))
    x = deess(x)
    x = ff(x, f'highpass=f=110,bass=g={warm}:f=300,equalizer=f=3200:t=q:w=1:g=-3,treble=g=-5:f=5500,lowpass=f=9000,acompressor=threshold=0.18:ratio=2.5:attack=8:release=120')
    return x * 0.15 / np.sqrt(np.mean(x[np.abs(x) > 0.01] ** 2))
VARIANTS = {                                    # Cepi ses seçenekleri
    'A': lambda x: soft(x, 3.6, 2.0, 0.98),         # yumuşak, tombul (varsayılan)
    'B': lambda x: soft(x, 5.5, 3.2, 1.0, 3.5),     # minik, bebeksi
    'C': lambda x: soft(x, 0.5, -1.8, 0.95, 1.5),   # kalın, sersem ayıcık
}
import sys
VAR = sys.argv[1] if len(sys.argv) > 1 else 'A'
cepi_voice = VARIANTS[VAR]
def zuppi_voice(x):     # ince, titrek, uzaylı-robot
    x = shift(x, 8.0, 1.02); x = ff(x, 'vibrato=f=9:d=0.28'); t = np.arange(len(x)) / SR
    ring = x * np.sin(2 * np.pi * 95 * t); d = int(0.011 * SR); comb = np.concatenate([np.zeros(d), x[:-d]])
    return norm(0.72 * x + 0.33 * ring + 0.35 * comb)

T = lambda d: np.arange(int(d * SR)) / SR
def tone(fr, d, shape='sin'):
    ph = 2 * np.pi * np.cumsum(fr * np.ones(int(d * SR))) / SR
    return np.sin(ph) if shape == 'sin' else np.sign(np.sin(ph)) * 0.5 if shape == 'sq' else 2 / np.pi * np.arcsin(np.sin(ph))
def env(n, a=0.005, r=0.05):
    e = np.ones(n); A, B = int(a * SR), int(r * SR); e[:A] = np.linspace(0, 1, A); e[-B:] *= np.linspace(1, 0, B); return e
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def s_pop(f=1.0, d=0.16): t = T(d); return tone(260 * f + 900 * f * (t / d) ** 2, d) * np.exp(-t * 9) * env(len(t))
def s_glup(): t = T(0.22); return tone(180 + 260 * np.abs(np.sin(t * 26)), 0.22) * env(len(t), 0.01, 0.08)
def s_boing(d=0.6): t = T(d); return tone(190 + 130 * np.exp(-t * 3) * np.sin(2 * np.pi * 13 * t) + 90 * t, d, 'tri') * np.exp(-t * 5) * env(len(t))
def s_whoosh(d=0.45): t = T(d); return bp(rnd.normal(size=len(t)), 500, 3500) * np.sin(np.pi * t / d) ** 2 * 0.6
def s_quack(d=0.24): t = T(d); f = 330 - 220 * t; s = sum(np.sin(2 * np.pi * np.cumsum(f * k) / SR) / k ** 0.6 for k in range(1, 12)); return bp(s, 700, 2600) * env(len(t), 0.012, 0.09) * 0.6
def s_buzz(d=0.42): t = T(d); g = (t < 0.15) | (t > 0.2); return (tone(155, d, 'sq') + tone(110, d, 'sq')) * g * env(len(t)) * 0.45
def s_ding(): t = T(0.9); return sum(np.sin(2 * np.pi * f * t) * a for f, a in [(1318, 1), (1976, .6), (2637, .4)]) * np.exp(-t * 5) * 0.4
def s_spark():
    o = np.zeros(int(1.0 * SR))
    for i, f in enumerate([1568, 1976, 2349, 2794, 3136]): t = T(0.5); a = int(i * 0.075 * SR); o[a:a + len(t)] += np.sin(2 * np.pi * f * t) * np.exp(-t * 9) * 0.35
    return o
def s_scrub(d=0.16): t = T(d); return bp(rnd.normal(size=len(t)), 1800, 6000) * np.sin(np.pi * t / d) * 0.45
def s_ufo(d=1.0): t = T(d); return tone(620 - 330 * t + 70 * np.sin(2 * np.pi * 11 * t), d) * env(len(t), 0.05, 0.3) * 0.4
def s_babble(n=5, seed=1):      # Zuppi'nin "bıdı bıdı" uzaylı dili
    r = np.random.default_rng(seed); o = []
    for _ in range(n): d = r.uniform(0.06, 0.11); f0 = r.uniform(500, 1100); t = T(d); o.append(tone(f0 + r.uniform(-300, 400) * t / d, d, 'tri') * env(len(t), 0.008, 0.03)); o.append(np.zeros(int(0.02 * SR)))
    return np.concatenate(o) * 0.55
def s_fanfare():
    o = np.zeros(int(1.1 * SR))
    for i, f in enumerate([523, 659, 784, 1047]): t = T(0.6 if i == 3 else 0.2); a = int(i * 0.11 * SR); o[a:a + len(t)] += tone(f, len(t) / SR, 'tri')[:len(t)] * np.exp(-t * 4) * 0.5
    return o
def lp(x, f): return sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x)
def s_nope():                                   # yumuşak "bo-booom"
    o = np.zeros(int(0.75 * SR))
    for at, f, d in [(0, 196, .25), (.2, 147, .5)]:
        t = T(d); n = (tone(f - 14 * t / d, d) + .3 * tone(2 * f - 28 * t / d, d)) * np.exp(-t * 6) * env(len(t), .015, .1); i = int(at * SR); o[i:i + len(n)] += n
    return o * 0.7
def s_softquack(d=0.22): return lp(s_quack(d), 1500) * 0.55
def pluck(f, d=0.7, bright=0.5):
    n = int(SR / f); buf = rnd.uniform(-1, 1, n); N = int(d * SR); reps = N // n + 1; out = []
    for _ in range(reps): out.append(buf); buf = (bright * buf + (1 - bright) * np.roll(buf, 1)) * 0.992
    return np.concatenate(out)[:N] * np.exp(-T(d)[:N] * 3)
def music(total, prog, bpm, synth):
    out = np.zeros(int((total + 2) * SR)); b = 60 / bpm
    def add(x, at, g):
        i = int(at * SR)
        if i < len(out): x = x[:len(out) - i]; out[i:i + len(x)] += x * g
    beat = 0
    while beat * b < total:
        ch = prog[(beat // 4) % len(prog)]
        for h in range(2):
            n = ch[[0, 2, 1, 2, 3, 2, 1, 2][(beat % 4) * 2 + h]] ; f = 440 * 2 ** ((n - 69) / 12)
            t = (beat + h / 2) * b
            if synth: tt = T(0.22); add(tone(f, 0.22, 'tri') * np.exp(-tt * 12) * env(len(tt)), t, 0.5)
            else: add(pluck(f), t, 0.5)
        f = 440 * 2 ** ((ch[0] - 24 - 69) / 12) * 2
        if beat % 2 == 0: tt = T(0.3); add(np.sin(2 * np.pi * f * tt) * np.exp(-tt * 7) * env(len(tt)), beat * b, 0.8)
        else: tt = T(0.09); add(bp(rnd.normal(size=len(tt)), 1500, 7000) * np.exp(-tt * 45), beat * b, 0.35)
        tt = T(0.04); add(bp(rnd.normal(size=len(tt)), 6000, 12000) * np.exp(-tt * 90), (beat + .5) * b, 0.3)
        beat += 1
    return out[:int(total * SR)]

class Mix:
    def __init__(s): s.ev = []; s.lines = []; s.voice = []; s.cues = {}
    def fx(s, x, at, g=0.5): s.ev.append((x, at, g))
    def say(s, k, at, proc, caption=True):
        x = proc(load(k)); d = len(x) / SR; s.voice.append((x, at)); 
        if caption: s.lines.append(dict(id=k, start=round(at, 3), end=round(at + d, 3), text=LINES[k][1]))
        return at + d
    def write(s, name, total, mus, bed=None, up=()):
        if name == 'cepi' and VAR != 'A': name = f'cepi-ses-{VAR}'
        N = int(total * SR); v = np.zeros(N); o = np.zeros(N)
        for x, a in s.voice: i = int(a * SR); x = x[:max(0, N - i)]; v[i:i + len(x)] += x
        for x, a, g in s.ev: i = int(a * SR); x = x[:max(0, N - i)]; o[i:i + len(x)] += x * g
        amp = np.array([np.sqrt(np.mean(v[int(f * SR / FPS):int((f + 1) * SR / FPS)] ** 2)) for f in range(int(total * FPS))])
        g = np.full(N, 0.13)
        for a, b in up: g[int(a * SR):int(b * SR)] = 0.3
        k = SR // 8; g = np.convolve(g, np.ones(k) / k, 'same'); g[:k] = 0.13; g[-k:] = g[-2 * k]
        out = v * 1.15 + o + mus[:N] * g + (bed[:N] if bed is not None else 0)
        out[-int(0.12 * SR):] *= np.linspace(1, 0, int(0.12 * SR)); 
        out = ff(out, 'loudnorm=I=-16:TP=-2:LRA=9')[:N]
        wavfile.write((f'../public/{name}.wav' if '-ses-' not in name else f'../out/{name}.wav'), SR, (np.clip(out, -1, 1) * 32767).astype(np.int16))
        if '-ses-' in name: return print(name, round(total, 2))
        json.dump(dict(total=round(total, 3), frames=int(total * FPS), lines=s.lines, cues={a: round(b, 3) for a, b in s.cues.items()}, amp=[round(float(x), 3) for x in np.clip(amp / 0.2, 0, 1)]), open(f'../src/{name}.json', 'w'), ensure_ascii=False)
        print(name, round(total, 2), s.cues)

# ---------- CEPİ ----------
m = Mix(); c = m.cues; V = cepi_voice
e = m.say('c1', 0.12, V); m.fx(s_boing(), 0.0, .35)
c['dig1'] = e + 0.05; e2 = m.say('c2', e + 0.15, V); c['pop1'] = max(e2 + 0.1, c['dig1'] + 1.0)
for i in range(4): m.fx(s_glup(), c['dig1'] + 0.15 + i * 0.23, .35)
m.fx(s_pop(), c['pop1'], .7); m.fx(s_boing(), c['pop1'] + .05, .3)
e = m.say('c3', c['pop1'] + 0.4, V); m.fx(s_nope(), e - 0.05, .6); c['throw1'] = e + 0.1; m.fx(lp(s_whoosh(), 1400), c['throw1'], .8)
c['dig2'] = c['throw1'] + 0.2; c['pop2'] = c['dig2'] + 0.8
for i in range(3): m.fx(s_glup(), c['dig2'] + 0.1 + i * 0.22, .35)
m.fx(s_pop(1.2), c['pop2'], .7)
c['quack'] = c['pop2'] + 0.2; m.fx(s_softquack(), c['quack'], .8); m.fx(s_softquack(0.3), c['quack'] + .28, .8)
e = m.say('c4', c['quack'] + 0.65, V); c['hop'] = e + 0.05; m.fx(s_pop(.8), c['hop'], .4); m.fx(s_softquack(), c['hop'] + 0.5, .6)
c['dig3'] = c['hop'] + 0.35; e = m.say('c7', c['dig3'] + 0.05, V, False); c['pop3'] = max(e, c['dig3'] + 1.1)
for i in range(6): m.fx(s_glup(), c['dig3'] + i * 0.17, .3 + i * .06)
m.fx(s_pop(.6, .3), c['pop3'], .9); m.fx(lp(s_whoosh(.6), 1400), c['pop3'], .7)
e = m.say('c5', c['pop3'] + 0.45, V); c['dance'] = e; m.fx(lp(s_fanfare(), 1800), e - 0.1, .5)
m.say('c8', e + 0.7, V, False)
for i in range(4): m.fx(s_softquack(.13), e + 0.25 + i * 0.5, .35)
c['ask'] = e + 2.5; e = m.say('c6', c['ask'], V); c['wob'] = e; m.fx(s_glup(), e, .5); m.fx(s_glup(), e + .25, .55); m.fx(s_pop(1.4), e + .55, .6)
total = e + 0.95
r = rnd.normal(size=int((total + 1) * SR)); bed = bp(r, 300, 1800) * 0.009
m.write('cepi', total, lp(music(total, [[60, 64, 67, 72], [57, 60, 64, 69], [65, 69, 72, 77], [67, 71, 74, 79]], 120, False), 3200), bed, [(c['dance'], c['ask'])])

if VAR != 'A': sys.exit()
# ---------- ZUPPİ ----------
m = Mix(); c = m.cues; V = zuppi_voice
m.fx(s_ufo(), 0, .5); m.fx(s_pop(1.3), .32, .5)
e = m.say('z1', 0.4, V); m.fx(s_babble(6, 2), e + .05, .5)
c['mic'] = e + 0.55; m.fx(s_pop(), c['mic'], .4); e = m.say('z2', c['mic'] + 0.15, V); c['wrong1'] = e + 0.05; m.fx(s_buzz(), c['wrong1'], .45)
c['comb'] = c['wrong1'] + 0.55; m.fx(s_pop(1.2), c['comb'], .4); e = m.say('z3', c['comb'] + 0.1, V)
for i in range(5): m.fx(s_scrub(.14), c['comb'] + .35 + i * .3, .35)
e = max(e, c['comb'] + 1.7); m.fx(s_boing(), e - .25, .5); c['wrong2'] = e + 0.05; m.fx(s_buzz(), c['wrong2'], .45)
c['think'] = c['wrong2'] + 0.5; m.fx(s_babble(5, 5), c['think'], .4); e = m.say('z4', c['think'] + 0.4, V); c['ding'] = e + 0.05; m.fx(s_ding(), c['ding'], .7)
c['brush'] = c['ding'] + 0.45
for i in range(14): m.fx(s_scrub(), c['brush'] + .2 + i * .15, .6)
m.fx(s_babble(9, 8), c['brush'] + .4, .4)
c['shine'] = c['brush'] + 2.4; m.fx(s_spark(), c['shine'], .8); m.fx(s_fanfare(), c['shine'], .4)
e = m.say('z5', c['shine'] + 0.15, V); m.fx(s_spark(), e - .3, .5)
c['roll'] = e + 0.3; m.fx(s_pop(.8), c['roll'], .7); e = m.say('z6', c['roll'] + 0.3, V); e = m.say('z7', e + 0.05, V, False); c['end'] = e
total = e + 0.35
m.write('zuppi', total, music(total, [[62, 66, 69, 74], [67, 71, 74, 79], [64, 67, 71, 76], [69, 73, 76, 81]], 132, True), None, [(c['brush'], c['shine'])])
