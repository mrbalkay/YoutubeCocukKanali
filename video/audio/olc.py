import numpy as np,soundfile as sf
def f0(p):
    x,sr=sf.read(p); x=x if x.ndim==1 else x[:,0]; o=[]
    n=int(sr*.043); mx=np.abs(x).max()
    for i in range(0,len(x)-n,int(sr*.02)):
        s=x[i:i+n]*np.hanning(n)
        if np.abs(s).max()<.12*mx: continue
        a=np.fft.irfft(np.abs(np.fft.rfft(s,2*n))**2); w=np.fft.irfft(np.abs(np.fft.rfft(np.hanning(n),2*n))**2); a=a/np.maximum(w,1e-3*w[0])
        lo,hi=int(sr/650),int(sr/75); j=lo+np.argmax(a[lo:hi]); 
        if a[j]>.55*a[0]: o.append(sr/j)
    o=np.array(o); st=12*np.log2(o/np.median(o)); st=st[np.abs(st)<11]
    return round(float(np.median(o))),round(float(st.std()),1),round(len(x)/sr,1)
def duy(W,p):
    import torchaudio.functional as F,torch
    x,sr=sf.read(p); x=x if x.ndim==1 else x[:,0]; y=F.resample(torch.tensor(x,dtype=torch.float32)[None],sr,16000)[0].numpy()
    return ' '.join(q.text for q in W.transcribe(y,language='tr')[0]).strip()
