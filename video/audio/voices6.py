"""Beş Shorts'un replikleri, onaylanan doğal ses yöntemiyle (bkz. voices5.py). Kullanım: python voices6.py [satır ya da bölüm no ...]
Anlaşılırlık + tonlama + ses kimliği (kimlik.py) ile seçim; bütün denemeler ../out/aday6/ altında kalır."""
import sys, json, shutil, difflib, os, re, torch, soundfile as sf
torch.set_num_threads(4)
if not hasattr(torch.jit, 'script'): torch.jit.script = lambda f=None, **k: f if f else (lambda g: g)
L = {
 # 1 Hapşu
 '1K1': ('cheerful, hurrying to the door', 'Geldim, geldim! Kim o?'),
 '1H1': ('cheerful, polite, from behind a door', 'Benim, Hapşu!'),
 '1K2': ('kind reflex, bless you', 'Aa, çok yaşa!'),
 '1H2': ('patiently correcting, giggling', 'Yok yok, hapşırmadım ki! Adım Hapşu benim!'),
 '1H3': ('happy, sniffing, dreamy', 'Oh, buralar ne güzel çiçek kokuyor!'),
 '1H4': ('worried, nose tickling, about to sneeze', 'Ay ay ay... Burnum kaşındı! Eyvah!'),
 '1H5': ('amazed, delighted', 'Aaa! Her yer pembe oldu!'),
 '1K3': ('amused, astonished', 'Çok yaşa! Pamuk şekere döndük yahu!'),
 '1H6': ('nervous, laughing', 'Dur dur, bir tane daha geliyor!'),
 '1H7': ('shocked at himself, funny', 'Aaa! Ben sarı olmuşum! Limon gibi!'),
 '1K4': ('nose tickling, trying to hold it in, funny', 'Hapşu... Benim de burnum kaşınıyor!'),
 '1H8': ('cheering, thrilled', 'Çok yaşa Kapı! Gökkuşağı yaptın!'),
 '1K5': ('relieved, happy sigh', 'Oh be! Valla iyi geldi!'),
 # 2 Gümbür
 '2K1': ('sleepy, whispering, at night', 'Gece gece kim bu? Kim o?'),
 '2G1': ('trying to sound scary, slow and theatrical', 'Ben, korkunç canavar Gümbür!'),
 '2K2': ('not scared at all, motherly teasing', 'Ay, çok korktum. Gir içeri, üşüme.'),
 '2G2': ('boasting, proud', 'Ben hiçbir şeyden korkmam! Karanlıktan bile!'),
 '2G3': ('suddenly scared, whispering', 'O neydi? Duydun mu?'),
 '2G4': ('panicking, crying for mom', 'Anneciğim! Kapı, elimi tut!'),
 '2K3': ('amused, matter of fact', 'Elim yok ki benim! Kapıyım ben!'),
 '2K4': ('laughing softly, gentle', 'Gümbür, o ses senin karnından geliyor.'),
 '2G5': ('confused, then embarrassed', 'Karnımdan mı? Haa, ben yemek yemedim ya!'),
 '2G6': ('satisfied, happy sigh', 'Oh be! Canavar falan yokmuş. Sadece acıkmışım!'),
 '2K5': ('laughing, affectionate', 'Afiyet olsun, koca bebek!'),
 # 4 Vıdı ile Bıdı
 '4K1': ('cheerful', 'Kim o?'),
 '4V1': ('quick, confident', 'Benim, Vıdı!'),
 '4B1': ('shouting right after, eager', 'Ben de Bıdı!'),
 '4V2': ('annoyed at little brother', 'Önce ben söyledim!'),
 '4B2': ('stubborn', 'Hayır, ben söyledim!'),
 '4K2': ('patient, amused', 'Tamam, tamam! İkiniz de girin.'),
 '4K3': ('surprised', 'Aaa, yağmur başladı! Alın size bir şemsiye.'),
 '4V3': ('grabbing, bossy', 'Şemsiye benim!'),
 '4B3': ('very stubborn, whining', 'Hayır, benim!'),
 '4V4': ('straining, angry, funny', 'Bıraksana şunu!'),
 '4B4': ('straining, shouting', 'Sen bırak!'),
 '4V5': ('shocked, disappointed', 'Aaa! Uçtu gitti!'),
 '4K4': ('gently teasing', 'E, paylaşsaydınız ikinize de yeterdi.'),
 '4B5': ('sad, small voice', 'Abla, ben ıslandım.'),
 '4V6': ('discovering fun, excited', 'Bak bak, su birikintisi! Zıpla!'),
 '4B6': ('overjoyed, laughing', 'Yaşasın! Bir daha, bir daha!'),
 '4K5': ('laughing, warm', 'Bunlar şemsiyesiz daha mutlu!'),
 # 5 Cepi
 '5K1': ('cheerful', 'Kim o?'),
 '5E1': ('mischievous, riddle', 'Bil bakalım cebimde ne var?'),
 '5K2': ('amused, impatient', 'Önce kim olduğunu söyle!'),
 '5E2': ('laughing, oh right', 'Ha, doğru! Ben Cepi!'),
 '5E3': ('show-off, excited', 'Cebimde her şey var! Dur, göstereyim.'),
 '5E4': ('proud, then slightly puzzled', 'Muz! Dünden kalmış galiba.'),
 '5K3': ('curious, laughing', 'Başka ne var, başka?'),
 '5E5': ('delighted, relieved', 'Ördek! Ben de bunu arıyordum!'),
 '5K4': ('suspicious, slow', 'Bir dakika... Senin cebin mi horluyor?'),
 '5E6': ('confused, laughing', 'Cep horlar mı ya? Kim var orada?'),
 '5E7': ('shocked', 'Aaa! Horul! Sen ne zaman girdin oraya?'),
 '5O1': ('sleepy old man, slow, pleading softly', 'Beş dakika daha, ne olur!'),
 '5E8': ('whispering softly to children', 'Uyandırmayın, tamam mı?'),
 # 6 Horul
 '6K1': ('puzzled', 'Bu ses de ne böyle? Kim o?'),
 '6K2': ('bright, gentle wake up call', 'Horul! Günaydın! Sabah oldu.'),
 '6O1': ('sleepy old man, slow, pleading softly', 'Beş dakika daha, ne olur!'),
 '6K3': ('patient, singing tone', 'Beş dakika geçti!'),
 '6O2': ('half asleep, negotiating', 'O zaman, on dakika daha.'),
 '6K4': ('determined, inviting children', 'Olmaz öyle şey! Çocuklar, hep beraber bağıralım. Bir, iki, üç!'),
 '6K5': ('shouting very loudly, long', 'Uyaaan!'),
 '6O3': ('suddenly awake, fresh, very cheerful', 'Günaydın! Ne güzel uyumuşum! Hadi oynayalım!'),
 '6K6': ('exhausted, yawning, falling asleep', 'Ay, bağırmaktan yoruldum. Uykum geldi.'),
 '6O4': ('surprised, whispering', 'Aaa! Kapı uyumuş!'),
 '6O5': ('whispering, sleepy, cheeky', 'E, ben de beş dakika uyuyayım o zaman.'),
 # ortak kapanış
 'son1': ('sighing, amused, curious', 'Aa, yine kapı çaldı! Kim geldi acaba?'),
 'son2': ('surprised, excited', 'Dur bakayım, biri daha var! Kim o?'),
}
KIM = {'K': 'kapi', 'H': 'hapsu', 'G': 'gumbur', 'V': 'vidi', 'B': 'bidi', 'E': 'cepi', 'O': 'horul', 'o': 'kapi'}
if __name__ == '__main__':
    from voxcpm import VoxCPM; from faster_whisper import WhisperModel; from olc import f0, duy
    m = VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False, optimize=False); W = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=4); T = int(os.environ.get('TOHUM', 0)); N = int(os.environ.get('DENEME', 3))
    sade = lambda s: re.sub(r'[^a-zçğıöşü ]', '', s.replace('İ', 'i').replace('I', 'ı').lower())
    os.makedirs('raw6', exist_ok=True); os.makedirs('../out/aday6', exist_ok=True)
    for k in [q for q in L if not sys.argv[1:] or any(q == a or (len(a) == 1 and q[0] == a) for a in sys.argv[1:])]:
        if len(sys.argv) < 2 and os.path.exists(f'raw6/{k}.wav'): continue
       
        d, x = L[k]; best = None
        for s in range(N):
            torch.manual_seed(T + 100 + s); w = m.generate(text=f'({d}){x}', reference_wav_path=f'ref5/{KIM[k[1]]}.wav', cfg_value=2.0, inference_timesteps=10); p = f'../out/aday6/{k}_{T + s}.wav'; sf.write(p, w, m.tts_model.sample_rate)
            h = duy(W, p); o = difflib.SequenceMatcher(None, sade(x), sade(h)).ratio()
            try: f = f0(p)
            except Exception: f = (0, 0, 0)
            puan = min(o, .93) * 10 + min(f[1], 5) * .3; print('>>', k, s, round(o, 2), f, h, flush=True)
            if best is None or puan > best[0]: best = (puan, p, s)
        shutil.copy(best[1], f'raw6/{k}.wav'); print('>> SECILEN', k, best[1], flush=True)
