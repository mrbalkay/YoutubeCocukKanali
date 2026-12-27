"""Beş Shorts'un yeni ses karışımı: doğal replikler (raw6/) + gerçek kayıtlar (insan/). public/h{1,2,4,5,6}.wav, src/hikayeler.json. Kullanım: python mix6.py [bölüm no ...]"""
import sys
src5 = open('mix5.py').read(); exec(src5[:src5.index('ALL = globals()')])
v6 = open('voices6.py').read(); L6 = ast.literal_eval(v6[v6.index('L = {') + 4:v6.index('KIM =')].strip().removesuffix('')); TEXT.update({k: v[1] for k, v in L6.items()})
class E6(E5):
    def say(s, k, at, cue=None, g=1.):
        x = sik(oku(f'raw6/{k}.wav', .15)) * g; w = 'k' if k[:3] == 'son' else k[1].lower(); d = len(x) / SR; s.vo.append((x, at, w))
        for q in {cue or k, k}: s.C[q] = at; s.C[q + 'e'] = at + d
        s.lines.append(dict(id=k, start=round(at, 3), end=round(at + d, 3), text=TEXT[k])); return at + d
    def tik(s, g=1.): s.fx(ins('tik', .1), .1, g); return .75
    def ac(s, e): s.C['open'] = e - .1; s.fx(ins('gicirti', .06), e - .1); s.C['shut'] = e + 1.25; s.fx(ins('kapan', .1), e + 1.5, .7); return e + .85
    def hap(s, k, at, w, cue):                  # gerçek hapşırık; en gürültülü an sahnedeki patlama
        x = ins(k, .16); s.vo.append((x, at, w)); p = at + np.argmax(np.convolve(np.abs(x), np.ones(2400) / 2400, 'same')) / SR - .05; s.C[cue] = p; s.lines.append(dict(id=cue, start=round(max(at, p - .1), 3), end=round(p + .9, 3), text='Hapşuuu!')); s.fx(s_spark(), p + .15, .25); s.fx(ins('ruzgar', .05), p - .2); return max(at + len(x) / SR, p + .7)
    def son(s, e, k='son1'): s.C['end'] = e + .2; s.fx(ins('tik', .1), e + .3); e = s.say(k, e + 1.0); return e + 1.2
def horla(n=0, g=.1): x = ins('horla', g); return x[:int(2.6 * SR)] if n == 0 else x[int(5.3 * SR):]
def b1():
    E = E6(1); C = E.C; e = E.say('1K1', E.tik()); e = E.say('1H1', e + .15, g=.85); e = E.say('1K2', e + .1); e = E.say('1H2', e + .15, g=.85); e = E.ses('kapigul', e + .05, 'k', 'g0', g=.09, b=1.5); e = E.ac(e); e = E.say('1H3', e, 'h1')
    C['itch'] = e + .1; e = E.say('1H4', e + .15); C['ah'] = e - .2; e = E.hap('hapsu1', e + .1, 'h', 's1'); e = E.say('1H5', e + .15, 'h5'); e = E.say('1K3', e + .15); C['ah2'] = e; e = E.say('1H6', e + .1); e = E.hap('hapsu2', e + .1, 'h', 's2')
    e = E.say('1H7', e + .15, 'h7'); e = E.ses('kapigul', e + .1, 'k', 'g1', g=.1, b=2.2); C['ah3'] = e + .1; e = E.say('1K4', e + .15); e = E.hap('kapihapsu', e + .05, 'k', 's3'); e = E.say('1H8', e + .15, 'h8'); e = E.ses('kahkaha2', e + .05, 'h', 'g2', g=.1, b=2.4); e = E.say('1K5', e - .3); E.write(E.son(e), HAPPY, 104, g=.05)
def b2():
    E = E6(2); C = E.C; e = E.say('2K1', E.tik(1.5) + .1); e = E.say('2G1', e + .2); e = E.say('2K2', e + .25); e = E.ac(e); e = E.say('2G2', e, 'g5'); C['r1'] = e + .3; E.fx(ins('karin', .13, 0, 1.3), e + .3); e = E.say('2G3', e + 1.5)
    C['r2'] = e + .2; E.fx(ins('karin', .17, .4, 2.0), e + .2); e = E.say('2G4', e + 1.3, 'g7'); e = E.say('2K3', e + .2); C['r3'] = e + .2; E.fx(ins('karin', .13, 1.0), e + .2); e = E.say('2K4', e + 1.5); e = E.say('2G5', e + .3, 'g8'); C['cookie'] = e + .15; E.fx(s_pop(), e + .15, .4); C['eat'] = e + .8; E.fx(ins('ye', .1, 0, 1.6), e + .75)
    C['ate'] = e + 2.2; e = E.say('2G6', e + 2.4, 'g9'); e = E.ses('kapigul', e + .1, 'k', 'g1', g=.1, b=2.0); e = E.say('2K5', e + .05); E.write(E.son(e, 'son2'), NIGHT, 84, g=.05)
