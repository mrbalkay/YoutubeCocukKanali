"""Uzun video (Kapı'nın Doğum Günü), doğal seslerle: public/dogum.wav + src/dogum.json. Kullanım: python mix7.py"""
import shutil
s6 = open('mix6.py').read(); exec(s6[:s6.index('def b1():')])
v7 = open('voices7.py').read(); L7 = ast.literal_eval(v7[v7.index('L = {') + 4:v7.index('KIM =')].strip()); TEXT.update({k: v[1].replace('Skuişi', 'Squishi') for k, v in L7.items()})
s4 = open('mix4.py').read(); exec(s4[s4.index('def tick()'):s4.index('def yay(')])      # sayaç, üfleme, krema, alkış
def yay(g=.12): return ins('kahkaha', g)
OZ = {}
def raw(k):
    if k not in OZ: OZ[k] = sik(oku(f'raw7/{k}.wav', .15))
    return OZ[k]
class E7(E6):
    def say(s, k, at, cue=None, g=1.):
        k = '7' + k; x = raw(k) * g; w = k[1].lower(); d = len(x) / SR; s.vo.append((x, at, w)); s.C[cue or k] = at; s.C[(cue or k) + 'e'] = at + d
        s.lines.append(dict(id=k, start=round(at, 3), end=round(at + d, 3), text=TEXT[k])); return at + d
def parca(k, n):                                 # "Bir! İki! Üç!" gibi satırda n kelimenin başlangıçları (en uzun n-1 sessizlikten sonrası)
    x = raw('7' + k); e = np.convolve(np.abs(x), np.ones(1920) / 1920, 'same'); q = e < .12 * e.max(); r = []; i = 0
    while i < len(q):
        j = i
        while j < len(q) and q[j] == q[i]: j += 1
        if q[i] and i > 2400 and j < len(q) - 2400: r.append((j - i, j))
        i = j
    b = [0]
    for _, j in sorted(r, reverse=True):
        if len(b) < n and all(abs(j - v) > .28 * SR for v in b): b.append(j)
    b.sort()
    return [v / SR for v in b] if len(b) == n else [i * len(x) / SR / n for i in range(n)]
E = E7('L'); C = E.C; sessiz = []
def misafir(n, at, call, q, a, once=None, wait=2.4):
    C[n + 'kn'] = at; E.fx(ins('tik', .1), at, 1.7 if n == 'g' else 1.); e = at + .8
    if n == 'g': E.fx(ins('tik', .1), at + .5, 1.6)
    e = E.say(call, e, n + 'call')
    if once: e = E.say(once, e + .15, g=.8)
    C[n + 'clue'] = e + .05; E.fx(s_pop(), e + .1, .3); e = E.say(q, e + .4); C[n + 'wait'] = e
    for i in range(int(wait / .4)): E.fx(tick() if i % 2 == 0 else tock(), e + .25 + i * .4, .3)
    C[n + 'ans'] = e + wait; E.fx(s_ding(), e + wait - .05, .3); e = E.say(a, e + wait + .1); C[n + 'open'] = e - .1; E.fx(ins('gicirti', .06), e - .1); E.fx(ins('kapan', .1), e + 1.4, .7); return e + 1.0
