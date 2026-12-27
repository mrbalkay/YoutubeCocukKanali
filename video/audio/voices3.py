"""'Tık Tık Kim Geldi?' ilk 6 hikâyenin replikleri. Kullanım: python voices3.py [satır adları]"""
import voices2 as v, sys, os, difflib, torch, torchaudio as ta
v.REF.update({'kapi': (1, -1.5), 'horul': (-5, -1.5), 'cepi': (4, 1)})
L = {
 'kapi': {'k1': 'Tık tık! Kim geldi?', 'k2': 'Aaa! Yine kim geldi?', 'k3': 'Çok yaşa!', 'k4': 'Haa... haaa... hapşuuu!', 'k5': 'Gümbür, o senin karnın!', 'k6': 'Bir, iki, üç!',
   'k7': 'Buldum! Kirazın görünüyor!', 'k8': 'Yine buldum!', 'k9': 'Aaa! Çilek kayboldu!', 'k10': 'Eyvah! Yağmur başladı!', 'k11': 'Horul, uyan!', 'k12': 'Haydi çocuklar, hep beraber!', 'k13': 'Uyan! Uyaaan!', 'k14': 'Benim de uykum geldi.', 'k15': 'Ha ha ha ha!'},
 'hapsu': {'h5': 'Aaa! Her yer pembe oldu!', 'h6': 'Haa... hapşuuu!', 'h7': 'Aaa! Ben de sarı oldum!', 'h8': 'Kapı da hapşırdı! Hi hi hi!'},
 'gumbur': {'g4': 'Gümbür geldi! Güm güm!', 'g5': 'Ben hiçbir şeyden korkmam!', 'g6': 'Aaa! O ses ne?', 'g7': 'Anneciğim! Canavar geldi!', 'g8': 'Karnım mı? Acıkmışım!', 'g9': 'Oh! Çok güzeldi!'},
 'cilek': {'c1': 'Merhaba! Ben Çilek!', 'c5': 'Saklambaç oynayalım mı?', 'c6': 'Olamaz!', 'c7': 'Kirazımı yuttum!', 'c8': 'Buradayım! Hi hi hi!'},
 'vidi': {'v4': 'Vıdı vıdı!', 'v5': 'Vıdııı! Vıdı!'}, 'bidi': {'b3': 'Bıdı bıdı bıdı!', 'b4': 'Bıdııı!', 'b5': 'Ha ha ha ha!'},
 'cepi': {'e1': 'Selam! Ben Cepi!', 'e2': 'Bakalım cebimde ne var?', 'e3': 'Aaa! Muz çıktı!', 'e4': 'Ördek çıktı!', 'e5': 'Aaa! Cebim horluyor!', 'e6': 'Şşş! İçeride biri uyuyor.'},
 'horul': {'o1': 'Beş dakika daha.', 'o2': 'Günaydın! Horul uyandı!', 'o3': 'Şşş! Kapı uyudu.', 'o4': 'İyi geceler.'}}
if __name__ == '__main__':
    torch.set_num_threads(4); want = sys.argv[1:]; seeds = range(51, 57) if want else range(41, 45)
    asr = v.WhisperModel('small', device='cpu', compute_type='int8'); m = v.ChatterboxMultilingualTTS.from_pretrained(device='cpu')
    for ch, d in L.items():
        ks = [k for k in d if not want or k in want]
        if not ks: continue
        if not os.path.exists(f'ref/{ch}.wav'): v.make_ref(ch, *v.REF[ch])
        m.prepare_conditionals(f'ref/{ch}.wav', exaggeration=.6)
        for k in ks:
            best = (-1, '', 0)
            for s in seeds:
                torch.manual_seed(s); w = m.generate(d[k], language_id='tr', exaggeration=.7, cfg_weight=.5, temperature=.7)
                got = ' '.join(q.text for q in asr.transcribe(ta.functional.resample(w, m.sr, 16000)[0].numpy(), language='tr')[0])
                r = difflib.SequenceMatcher(None, v.clean(d[k]), v.clean(got)).ratio()
                if r > best[0]: best = (r, got, w.shape[1] / m.sr); ta.save(f'raw3/{k}.wav', w, m.sr)
                if r > .93 or ch in ('vidi', 'bidi'): break
            print(k, round(best[0], 2), round(best[2], 1), best[1], flush=True)
