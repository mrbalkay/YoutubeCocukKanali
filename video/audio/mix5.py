"""Örnek bölüm (Çilekli Squishi, saklambaç): doğal replikler (raw5/) + gerçek insan sesleri (insan/). public/h7.wav, src/ornek.json"""
import os
src = open('mix3.py').read(); exec(src[:src.index('# 1 Hapşu')])
import ast; v5 = open('voices5.py').read(); L5 = ast.literal_eval(v5[v5.index('L = {') + 4:v5.index('SOYLE =')].strip()); TEXT.update({k: v[1] for k, v in L5.items()})
def oku(p, hedef=.12):
    sr, x = wavfile.read(p); x = x.squeeze().astype(np.float64) / (32768 if x.dtype == np.int16 else 1); assert sr == SR, sr
    e = np.convolve(np.abs(x), np.ones(960) / 960, 'same'); on = np.where(e > .035 * e.max())[0]; x = x[max(0, on[0] - 960):on[-1] + 2400].copy(); n = min(1200, len(x) // 4); x[-n:] *= np.linspace(1, 0, n); x[:240] *= np.linspace(0, 1, 240)
    a = np.sort(np.abs(x))[int(len(x) * .5):]; return x * hedef / (np.sqrt((a ** 2).mean()) + 1e-9)
def sik(x, en=.3):                             # replik içindeki uzun sessizliği kısalt (nefes payı kalır)
    e = np.convolve(np.abs(x), np.ones(1920) / 1920, 'same'); e = e < .07 * e.max(); o = []; i = 0; b = int(en * SR)
    while i < len(x):
        j = i
        while j < len(x) and e[j] == e[i]: j += 1
        if e[i] and j - i > b: h = b // 2; p1 = x[i:i + h].copy(); p2 = x[j - h:j].copy(); p1[-480:] *= np.linspace(1, 0, 480); p2[:480] *= np.linspace(0, 1, 480); o += [p1, p2]
        else: o.append(x[i:j])
        i = j
    return np.concatenate(o)
def ins(k, g=.12, a=0, b=99): return oku(f'insan/{k}.wav', g)[int(a * SR):int(b * SR)]
class E5(Ep):
    def say(s, k, at, cue=None, g=1.):          # ses perdesiyle oynanmaz: kayıt olduğu gibi kalır
        x = sik(oku(f'raw5/{k}.wav', .15)) * g; w = 'k' if k[0] == 'K' else 'c'; d = len(x) / SR; s.vo.append((x, at, w)); s.C[cue or k] = at; s.C[(cue or k) + 'e'] = at + d
        s.lines.append(dict(id=k, start=round(at, 3), end=round(at + d, 3), text=TEXT[k])); return at + d
    def ses(s, k, at, w, cue=None, g=.12, a=0, b=99):   # gerçek gülme vb.: ağız da oynar
        x = ins(k, g, a, b); s.vo.append((x, at, w)); s.C[cue or k] = at; s.C[(cue or k) + 'e'] = at + len(x) / SR; return at + len(x) / SR
ALL = globals().get('ALL', {}); E = E5(7); C = E.C
E.fx(ins('tik', .1), .1, 1.); e = E.say('K1', .75); e = E.say('S1', e + .15, g=.75); e = E.say('K2', e + .12); e = E.say('S2', e + .1, g=.8); C['open'] = e - .1; E.fx(ins('gicirti', .06), e - .1); C['shut'] = e + 1.25; E.fx(ins('kapan', .1), e + 1.5, .7); e = E.ses('kikir1', e + .15, 'c', 'g1'); e = max(e, C['open'] + 1.0)
e = E.say('S3', e + .05); e = E.say('K3', e + .15); C['k6'] = e; C['sus'] = e + .1; e = E.ses('sss', e + .15, 'x', g=.05); C['suse'] = e; E.lines.append(dict(id='sus', start=round(C['sus'], 3), end=round(e, 3), text='Şşşş!')); e = E.say('S4', e + .1, g=.7)
C['hide1'] = e + .1; E.fx(ins('skuis', .07), e + .1); C['k6e'] = 0; e = E.say('K4', e + .35); C['k6'] = C['K4']; C['k6e'] = e - .7
e = E.ses('kikir2', e + .3, 'c', 'g2', g=.09); C['k7'] = C['g2']; e = E.say('K5', e + .2); e = E.ses('kikir1', e + .1, 'c', 'g3'); C['c6'] = e + .1; E.fx(ins('pat', .08), e + .1); e = E.say('S5', e + .1); C['c6e'] = e
e = E.say('K6', e + .15); C['c7'] = e + .1; e = E.say('S6', e + .15); C['c7e'] = e + .25; C['gulp'] = e + .65; E.fx(ins('yut', .13), e + .45); e += 1.35
C['hide3'] = e; E.fx(ins('skuis', .07), e); e = E.say('K7', e + .2); C['k6c'] = C['K7']; C['k6ce'] = e - .6; C['k9'] = e + .4; e = E.say('K8', e + .4); C['k9e'] = e; e = E.ses('kikir2', e + 1.0, 'c', 'g4', g=.08)
C['reveal'] = e + .3; E.fx(ins('pat', .1), e + .3); E.fx(s_spark(), e + .3, .2); e = E.say('S7', e + .35); e = E.say('K9', e + .15); e = E.say('S8', e + .1); C['gul'] = e; e1 = E.ses('kahkaha', e + .05, 'c', 'g5'); e2 = E.ses('kapigul', e + .35, 'k', 'g6', g=.1); e = max(e1, e2)
for a in ('hide2', 'back', 'k8', 'k6b', 'k6be'): C[a] = 900.
C['end'] = e + .2; E.fx(ins('tik', .1), e + .3); e = E.say('K10', e + 1.0); E.write(e + 1.3, HAPPY, 100, g=.05); json.dump(ALL[7], open('../src/ornek.json', 'w'), ensure_ascii=False)
