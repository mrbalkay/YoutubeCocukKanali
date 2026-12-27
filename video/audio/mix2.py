"""Dört yeni karakterin tanıtım klipleri: ses karışımı ve zaman çizelgesi (src/tanitim.json)."""
exec(open('mix.py').read().split('# ---------- CEPİ')[0])      # ortak ses araçları
def rd(k):
    sr, x = wavfile.read(f'raw2/{k}.wav'); x = x.squeeze().astype(np.float64) / (32768 if x.dtype == np.int16 else 1)
    x = resample_poly(x, 2, 1); e = np.convolve(np.abs(x), np.ones(960) / 960, 'same'); on = np.where(e > 0.015)[0]; a = max(0, on[0] - 1200)
    q = e[on[0]:] < 0.025; run = 0; end = on[-1] + 2400
    for i in range(0, len(q), 240):
        run = run + 240 if q[i] else 0
        if run >= 1.0 * SR: end = min(end, on[0] + i - run + 3400); break
    x = x[a:end].copy(); x[-1500:] *= np.linspace(1, 0, 1500); return x
def nat(x, pitch=0, extra=''):
    if pitch: x = ff(x, f'rubberband=pitch={2 ** (pitch / 12):.4f}')
    x = x * .15 / np.sqrt(np.mean(x[np.abs(x) > .01] ** 2)); x = deess(x)
    x = ff(x, 'highpass=f=80,bass=g=2:f=250,treble=g=-3:f=5500,lowpass=f=9500,acompressor=threshold=0.18:ratio=2.5:attack=8:release=120' + extra)
    return x * .15 / np.sqrt(np.mean(x[np.abs(x) > .01] ** 2))
CAP = {'c1': 'Merhaba! Ben Çilek!', 'c2': 'Şimdi ne olayım?', 'c3': 'Yıldız oldum!', 'c4': 'Şimdi de kalp!', 'h1': 'Selam! Ben Hapşu!', 'h2': 'Eyvah, burnum kaşındı!', 'h3': 'Haa... haaa... hapşuuu!', 'h4': 'Aaa! Baloncuk çıktı!',
  'g1': 'Ben Gümbür! En cesur canavar benim!', 'g2': 'Aaa! Kelebek! Anneciğim!', 'g3': 'Şey... gitti mi?', 'v1': 'Vıdı vıdı vıdı?', 'b1': 'Bıdı! Bıdı bıdı!', 'v2': 'Vıdı! Vıdı vıdı!', 'b2': 'Ooo! Bıdı bıdı.', 'v3': ''}
def squish(d=.3): t = T(d); return lp(tone(150 + 230 * np.sin(np.pi * t / d) + 60 * np.sin(2 * np.pi * 14 * t), d), 1500) * env(len(t), .03, .12)
def flutter(d=1.0): t = T(d); return lp(rnd.normal(size=len(t)), 900) * (np.sin(2 * np.pi * 15 * t) > 0) * env(len(t), .1, .3) * .3
def thud(): t = T(.45); return np.sin(2 * np.pi * np.cumsum(95 * np.exp(-t * 5) + 38) / SR) * np.exp(-t * 7)
def sneeze(): t = T(.55); return lp(rnd.normal(size=len(t)), 2200) * np.exp(-t * 7) * env(len(t), .008, .1) * .9
ev, voice, lines, C = [], [], [], {}
def fx(x, at, g=.5): ev.append((x, at, g))
def say(k, at, pitch=0):
    x = nat(rd(k), pitch); d = len(x) / SR; voice.append((x, at, k[0])); lines.append(dict(id=k, start=round(at, 3), end=round(at + d, 3), text=CAP[k])) if CAP[k] else None; return at + d
# 1 Hapşu
C['s1'] = 0; e = say('h1', .35); fx(s_pop(), .1, .4); C['itch'] = e + .15; e = say('h2', e + .2); C['ah'] = e + .15; s = e + .2; e = say('h3', s)
v = voice[-1][0]; w = np.convolve(np.abs(v), np.ones(4800) / 4800, 'same'); C['sneeze'] = s + (np.argmax(w[len(w) // 2:]) + len(w) // 2) / SR - .12
fx(sneeze(), C['sneeze'], .6); fx(lp(s_whoosh(.6), 1400), C['sneeze'], .7)
for i in range(9): fx(s_pop(1 + (i % 4) * .2, .1), C['sneeze'] + .35 + i * .19, .25)
C['h4'] = max(e, C['sneeze'] + .5) + .15; e = say('h4', C['h4']); 
# 2 Çilek
C['s2'] = e + .6; b = C['s2']; fx(squish(), b + .05, .4); e = say('c1', b + .35); e = say('c2', e + .15); C['star'] = e + .15; fx(squish(.4), C['star'], .6); fx(s_spark(), C['star'] + .2, .35); e = say('c3', C['star'] + .35)
C['heart'] = e + .25; fx(squish(.4), C['heart'], .6); fx(s_spark(), C['heart'] + .2, .35); e = say('c4', C['heart'] + .3)
# 3 Gümbür
C['s3'] = e + .6; b = C['s3']; fx(thud(), b + .15, .9); fx(thud(), b + .5, .8); e = say('g1', b + .6); C['fly'] = e - .5; fx(flutter(1.6), C['fly'], .5); C['scare'] = e + .35; fx(s_boing(), C['scare'], .4); e = say('g2', C['scare']); C['hide'] = e; fx(thud(), e + .1, .7); e = say('g3', e + .55); C['g3e'] = e
# 4 Vıdı ile Bıdı
C['s4'] = e + .7; b = C['s4']; fx(s_pop(), b + .25, .5); C['cookie'] = b + .25; e = say('v1', b + .45, 2.5); C['b1'] = e + .05; e = say('b1', C['b1'], -1); C['tug'] = e + .1
for i in range(4): fx(squish(.2), C['tug'] + i * .24, .4)
e = say('v2', C['tug'] + .05, 2.5); C['snap'] = max(e, C['tug'] + 1.0); fx(s_pop(1.3), C['snap'], .8); e = say('b2', C['snap'] + .35, -1); C['hug'] = e; e = say('v3', e + .05, 3); fx(s_spark(), C['hug'], .4)
total = e + .7; C['end'] = total; N = int(total * SR); V = np.zeros(N); O = np.zeros(N); amps = {}
for x, a, who in voice: i = int(a * SR); x = x[:N - i]; V[i:i + len(x)] += x; amps.setdefault(who, np.zeros(N))[i:i + len(x)] += x
for x, a, g in ev: i = int(a * SR); x = x[:N - i]; O[i:i + len(x)] += x * g
mus = lp(music(total, [[60, 64, 67, 72], [65, 69, 72, 77], [57, 60, 64, 69], [67, 71, 74, 79]], 112, False), 3000)[:N]
out = ff(V * 1.15 + O + mus * .11, 'loudnorm=I=-16:TP=-2:LRA=9')[:N]; out[-9600:] *= np.linspace(1, 0, 9600)
wavfile.write('../public/tanitim.wav', SR, (np.clip(out, -1, 1) * 32767).astype(np.int16)); F = int(total * FPS)
amp = {k: [round(float(min(1, np.sqrt(np.mean(a[f * 1600:(f + 1) * 1600] ** 2)) / .2)), 3) for f in range(F)] for k, a in amps.items()}
json.dump(dict(total=total, frames=F, lines=lines, cues={k: round(float(v), 3) for k, v in C.items()}, amp=amp), open('../src/tanitim.json', 'w'), ensure_ascii=False); print(round(total, 1), C)
