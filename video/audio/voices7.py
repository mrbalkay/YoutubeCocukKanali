"""Uzun video (Kapı'nın Doğum Günü) replikleri, onaylanan doğal ses yöntemiyle (bkz. voices5.py). Kullanım: python voices7.py [satır ya da bölüm no ...]
Anlaşılırlık + tonlama + ses kimliği (kimlik.py) ile seçim; bütün denemeler ../out/aday7/ altında kalır."""
import sys, json, shutil, difflib, os, re, torch, soundfile as sf
torch.set_num_threads(4)
if not hasattr(torch.jit, 'script'): torch.jit.script = lambda f=None, **k: f if f else (lambda g: g)
L = {
 # açılış
 '7K01': ('warm, cheerful host greeting children', 'Merhaba çocuklar! Hoş geldiniz!'),
 '7K02': ('excited secret, proud', 'Bugün ne günü, biliyor musunuz? Benim doğum günüm!'),
 '7K03': ('a little worried, wistful', 'Ama daha kimse gelmedi. Acaba unuttular mı?'),
 # Çilekli Squishi
 '7K04': ('suddenly happy, hurrying', 'Aa, biri geldi! Kim o?'),
 '7C01': ('teasing, giggling behind the door', 'Bil bakalım!'),
 '7K05': ('curious, asking children', 'Çocuklar, bu kimin kirazı?'),
 '7K06': ('delighted', 'Evet, bildiniz! Çilekli Skuişi!'),
 '7C02': ('very happy, celebrating', 'İyi ki doğdun Kapıcığım!'),
 '7C03': ('proud, mysterious', 'Sana öyle güzel bir hediye getirdim ki!'),
 '7K07': ('puzzled, amused', 'Hani? Ellerin boş ama.'),
 '7C04': ('bursting with joy, presenting herself', 'Hediye benim işte!'),
 '7K08': ('melting, laughing warmly', 'Ay, dünyanın en güzel hediyesi!'),
 # Hapşu
 '7K09': ('excited', 'Biri daha geldi! Dur bakayım.'),
 '7K10': ('curious, asking children', 'Bu uzun burun kimin, çocuklar?'),
 '7K11': ('delighted, laughing', 'Tabii ki Hapşu!'),
 '7H01': ('cheerful, polite', 'Ben geldim! Sana balon getirdim.'),
 '7K12': ('grateful, then puzzled', 'Sağ ol canım! Ama bunlar niye bembeyaz?'),
 '7H02': ('apologetic, then nose starts tickling', 'Boyamaya vaktim olmadı. Ay, burnum!'),
 '7C05': ('amazed, shouting', 'Aaa! Balonlar boyandı!'),
 '7K13': ('laughing, inviting', 'Çok yaşa! Hadi renkleri sayalım!'),
 '7K14': ('clear, slow, playful, pausing after each word', 'Kırmızı! Sarı! Mavi!'),
 '7H03': ('proud, giggling', 'Boyacıya gerek yok, ben varım!'),
 # Vıdı ile Bıdı
 '7K15': ('surprised', 'Aa, dışarıda biri kavga ediyor!'),
 '7K16': ('curious, asking children', 'İki tane gaga! Kim bunlar?'),
 '7K17': ('welcoming, laughing', 'Vıdı ile Bıdı! Hoş geldiniz!'),
 '7V01': ('bossy, straining', 'Pastayı ben taşıyorum!'),
 '7B01': ('stubborn, whining', 'Hayır, ben taşıyorum!'),
 '7V02': ('annoyed big sister', 'Sen küçüksün, düşürürsün!'),
 '7B02': ('stubborn, shouting', 'Düşürmem işte! Çekme!'),
 '7K18': ('alarmed, shouting', 'Çocuklar, dikkat! Pasta düşüyor!'),
 '7C06': ('huge relief', 'Oh be! Pasta kurtuldu!'),
 '7B03': ('amazed, dreamy', 'Abla, ne güzel uçtu!'),
 '7V03': ('mischievous idea', 'Bir daha atalım mı?'),
 '7K19': ('horrified, funny', 'Hayır! Sakın ha!'),
 # Gümbür
 '7K20': ('alarmed, wobbling', 'Ay, her yer sallanıyor! Kim bu?'),
 '7K21': ('curious, asking children', 'Bu kocaman ayak kimin?'),
 '7K22': ('warm welcome', 'Gümbür! Gel, gel, çekinme!'),
 '7G01': ('shy, happy, warm', 'İyi ki doğdun Kapı!'),
 '7G02': ('proud', 'Sana kurabiye yaptım. Kendi ellerimle!'),
 '7K23': ('grateful, then puzzled', 'Eline sağlık! Ama bu niye yarım?'),
 '7G03': ('embarrassed, guilty', 'Şey... Yol çok uzundu. Acıktım.'),
 '7K24': ('laughing, forgiving', 'Olsun, yarısı da yeter!'),
 # Cepi ve Horul
 '7K25': ('cheerful', 'Bir misafir daha! Kim o?'),
 '7K26': ('amused, asking children', 'Çocuklar, bu muz kimin olabilir?'),
 '7K27': ('laughing', 'Cepi! Başka kim olacak?'),
 '7E01': ('show-off, excited', 'Merak etmeyin, mumlar bende! Cebimde!'),
 '7E02': ('puzzled, laughing', 'Yok, bu ördek!'),
 '7K28': ('teasing', 'Ördeği mi üfleyeceğiz, Cepi?'),
 '7E03': ('straining, digging, curious', 'Dur dur, dipte bir şey var. Çok ağır!'),
 '7E04': ('shocked, laughing', 'Aaa! Horul! Yine mi sen?'),
 '7O01': ('sleepy old man, slow, pleading softly', 'Beş dakika daha.'),
 '7E05': ('triumphant', 'Hah, buldum! İşte mumlar!'),
 '7K29': ('inviting children', 'Hadi, beraber sayalım!'),
 '7K30': ('counting slowly and clearly, pausing after each number', 'Bir! İki! Üç! Dört! Beş!'),
 # mumlar
 '7K31': ('excited', 'Haydi, mumları üfleyelim!'),
 '7C07': ('eager', 'Önce ben, önce ben!'),
 '7V04': ('confident, bossy', 'Öyle olmaz, bana bırak!'),
 '7B04': ('eager toddler', 'Ben de, ben de!'),
 '7K32': ('disappointed, amused', 'Olmadı! Hiçbiri sönmedi.'),
 '7G04': ('brave, boasting', 'Çekilin bakayım, ben hallederim!'),
 '7G05': ('suddenly scared, whimpering', 'Ay, ateş bana baktı! Korktum!'),
 '7H04': ('shy, hopeful', 'Bir de ben deneyeyim mi?'),
 '7C08': ('panicking, shouting', 'Hayır! Sen hapşırırsın!'),
 '7H05': ('promising, nose tickling', 'Yok yok, hapşırmam. Söz!'),
 '7O02': ('waking up slowly, sniffing, delighted', 'Mmm! Burası pasta kokuyor.'),
 '7O03': ('tasting, very pleased', 'Çok da güzelmiş!'),
 '7H06': ('small proud voice, giggling', 'Ama bakın, mumlar söndü!'),
 '7K33': ('deeply happy, moved, laughing', 'Bu, hayatımın en güzel doğum günü!'),
 # hafıza oyunu
 '7K34': ('playful challenge', 'Şimdi size bir oyun! Bakalım kim dikkatliydi?'),
 '7K35': ('quiz host, playful', 'Balonları kim getirdi?'),
 '7K36': ('proud of the children', 'Evet, Hapşu! Aferin size!'),
 '7K37': ('quiz host, playful', 'Peki, pastayı kim getirdi?'),
 '7K38': ('laughing', 'Vıdı ile Bıdı! Az kalsın düşürüyorlardı!'),
 '7K39': ('quiz host, mysterious', 'Son soru! Mumlar kimin cebindeydi?'),
 '7K40': ('cheering', 'Cepi! Hepsini bildiniz!'),
 # dans
 '7K41': ('energetic, inviting', 'Hadi çocuklar, kalkın! Dans ediyoruz!'),
 '7K42': ('rhythmic, energetic', 'Zıpla, zıpla, zıpla!'),
 '7K43': ('rhythmic, energetic', 'Şimdi dön, dön, dön!'),
 '7K44': ('rhythmic, energetic', 'Alkışla, alkışla!'),
 '7K45': ('sudden command, playful', 'Dur! Kimse kıpırdamasın!'),
 '7C09': ('whispering, giggling', 'Horul yine uyudu!'),
 # kapanış
 '7K46': ('tender, grateful, quiet', 'İyi ki geldiniz. İyi ki varsınız.'),
 '7K47': ('puzzled, slowly realizing', 'Bir dakika, herkes burada. O zaman bu kim?'),
 '7C10': ('whispering to children, curious', 'Çocuklar, siz biliyor musunuz?'),
}
KIM = {'K': 'kapi', 'H': 'hapsu', 'G': 'gumbur', 'V': 'vidi', 'B': 'bidi', 'E': 'cepi', 'O': 'horul', 'C': 'skuisi', 'o': 'kapi'}
if __name__ == '__main__':
    from voxcpm import VoxCPM; from faster_whisper import WhisperModel; from olc import f0, duy
    m = VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False, optimize=False); W = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=4); T = int(os.environ.get('TOHUM', 0)); N = int(os.environ.get('DENEME', 3))
    sade = lambda s: re.sub(r'[^a-zçğıöşü ]', '', s.replace('İ', 'i').replace('I', 'ı').lower())
    os.makedirs('raw7', exist_ok=True); os.makedirs('../out/aday7', exist_ok=True)
    for k in [q for q in L if not sys.argv[1:] or any(q == a or (len(a) == 1 and q[0] == a) for a in sys.argv[1:])]:
        if len(sys.argv) < 2 and os.path.exists(f'raw7/{k}.wav'): continue
       
        d, x = L[k]; best = None
        for s in range(N):
            torch.manual_seed(T + 100 + s); w = m.generate(text=f'({d}){x}', reference_wav_path=f'ref5/{KIM[k[1]]}.wav', cfg_value=2.0, inference_timesteps=10); p = f'../out/aday7/{k}_{T + s}.wav'; sf.write(p, w, m.tts_model.sample_rate)
            h = duy(W, p); o = difflib.SequenceMatcher(None, sade(x), sade(h)).ratio()
            try: f = f0(p)
            except Exception: f = (0, 0, 0)
            puan = min(o, .93) * 10 + min(f[1], 5) * .3; print('>>', k, s, round(o, 2), f, h, flush=True)
            if best is None or puan > best[0]: best = (puan, p, s)
        shutil.copy(best[1], f'raw7/{k}.wav'); print('>> SECILEN', k, best[1], flush=True)
