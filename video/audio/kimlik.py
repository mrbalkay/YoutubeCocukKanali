import sys,torch,librosa,numpy as np
from chatterbox.models.voice_encoder import VoiceEncoder
from huggingface_hub import hf_hub_download; from safetensors.torch import load_file
import glob
v=VoiceEncoder(); p=[q for q in glob.glob('/root/.cache/huggingface/hub/models--ResembleAI--chatterbox/snapshots/*/ve.*')][0]; v.load_state_dict(load_file(p) if p.endswith('safetensors') else torch.load(p,map_location='cpu')); v.eval()
def em(p): y,_=librosa.load(p,sr=16000); y,_=librosa.effects.trim(y,top_db=35); return v.embeds_from_wavs([y],sample_rate=16000).mean(0)
if __name__=="__main__": R={k:em(f'ref5/{k}.wav') for k in ('kapi','skuisi')}
for f in (sys.argv[1:] if __name__=="__main__" else []):
    e=em(f); print(f,{k:round(float(e@r/np.linalg.norm(e)/np.linalg.norm(r)),2) for k,r in R.items()})
