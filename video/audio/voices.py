"""Replikleri Chatterbox (MIT) ile üretir; her replik için birkaç deneme yapıp
Whisper ile metne en yakın telaffuzu seçer. Çıktı: raw/<id>.wav"""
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
for k in (sys.argv[1:] or LINES):
    text = LINES[k][0]; best = (-1, '')
    out = f'raw/{k}.wav'
    if os.path.exists(out): best = score(out, text)
    fun = not LINES[k][1]                       # gülme/ünlem: metin denetimi yok
    for seed in range(11, 15):
        if best[0] >= 0.93 or (fun and best[0] >= 0): break
        torch.manual_seed(seed)
        w = m.generate(text, language_id='tr', exaggeration=0.7, cfg_weight=0.5, temperature=0.7)
        ta.save('raw/_t.wav', w, m.sr); s = score('raw/_t.wav', text)
        if s[0] > best[0]: best = s; os.replace('raw/_t.wav', out)
    print(k, round(best[0], 2), best[1], flush=True)