def git(k, e): C[k] = e + .1; E.fx(ins('pat', .05), e + .15); return e
# 1 açılış
E.fx(jingle(), .4, .5); E.fx(ins('kikir1', .1), 1.6); C['t1'] = 3.2; e = E.say('K01', 3.5, 'q1'); e = E.say('K02', e + .3); C['hat'] = e - .3; E.fx(s_pop(), e - .3, .4); E.fx(s_spark(), e - .2, .3); e = E.say('K03', e + .7, 'q3')
# 2 Çilekli Squishi
e = misafir('c', e + .5, 'K04', 'K05', 'K06', 'C01'); e = E.say('C02', e, 'c9'); e = E.say('C03', e + .15); e = E.say('K07', e + .25); C['kutu'] = e + .2; E.fx(ins('skuis', .07), e + .2); E.fx(s_spark(), e + .4, .3); e = E.say('C04', e + .7); e = E.ses('kikir1', e + .05, 'c', 'kk'); e = E.say('K08', e + .05, 'gul1'); e = git('cgit', e)
# 3 Hapşu
e = misafir('h', e + 1.0, 'K09', 'K10', 'K11'); e = E.say('H01', e, 'h9'); e = E.say('K12', e + .2); e = E.say('H02', e + .2, 'h10'); C['ah'] = e - .3; e = E.hap('hapsu1', e + .05, 'h', 's1'); e = E.say('C05', e + .1); e = E.say('K13', e + .2); at = e + .25; e = E.say('K14', at)
for i, v in enumerate(parca('K14', 3)): C[f'r{i}'] = at + v; E.fx(s_ding(), at + v, .2)
e = E.say('H03', e + .3, 'h11'); e = E.ses('kikir2', e + .05, 'h', 'hk'); e = git('hgit', e)
# 4 Vıdı ile Bıdı
e = misafir('v', e + 1.0, 'K15', 'K16', 'K17'); e = E.say('V01', e, 'v1'); e = E.say('B01', e + .05); e = E.say('V02', e + .05); C['cek'] = e
for i in range(3): E.fx(ins('skuis', .04, 0, .6), e + i * .75)
e = E.say('B02', e + .1); e = E.say('K18', e + .05); C['ucus'] = max(e - .4, C['cek'] + 2.); e = C['ucus']; E.fx(ins('ruzgar', .12), e); E.fx(tone(300 + 500 * np.sin(np.pi * T(1.5) / 1.5), 1.5) * env(int(1.5 * SR), .1, .2) * .3, e, .35); C['kondu'] = e + 1.6; E.fx(ins('pat', .12), e + 1.6); E.fx(s_spark(), e + 1.7, .3)
e = E.say('C06', e + 2.0); e = E.say('B03', e + .3); e = E.say('V03', e + .15); e = E.say('K19', e + .1); e = E.ses('kikirb', e + .1, 'b', 'bk'); e = git('vgit', e)
# 5 Gümbür
e = misafir('g', e + 1.0, 'K20', 'K21', 'K22'); e = E.say('G01', e + .1, 'g10'); at = e + .2; e = E.say('G02', at); C['kur'] = at + .1; e = E.say('K23', e + .3, 'q18'); e = E.say('G03', e + .4); e = E.ses('kapigul', e + .2, 'k', 'gul2', g=.1, b=2.4); C['gul3'] = C['gul2']; e = E.say('K24', e); e = git('ggit', e)
# 6 Cepi ve Horul
e = misafir('e', e + 1.1, 'K25', 'K26', 'K27'); C['egel'] = e; e = E.say('E01', e + .4, 'e7'); C['dig1'] = e + .1; E.fx(ins('skuis', .05, 0, .8), e + .15); C['pop1'] = e + .95; E.fx(s_pop(), e + .95, .5); e = E.say('E02', e + 1.15); E.fx(s_softquack(), e, .6); E.fx(s_softquack(), e + .28, .6); C['quack'] = e
e = E.say('K28', e + .7); C['dig2'] = e + .1; E.fx(horla(), e + .4, .6); e = E.say('E03', e + .3); C['horul'] = e + .3; E.fx(s_pop(.6), e + .3, .6); E.fx(s_boing(), e + .4, .4); E.fx(thud(), e + .95, .7); e = E.say('E04', e + 1.1, 'e8'); E.fx(horla(1), e + .1); e = E.say('O01', e + 2.0)
C['dig3'] = e + .3; E.fx(ins('skuis', .05, 0, .8), e + .35); e = E.say('E05', e + 1.0, 'e9'); e = E.say('K29', e + .2); C['say'] = e; at = e + .55; e = E.say('K30', at)
for i, v in enumerate(parca('K30', 5)): C[f'm{i}'] = at + v; E.fx(s_pop(1 + i * .15), at + v, .4)
C['yak'] = e + .3; E.fx(s_spark(), e + .3, .4); e += 1.3
# 7 mumlar
C['uf'] = e; e = E.say('K31', e + .3); e = E.say('C07', e + .1); C['u1'] = e + .2; E.fx(blow(.7), e + .2, .5); e = E.say('V04', e + 1.0); C['u2'] = e + .2; E.fx(blow(.7), e + .2, .5); e = E.say('B04', e + 1.0); C['u3'] = e + .2; E.fx(blow(.5), e + .2, .5)
e = E.say('K32', e + 1.0, 'q27'); e = E.say('G04', e + .2, 'g13'); C['u4'] = e + .1; E.fx(blow(1.3), e + .1, .8); C['kork'] = e + 1.5; e = E.say('G05', e + 1.6, 'g6'); e = E.say('H04', e + .4, 'h12'); C['c14'] = e + .1; e = E.say('C08', e + .1); C['c14e'] = e; e = E.say('H05', e + .15); C['ah2'] = e - .4; ah2 = e
e = E.hap('hapsu2', e + .2, 'h', 'bum'); pk = C['bum']; sessiz.append((ah2 - .3, pk + 4.)); E.fx(ins('ruzgar', .15), pk - .1); [E.fx(splat(), pk + .25 + i * .13, .4) for i in range(6)]
C['bak'] = pk + 1.2; E.fx(tick(), pk + 1.7, .25); E.fx(tick(), pk + 2.2, .25); C['uyan'] = pk + 2.9; e = E.say('O02', pk + 2.9); C['ye'] = e; E.fx(ins('yut', .1), e + .25); e = E.say('O03', e + .9, 'o6'); C['gul4'] = e; a = E.ses('kahkaha', e + .1, 'c', 'gk'); b = E.ses('kapigul', e + .3, 'k', 'gk2', g=.09); C['gul4e'] = max(a, b); e = E.say('H06', C['gul4e'] - .2, 'h13'); e = E.say('K33', e + .4, 'q28')
# 7b hafıza oyunu
e = E.say('K34', e + .6, 'q40')
for n, (a, b) in enumerate([('K35', 'K36'), ('K37', 'K38'), ('K39', 'K40')]):
    C[f'x{n}kn'] = e + .35; E.fx(s_pop(), e + .35, .3); e = E.say(a, e + .6); C[f'x{n}wait'] = e
    for i in range(6): E.fx(tick() if i % 2 == 0 else tock(), e + .25 + i * .4, .3)
    C[f'x{n}ans'] = e + 2.5; E.fx(s_ding(), e + 2.45, .3); e = E.say(b, e + 2.6); e = E.ses(['kikir2', 'kikirb', 'kikir1'][n], e + .05, 'hbe'[n], f'xk{n}') if n != 2 else e; e += .3
