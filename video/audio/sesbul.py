"""Yeni karaktere ses bulma: tarif + birkaç deneme → ../out/ses/. Ölçümle seçilen, ref5/<ad>.wav olur."""
import torch, soundfile as sf, os, sys
if not hasattr(torch.jit, 'script'): torch.jit.script = lambda f=None, **k: f if f else (lambda g: g)
from voxcpm import VoxCPM; from faster_whisper import WhisperModel; from olc import f0, duy
D = {
 'hapsu': ('A sweet naive 7 year old boy with a slightly stuffy nose, polite, spontaneous everyday conversation', 'Yok yok, hapşırmadım ki! Benim adım bu. Buralar ne güzel kokuyor!'),
 'gumbur': ('A huge gentle giant, very deep low male voice, warm, a bit silly, natural conversation', 'Ben hiçbir şeyden korkmam! Karanlıktan bile korkmam, tamam mı?'),
 'vidi': ('A bossy confident 9 year old girl, fast talking big sister, natural everyday conversation', 'Önce ben söyledim! Şemsiye benim, hadi ver şunu bana!'),
 'bidi': ('A tiny 4 year old boy, very high small cute voice, stubborn toddler, natural conversation', 'Hayır, benim o! Vermem işte! Ben de istiyorum!'),
 'cepi': ('An energetic funny 11 year old boy, slightly husky raspy voice, excited show-off, natural conversation', 'Cebimde her şey var! Dur, sana bir şey göstereyim, bak şimdi!'),
 'horul': ('A sleepy old grandpa, slow, soft, mumbling, yawning, cozy natural conversation', 'Beş dakika daha. Ne güzel uyumuşum. Hadi, sonra oynarız.'),
}
os.makedirs('../out/ses', exist_ok=True); m = VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False, optimize=False); W = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=4)
for k in sys.argv[1:] or D:
    d, x = D[k]
    for s in range(5):
        torch.manual_seed(40 + s); w = m.generate(text=f'({d}){x}', cfg_value=2.0, inference_timesteps=10); p = f'../out/ses/{k}_{s}.wav'; sf.write(p, w, m.tts_model.sample_rate)
        try: f = f0(p)
        except Exception: f = None
        print('>>', k, s, f, duy(W, p), flush=True)
