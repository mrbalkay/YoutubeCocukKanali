"""Uzun video 1 'Kapı'nın Doğum Günü' replikleri. Kullanım: python voices4.py [satır adları]
Her satırın sözcük zamanları raw4/words.json'a yazılır (kuyruk kesme, sayma ve renk anları için)."""
import voices2 as v, voices3, sys, os, json, difflib, torch, torchaudio as ta
L = {
 'kapi': {'q1': 'Merhaba çocuklar! Ben Kapı!', 'q2': 'Bugün benim doğum günüm!', 'q3': 'Bakalım partiye kim gelecek?', 'q4': 'Bu kimin kirazı?', 'q5': 'Bildiniz! Çilek geldi!', 'q6': 'Hani? Hediye yok!',
  'q7': 'Bu uzun burun kimin?', 'q8': 'Evet! Hapşu geldi!', 'q9': 'Ama bu balonlar bembeyaz!', 'q10': 'Kırmızı! Sarı! Mavi!', 'q13': 'İki tane gaga! Bunlar kim?', 'q14': 'Vıdı ile Bıdı geldi!', 'q15': 'Dikkat! Pasta düşecek!',
  'q16': 'Bu kocaman ayak kimin?', 'q17': 'Evet! Gümbür geldi!', 'q18': 'Ama bu yarım!', 'q19': 'Bu muz kimin?', 'q20': 'Evet! Cepi geldi!', 'q21': 'Bir, iki, üç, dört, beş!', 'q26': 'Haydi, mumları üfleyelim!', 'q27': 'Olmadı! Mumlar sönmüyor!',
  'q28': 'Bu en güzel doğum günüm!', 'q29': 'Haydi çocuklar, dans edelim!', 'q30': 'Zıpla, zıpla, zıpla!', 'q31': 'Şimdi dön, dön, dön!', 'q32': 'Alkışla, alkışla!', 'q33': 'Dur! Kimse kıpırdamasın!', 'q34': 'İyi ki geldiniz arkadaşlar!', 'q35': 'Herkes burada. O zaman bu kim?',
  'q40': 'Şimdi bir oyun oynayalım!', 'q41': 'Balonları kim getirdi?', 'q42': 'Evet! Hapşu getirdi!', 'q43': 'Pastayı kim getirdi?', 'q44': 'Aferin! Vıdı ile Bıdı!', 'q45': 'Mumlar kimin cebindeydi?', 'q46': 'Evet! Cepinin cebindeydi!'},
 'cilek': {'c9': 'İyi ki doğdun Kapı!', 'c10': 'Sana hediye getirdim!', 'c11': 'Hediye benim!', 'c12': 'Oh! Pasta kurtuldu!', 'c14': 'Hayır! Hapşurma!'},
 'hapsu': {'h9': 'Sana balon getirdim!', 'h10': 'Eyvah! Burnum kaşındı!', 'h11': 'Rengârenk oldular!', 'h12': 'Bir de ben deneyeyim!', 'h13': 'Mumlar söndü! Hi hi hi!'},
 'gumbur': {'g10': 'İyi ki doğdun!', 'g11': 'Sana kurabiye getirdim!', 'g12': 'Şey... Yolda acıktım.', 'g13': 'Şimdi ben üfleyeceğim!'},
 'cepi': {'e7': 'Mumlar benim cebimde!', 'e8': 'Aaa! Bu Horul!', 'e9': 'İşte mumlar!'},
 'horul': {'o5': 'Mmm! Pasta mı var?', 'o6': 'Çok lezzetli!'}}
if __name__ == '__main__':
    v.REF.update(voices3.v.REF); torch.set_num_threads(4); want = sys.argv[1:]; seeds = range(71, 76) if want else range(61, 64)
    W = json.load(open('raw4/words.json')) if os.path.exists('raw4/words.json') else {}
    asr = v.WhisperModel('small', device='cpu', compute_type='int8'); m = v.ChatterboxMultilingualTTS.from_pretrained(device='cpu')
    for ch, d in L.items():
        ks = [k for k in d if (k in want if want else not os.path.exists(f'raw4/{k}.wav'))]
        if not ks: continue
        m.prepare_conditionals(f'ref/{ch}.wav', exaggeration=.6)
        for k in ks:
            best = (-1, '')
            for s in seeds:
                torch.manual_seed(s); w = m.generate(d[k], language_id='tr', exaggeration=.7, cfg_weight=.5, temperature=.7)
                ws = [(q.word.strip(), round(q.start, 2), round(q.end, 2)) for g in asr.transcribe(ta.functional.resample(w, m.sr, 16000)[0].numpy(), language='tr', word_timestamps=True)[0] for q in g.words]
                got = ' '.join(q[0] for q in ws); r = difflib.SequenceMatcher(None, v.clean(d[k]), v.clean(got)).ratio()
                if r > best[0]: best = (r, got); ta.save(f'raw4/{k}.wav', w, m.sr); W[k] = ws; json.dump(W, open('raw4/words.json', 'w'), ensure_ascii=False)
                if r > .93: break
            print(k, round(best[0], 2), best[1], flush=True)
