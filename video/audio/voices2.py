"""Yeni karakter sesleri: önce kendi ürettiğimiz kayıttan karaktere özel bir tını örneği hazırlanır,
Chatterbox replikleri doğrudan o tınıyla söyler (sonradan inceltmeye göre daha doğal)."""
import sys, os, subprocess, torch, torchaudio as ta
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
from faster_whisper import WhisperModel
import re, difflib
REF = {                       # (perde, tını) yarım ton
 'pelte': (5, 3), 'hapsu': (3, 3.5), 'gumbur': (-7, -4), 'vidi': (7, 3.5), 'bidi': (-3, -3)}
LINES = {
 'p1': ('pelte', 'Merhaba! Ben Pelte!', .6), 'p2': ('pelte', 'Şimdi ne olayım?', .6), 'p3': ('pelte', 'Yıldız oldum!', .6), 'p4': ('pelte', 'Şimdi de kalp! Hi hi hi!', .6),
 'h1': ('hapsu', 'Selam! Ben Hapşu!', .6), 'h2': ('hapsu', 'Eyvah, burnum kaşındı!', .6), 'h3': ('hapsu', 'Haa... haaa... hapşuuu!', .8), 'h4': ('hapsu', 'Aaa! Baloncuk çıktı!', .6),
 'g1': ('gumbur', 'Ben Gümbür! En cesur canavar benim!', .6), 'g2': ('gumbur', 'Aaa! Kelebek! Anneciğim!', .8), 'g3': ('gumbur', 'Şey... gitti mi?', .5),
 'v1': ('vidi', 'Vıdı vıdı vıdı?', .7), 'b1': ('bidi', 'Bıdı! Bıdı bıdı!', .7), 'v2': ('vidi', 'Vıdı! Vıdı vıdı!', .8), 'b2': ('bidi', 'Ooo! Bıdı bıdı.', .6), 'v3': ('vidi', 'Hi hi hi hi!', .7)}
def clean(s): return re.sub(r'[^a-zçğıöşü]', '', s.replace('İ', 'i').replace('I', 'ı').lower())
def make_ref(k, pitch, formant):
    f = 2 ** (formant / 12)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'raw/c4.wav', '-i', 'raw/c3.wav', '-i', 'raw/z5.wav', '-i', 'raw/c6.wav', '-filter_complex',
      f'concat=n=4:v=0:a=1,aresample=48000,rubberband=pitch={2**((pitch-formant)/12):.5f}:formant=preserved,asetrate={int(48000*f)},aresample=48000,rubberband=tempo={1/f:.5f},treble=g=-4:f=5500,aresample=24000', f'ref/{k}.wav'], check=True)
if __name__ == '__main__':
    torch.set_num_threads(4)
    asr = WhisperModel('small', device='cpu', compute_type='int8'); m = ChatterboxMultilingualTTS.from_pretrained(device='cpu')
    want = sys.argv[1:] or LINES
    for ch, (p, f) in REF.items():
        ks = [k for k in want if LINES[k][0] == ch]
        if not ks: continue
        make_ref(ch, p, f); m.prepare_conditionals(f'ref/{ch}.wav', exaggeration=.6)
        for k in ks:
            _, text, ex = LINES[k]; best = (-1, '')
            for seed in (41, 42, 43):
                torch.manual_seed(seed); w = m.generate(text, language_id='tr', exaggeration=ex, cfg_weight=.5, temperature=.7)
                x = ta.functional.resample(w, m.sr, 16000)[0].numpy(); got = ' '.join(s.text for s in asr.transcribe(x, language='tr')[0])
                s = difflib.SequenceMatcher(None, clean(text), clean(got)).ratio()
                if s > best[0]: best = (s, got); ta.save(f'raw2/{k}.wav', w, m.sr)
                if s > .92 or ch in ('vidi', 'bidi'): break
            print(k, round(best[0], 2), round(w.shape[1] / m.sr, 1), best[1], flush=True)
