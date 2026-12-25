import json,re,hashlib,sys,numpy as np,soundfile as sf;from pathlib import Path
F=Path(r"C:\Users\USER\Downloads\agent-hq-core\agent-hq-core\content\project-6\long\fs-starship");src=Path(__file__).with_name("star_max.py").read_text(encoding="utf8")
sys.argv=["x","--dry"]
try:exec(src)
except SystemExit:pass
from faster_whisper import WhisperModel
from difflib import SequenceMatcher
def f0(b,sr=16000):
    o=[]
    for k in range(0,len(b)-1024,256):
        w=b[k:k+1024]-b[k:k+1024].mean()
        if np.sqrt((w**2).mean())<.02:continue
        z=np.fft.irfft(np.abs(np.fft.rfft(w*np.hanning(1024),4096))**2)[:400];q=slice(sr//320,sr//65);j=int(np.argmax(z[q]))+sr//320
        if z[j]>.45*z[0]:o.append(sr/j)
    return np.array(o)
M=WhisperModel("base.en",compute_type="int8");tk=lambda t:re.sub(r"[^a-z0-9 ]"," ",t.lower().replace("-"," ")).split();bad=[]
for i,x in enumerate(story):
    f=F/"_lines"/(hashlib.sha1(f"ItKJeqCQp9zXEfMJgRLS|eleven_v3|{x['tag']}|{x['text']}".encode()).hexdigest()[:16]+".wav")
    a,sr=sf.read(f,dtype="float32");b=np.interp(np.arange(0,len(a)*2//3)*1.5,np.arange(len(a)),a).astype(np.float32);h=" ".join(s.text for s in M.transcribe(b,beam_size=3)[0]).strip()
    r=SequenceMatcher(None,tk(x["text"]),tk(h)).ratio();p=f0(b);st=12*np.log2(np.percentile(p,95)/np.percentile(p,5)) if len(p)>5 else 0
    n=int(.03*sr);e=20*np.log10(np.abs(a[-n:]).max()+1e-9);lv=20*np.log10(np.sqrt((a**2).mean())+1e-9);d=len(a)/sr
    fl=("END " if e>-30 else "")+("WORDS " if r<.85 else "")+("FLAT " if st<5 else "")
    if "-q" in sys.argv: pass
    print(f"{i:2} own{own[i]:2} {d:4.1f}s {len(x['text'].split())/d*60:4.0f}wpm {st:4.1f}st {lv:5.0f}dB end{e:4.0f} {r:.2f} {fl}{'| '+h if r<.95 else ''}",flush=True)
