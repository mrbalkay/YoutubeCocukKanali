"""Doğal ses yöntemi (VoxCPM2, Apache-2.0): karakterin referans sesi + her replik için duygu tarifi. Kullanım: python voices5.py [satırlar]
Her replikten 3 deneme yapılır; doğru anlaşılan ve tonlaması en geniş olan seçilir (raw5/). Gülme, şşş gibi nidalar burada üretilmez: gerçek insan kayıtlarıdır (insan/)."""
import sys, json, shutil, difflib, os, re, torch, soundfile as sf
torch.set_num_threads(4)
if not hasattr(torch.jit, 'script'): torch.jit.script = lambda f=None, **k: f if f else (lambda g: g)
L = {
 'K1': ('caught off guard, amused, hurrying', 'Ooo! Bir dakika, bir dakika! Kim o?'),
 'S1': ('calling out happily, sing-song, excited', 'Ben geldim, ben geldim!'),
 'K2': ('curious, teasing', 'Sen kimsin bakayım?'),
 'S2': ('giggling, impatient, proud', 'Ben işte ya! Çilekli Squishi!'),
 'S3': ('very excited, fast, pleading to play', 'Hadi saklambaç oynayalım! Ama sen ebesin, tamam mı?'),
 'K3': ('sighing playfully, giving in with a smile', 'Yine mi ben? İyi, peki, peki. Sayıyorum bak!'),
 'S4': ('whispering a secret very quietly, mischievous', 'Sakın söylemeyin, tamam mı?'),
 'K4': ('counting slowly and loudly, playful, then a quick sing-song rhyme', 'Bir... iki... üç! Önüm arkam, sağım solum, sobe!'),
 'K5': ('suspicious, pretending not to know, amused', 'Allah Allah... Bu yıldız niye kıkırdıyor acaba?'),
 'S5': ('disappointed, whining, laughing a little', 'Ya! Nereden anladın?'),
 'K6': ('laughing, affectionate', 'Çünkü kirazın görünüyor kızım!'),
 'S6': ('puzzled, thinking, then a sneaky idea', 'Kirazım mı? Dur bir dakika.'),
 'K7': ('counting fast, playful', 'Bir, iki, üç! Hazır mısın? Geliyorum!'),
 'K8': ('truly surprised and confused, asking children', 'Aaa! Nereye gitti bu kız? Çocuklar, siz gördünüz mü?'),
 'S7': ('bursting out, proud, shouting with joy', 'Buradayım! Kirazımı yuttum!'),
 'K9': ('astonished, laughing', 'Ne? Kirazını mı yuttun?'),
 'S8': ('mouth full of joy, cheeky, laughing', 'Ama çok güzelmiş ya!'),
 'K10': ('sighing, amused, curious', 'Ay, yine biri geldi! Bu sefer kim acaba?'),
}
SOYLE = {'S2': ['Ben işte ya! Çilekli Squishy!', 'Ben işte ya! Çilekli Sıkuişi!', 'Ben işte ya! Çilekli Skuvişi!', 'Ben işte ya! Çilekli Skuişi!']}   # yazıldığı gibi değil, söylendiği gibi
KIM = {'K': 'kapi', 'S': 'skuisi'}
if __name__ == '__main__':
    from voxcpm import VoxCPM; from faster_whisper import WhisperModel; from olc import f0, duy
    m = VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False, optimize=False); W = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=4); T = int(os.environ.get('TOHUM', 0)); N = int(os.environ.get('DENEME', 3))
    sade = lambda s: re.sub(r'[^a-zçğıöşü ]', '', s.replace('İ', 'i').replace('I', 'ı').lower())
    for k in sys.argv[1:] or L:
        d, x = L[k]; best = None
        for s in range(N):
            torch.manual_seed(T + 100 + s); w = m.generate(text=f'({d}){SOYLE[k][s % len(SOYLE[k])] if k in SOYLE else x}', reference_wav_path=f'ref5/{KIM[k[0]]}.wav', cfg_value=2.0, inference_timesteps=10); p = f'../out/aday5/{k}_{T + s}.wav'; sf.write(p, w, m.tts_model.sample_rate)
            h = duy(W, p); o = difflib.SequenceMatcher(None, sade(x), sade(h)).ratio()
            try: f = f0(p)
            except Exception: f = (0, 0, 0)
            puan = min(o, .93) * 10 + min(f[1], 5) * .3; print('>>', k, s, round(o, 2), f, h, flush=True)
            if best is None or puan > best[0]: best = (puan, p, s)
        shutil.copy(best[1], f'raw5/{k}.wav'); print('>> SECILEN', k, best[1], flush=True)