# 8 dans
e = E.say('K41', e + .5, 'q29'); C['dans'] = D = e + .3; B = .5; bar = 4 * B
for c, k, m in (('zip', 'K42', 2), ('don', 'K43', 6), ('alk', 'K44', 10)): C[c] = D + m * bar; E.say(k, C[c] - .2)
for i in range(16): E.fx(clap(), C['alk'] + i * B, .6)
C['dur'] = D + 14 * bar; e = E.say('K45', C['dur'] + .05, 'q33'); E.fx(horla(), e + .4); C['dursn'] = e + .4; e = E.say('C09', e + 2.7, 'gul7'); C['dev'] = e + .3; C['bit'] = C['dev'] + 6 * bar; [E.fx(clap(), C['dev'] + i * B, .4) for i in range(24)]; E.ses('kahkaha2', C['bit'] - .3, 'c', 'dk', g=.1, b=2.4)
# 9 kapanış
C['aksam'] = C['bit'] + 2.2; e = E.say('K46', C['aksam'] + .6); C['kn'] = e + 1.0; E.fx(ins('tik', .1), e + 1.0); C['iz'] = 0; e = E.say('K47', e + 2.1); C['iz'] = e - .5; E.fx(s_ufo(1.2), e - .4, .4); e = E.say('C10', e + .5, g=.8); C['son'] = e + 1.3; E.fx(jingle(), e + 1.3, .5); total = e + 5.6; sessiz.append((C['kn'] - .3, C['son']))
a = s4.index('# müzik:'); b = s4.index("E.write(total"); exec(s4[a:b].replace('* .085', '* .05').replace('int(5 * bar', 'int(6 * bar'))
for k in [k for k in C if k.startswith('7')]: C.pop(k)
E.write(total, HAPPY, 112, bed, g=0); d = ALL['L']; shutil.move('../public/hL.wav', '../public/dogum.wav'); json.dump(d, open('../src/dogum.json', 'w'), ensure_ascii=False)