def b4():
    E = E6(4); C = E.C; e = E.say('4K1', E.tik()); e = E.say('4V1', e + .1, g=.85); e = E.say('4B1', e, g=.85); e = E.say('4V2', e + .05, g=.85); e = E.say('4B2', e, g=.85); e = E.say('4K2', e + .1); e = E.ac(e); C['rain'] = e + .1; e = E.say('4K3', e + .5); C['umb'] = e - .2; E.fx(s_pop(), e - .2, .5)
    e = E.say('4V3', e + .3); e = E.say('4B3', e); C['tug'] = e; e = E.say('4V4', e + .1); e = E.say('4B4', e); C['fly'] = max(e, C['tug'] + 1.5); E.fx(ins('ruzgar', .12), C['fly'] - .3); e = E.say('4V5', C['fly'] + .5); C['wet'] = e; e = E.say('4K4', e + .3); e = E.say('4B5', e + .4); e = E.say('4V6', e + .4); C['dance'] = e
    for i in range(3): E.fx(ins('sicra', .09), e + .05 + i * .75)
    E.fx(ins('su', .08), e + 1.4); e = E.ses('kikirb', e + .5, 'b', 'g1', g=.12); e = E.say('4B6', e + .05); C['sun'] = e; e = E.ses('kahkaha', e + .05, 'v', 'g2', g=.1); e = E.say('4K5', e); tot = E.son(e, 'son2'); n = int(tot * SR) + SR; tt = np.arange(n) / SR; r = (lp(rnd.normal(size=n), 5000) - lp(rnd.normal(size=n), 400)) * .012 * np.clip((tt - C['rain']) / .6, 0, 1) * np.clip((C['sun'] + .5 - tt) / .8, 0, 1); E.write(tot, HAPPY, 110, r, g=.045)
def b5():
    E = E6(5); C = E.C; e = E.say('5K1', E.tik()); e = E.say('5E1', e + .15, g=.85); e = E.say('5K2', e + .15); e = E.say('5E2', e + .1, g=.85); e = E.ac(e); e = E.say('5E3', e, 'e2'); C['e2'] = e - 1.
    for n, k in ((1, '5E4'), (2, '5E5')):
        C[f'dig{n}'] = e + .1; E.fx(ins('skuis', .05, 0, .8), e + .15); C[f'pop{n}'] = e + 1.0; E.fx(s_pop(), e + 1.0, .5); e = E.say(k, e + 1.15)
        if n == 1: e = E.say('5K3', e + .15)
    C['quack'] = e; E.fx(s_softquack(), e, .7); E.fx(s_softquack(), e + .28, .7); C['sn1'] = e + .9; E.fx(horla(), e + .9); e = E.say('5K4', e + 3.0); C['snx'] = e; E.fx(horla(1), e + .1); e = E.say('5E6', e + 1.6, 'e5'); C['head'] = e + .15; E.fx(s_pop(.7), e + .15, .5); e = E.say('5E7', e + .4); e = E.say('5O1', e + .4); C['sn2'] = e; E.fx(horla(), e + .1); C['e6'] = e + 1.6
    a = E.ses('sss', e + 1.7, 'x', g=.05); E.lines.append(dict(id='sus', start=round(e + 1.7, 3), end=round(a, 3), text='Şşşş!')); e = E.say('5E8', a + .1, g=.7); C['sn3'] = e + .1; E.fx(horla(1), e + .1, .7); E.write(E.son(e + 1.4), HAPPY, 100, g=.045)
def b6():
    E = E6(6); C = E.C; E.fx(horla(), .1, .8); E.tik(.5); e = E.say('6K1', 1.6); e = E.ac(e); C['sn1'] = e; E.fx(horla(), e); e = E.say('6K2', e + 2.4); e = E.say('6O1', e + .5); C['sn2'] = e; E.fx(horla(1), e + .1); e = E.say('6K3', e + 1.9); e = E.say('6O2', e + .5); e = E.say('6K4', e + .4); e = E.say('6K5', e + .15, 'k13', g=1.4); C['wake'] = e - .2; E.fx(s_boing(), e - .2, .4); e = E.say('6O3', e + .6, 'o2')
    C['k14'] = e + .3; e = E.ses('esne', e + .3, 'k', 'es', g=.1); e = E.say('6K6', e + .1); C['k14e'] = e; C['ksn'] = e + .1; E.fx(horla(), e + .1); e = E.say('6O4', e + 2.4, 'o3'); e = E.say('6O5', e + .3); C['sleep'] = e; E.fx(horla(1), e + .4); C['end'] = e + .5; E.write(e + 3.0, LULL, 80, g=.06)
ALL = {int(k): v for k, v in json.load(open('../src/hikayeler.json')).items()}
for n in sys.argv[1:] or '12456': globals()['b' + n]()
json.dump(ALL, open('../src/hikayeler.json', 'w'), ensure_ascii=False)
