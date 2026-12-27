"""Replikleri Chatterbox (MIT) ile üretir; her replik için birkaç deneme yapıp
Whisper ile doğru telaffuzu ve en az tıslayanı seçer. Çıktı: raw/<id>.wav"""
import sys, os, re, difflib, torch, torchaudio as ta
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
from faster_whisper import WhisperModel
from texts import LINES
def clean(s): return re.sub(r'[^a-zçğıöşü]', '', s.replace('İ', 'i').replace('I', 'ı').lower())
torch.set_num_threads(4)
asr = WhisperModel('small', device='cpu', compute_type='int8')
def score(path, text):
    x, sr = ta.load(path); x = ta.functional.resample(x, sr, 16000)[0].numpy()
    got = ' '.join(s.text for s in asr.transcribe(x, language='tr', beam_size=3)[0])
    return difflib.SequenceMatcher(None, clean(text), clean(got)).ratio(), got
m = ChatterboxMultilingualTTS.from_pretrained(device='cpu')
os.makedirs('raw', exist_ok=True)
def hiss(path):                                 # 5-10 kHz tıslama payı (dB), düşük = yumuşak
    w, sr = ta.load(path); p = torch.fft.rfft(w[0]).abs() ** 2; f = torch.linspace(0, sr / 2, len(p))
    return float(10 * torch.log10(p[(f > 5000) & (f < 10000)].sum() / p.sum()))
for k in (sys.argv[1:] or LINES):
    text, fun = LINES[k][0], not LINES[k][1]; best = (-99,)
    for seed in range(31, 37):
        torch.manual_seed(seed)
        w = m.generate(text, language_id='tr', exaggeration=0.5, cfg_weight=0.5, temperature=0.65)
        ta.save('raw/_t.wav', w, m.sr); s, got = score('raw/_t.wav', text); h = hiss('raw/_t.wav')
        q = (min(s, 0.97) * 10 if not fun else 0) - h / 12      # önce doğru telaffuz, sonra yumuşaklık
        if q > best[0]: best = (q, s, h, got); os.replace('raw/_t.wav', f'raw/{k}.wav')
        if best[1] >= 0.98 and best[2] < -18: break
    print(k, [round(x, 2) for x in best[1:3]], best[3], flush=True)
