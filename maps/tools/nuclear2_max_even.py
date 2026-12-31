"""assembles the Max takes: even loudness (static gain per take), pace pulled towards TARGET (never beyond 0.84-1.10), real word times."""
import json,hashlib,subprocess,sys,re,numpy as np,soundfile as sf;from pathlib import Path;from concurrent.futures import ThreadPoolExecutor
F=Path(__file__).parent;sys.path.insert(0,str(F));from max_voice import S;import shorts
SR=24000;FF=str(shorts.find_ffmpeg());TARGET=5.6   # syllables a second while talking
syl=lambda t:sum(max(1,len(re.findall(r"[aeiouy]+",w.rstrip("e") or w))) for w in re.findall(r"[a-z']+",re.sub(r"\d+","twenty fifteen ",t.lower())))
def one(x):
    own,g,t=x;f=F/"_lines"/(hashlib.sha1(f"ItKJeqCQp9zXEfMJgRLS|eleven_v3|{g}|{t}".encode()).hexdigest()[:16]+".wav")
    a,sr=sf.read(f,dtype="float32");assert sr==SR,sr;W=json.loads(f.with_suffix(".json").read_text(encoding="utf8"))
    env=np.convolve(np.abs(a),np.ones(480)/480,"same");on=env>.06*env.max();talk=on.sum()/SR;rate=syl(t)/talk;k=float(np.clip((TARGET/rate)**.75,.87,1.12))
    r=subprocess.run([FF,"-nostdin","-v","error","-i",str(f),"-af",f"atempo={k:.4f}","-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True).stdout;a=np.frombuffer(r,np.float32).copy()
    env=np.convolve(np.abs(a),np.ones(240)/240,"same");i=np.where(env>.01*env.max())[0];a0=max(0,i[0]-1500);a=a[a0:min(len(a),i[-1]+2400)]
    e=np.convolve(a**2,np.ones(960)/960,"same");lv=np.sqrt(e[e>.05*e.max()].mean());a*=.115/lv;pk=np.abs(a).max()
    n=int(.05*SR);a[-n:]*=np.linspace(1,0,n)
    return own,t,a,[[w[0],max(0,w[1]/k-a0/SR),max(0,w[2]/k-a0/SR)] for w in W],rate,k,pk
with ThreadPoolExecutor(3) as ex:P=list(ex.map(one,S))
seq=[np.zeros(int(.3*SR),np.float32)];T=.3;L=[]
for j,(own,t,a,W,rate,k,pk) in enumerate(P):
    if len(W)!=len(t.split()):print("WORDS",j,len(W),len(t.split()))
    w=[[q[0],round(T+q[1],3),round(T+q[2],3)] for q in W]
    if not L or L[-1]["id"]!=own:L.append({"id":own,"text":t,"t0":round(T,3),"words":w,"short":False})
    else:L[-1]["text"]+=" "+t;L[-1]["words"]+=w
    L[-1]["t1"]=round(T+len(a)/SR,3);gap=.34 if j+1<len(P) and P[j+1][0]==own else .52
    if t.endswith(("the smoke.","loses?","Exactly.","the money.","single week.")):gap=.8
    seq+=[a,np.zeros(int(gap*SR),np.float32)];T+=len(a)/SR+gap
    print(f"{j:2} {own!s:2} {rate:.2f} syl/s x{k:.2f} -> {rate*k:.2f} peak {pk:.2f}")
v=np.concatenate(seq);pk=np.abs(v).max();v*=.89/pk if pk>.89 else 1;sf.write(F/"voice.wav",v,SR);T=len(v)/SR

for l in L:
    l["text"]=l["text"].replace("W.H.O.","WHO")
    for w in l["words"]:w[0]=w[0].replace("W.H.O.","WHO")
(F/"voice.json").write_text(json.dumps({"lines":L,"seconds":T}),encoding="utf8");(F/"lines.json").write_text(json.dumps({"lines":L,"total":T}),encoding="utf8");(F/"lines.txt").write_text("\n".join(l["text"] for l in L),encoding="utf8");print("TOTAL",round(T,1),"peak before",round(pk,2))
