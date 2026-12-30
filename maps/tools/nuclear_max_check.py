import json,re,hashlib,sys,numpy as np,soundfile as sf;from pathlib import Path
sys.argv=["x","--dry"];F=Path(__file__).parent;sys.path.insert(0,str(F))
from max_voice import S
from faster_whisper import WhisperModel
from difflib import SequenceMatcher
M=WhisperModel("base.en",compute_type="int8",cpu_threads=4);tk=lambda t:re.sub(r"[^a-z0-9 ]"," ",t.lower().replace("-"," ")).split()
def f0(b,sr=16000):
    o=[]
    for k in range(0,len(b)-1024,256):
        w=b[k:k+1024]-b[k:k+1024].mean()
        if np.sqrt((w**2).mean())<.02:continue
        z=np.fft.irfft(np.abs(np.fft.rfft(w*np.hanning(1024),4096))**2)[:400];q=slice(sr//320,sr//65);j=int(np.argmax(z[q]))+sr//320
        if z[j]>.45*z[0]:o.append(sr/j)
    return np.array(o)
for i,(own,g,t) in enumerate(S):
    f=F/"_lines"/(hashlib.sha1(f"ItKJeqCQp9zXEfMJgRLS|eleven_v3|{g}|{t}".encode()).hexdigest()[:16]+".wav")
    if not f.exists():print(i,"MISSING",t[:40]);continue
    a,sr=sf.read(f,dtype="float32");b=np.interp(np.arange(0,len(a)*16000//sr)*(sr/16000),np.arange(len(a)),a).astype(np.float32);h=" ".join(s.text for s in M.transcribe(b,beam_size=1)[0]).strip()
    r=SequenceMatcher(None,tk(t),tk(h)).ratio();p=f0(b);st=12*np.log2(np.percentile(p,95)/np.percentile(p,5)) if len(p)>5 else 0
    n=int(.03*sr);e=20*np.log10(np.abs(a[-n:]).max()+1e-9);lv=20*np.log10(np.sqrt((a**2).mean())+1e-9);d=len(a)/sr
    print(f"{i:2} {own!s:2} {d:4.1f}s {len(t.split())/d*60:4.0f}wpm {st:4.1f}st {lv:4.0f}dB end{e:4.0f} {r:.2f} {'END ' if e>-30 else ''}{'| '+h if r<.93 else ''}",flush=True)
