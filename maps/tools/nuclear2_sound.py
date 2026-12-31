"""Original music + effects for nuclear part 2: every sound here is synthesised (no samples, no song)."""
import json,numpy as np,soundfile as sf,subprocess,sys;from pathlib import Path;from numpy.fft import rfft,irfft,rfftfreq
R=Path(r"C:\Users\USER\Downloads\agent-hq-core\agent-hq-core");sys.path.insert(0,str(R));import shorts
F=R/"content/project-6/long/nuclear-2";SR=48000;pr=json.loads((F/"_props.json").read_text(encoding="utf8"));T=pr["seconds"];N=int(round(T*SR));LN={str(l["id"]):l for l in pr["lines"]};rs=np.random.RandomState(12)
import re
def c(i,w,n=0):
    k=0
    for x in LN[str(i)]["words"]:
        if re.sub("[^a-z0-9]","",x[0].lower()).startswith(w):
            if k==n:return x[1]
            k+=1
    raise SystemExit((i,w))
t0=lambda i:LN[str(i)]["t0"]-.12
def band(x,lo,hi,sl=.25):
    X=rfft(x,axis=0);f=rfftfreq(len(x),1/SR);g=1/(1+(lo/np.maximum(f,1))**6)/(1+(f/hi)**6);return irfft(X*(g[:,None] if x.ndim==2 else g),len(x),axis=0)
M=np.zeros((N,2),np.float32);FX=np.zeros((N,2),np.float32)
def put(B,x,at,g=1,pan=0):
    a=int(at*SR)
    if a>=N:return
    if x.ndim==1:x=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*1.2
    if a<0:x=x[-a:];a=0
    x=x[:N-a];B[a:a+len(x)]+=(x*g).astype(np.float32)
hz=lambda m:440*2**((m-69)/12)
def saw(f,d,det=.004,h=14):
    t=np.arange(int(d*SR))/SR;o=np.zeros((len(t),2))
    for j,q in enumerate((-det,0,det)):
        for k in range(1,h+1):
            if f*k<9000:
                w=np.sin(2*np.pi*f*(1+q)*k*t+rs.uniform(0,6.3))/k;o[:,0]+=w*(1.2,1,.7)[j];o[:,1]+=w*(.7,1,1.2)[j]
    return o/4,t
def fftconvolve(x,h):   # overlap-add in blocks: small memory on this PC
    n=2**18;m=n-len(h)+1;H=rfft(h,n);o=np.zeros(len(x)+len(h)-1,np.float32)
    for i in range(0,len(x),m):
        y=irfft(rfft(x[i:i+m],n)*H,n);e=min(len(o),i+n);o[i:e]+=y[:e-i].astype(np.float32)
    return o
bpm=76;b=60/bpm;bar=4*b;nb=int(np.ceil(T/bar))
CHS={"warm":[[38,57,62,66],[43,59,62,67],[35,57,62,66],[45,57,61,64]],"dark":[[38,57,62,65],[34,58,62,65],[43,58,62,67],[33,57,61,64]]}   # D G Bm A | Dm Bb Gm A
def sec(a):
    if a<t0(2):return "hook"
    if a<t0("P"):return "oil"
    if a<t0("A"):return "play"
    if a<t0(4):return "oil"
    if a<t0(7):return "fall"
    if a<t0(9):return "how"
    if a<t0(10):return "fall"
    if a<t0(14):return "play"
    if a<t0(17):return "warm"
    if a<t0(19):return "bomb"
    if a<t0(21):return "how"
    if a<t0("M"):return "oil"
    if a<t0(22):return "how"
    return "end"
# building blocks, each made once
def pluck(m):
    d=.55;t=np.arange(int(d*SR))/SR;f=hz(m);x=sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(5+3.2*k))/k**1.1 for k in range(1,9));return x*(1-np.exp(-t*900))
PL={}
def kick():
    t=np.arange(int(.42*SR))/SR;return np.sin(2*np.pi*(46*t+ 9*(1-np.exp(-t*26))))*np.exp(-t*8)+band(rs.randn(len(t)),1500,6000)*np.exp(-t*160)*.35
K=kick();HT=band(rs.randn(int(.09*SR)),6500,15000)*np.exp(-np.arange(int(.09*SR))/SR*62)
SN=band(rs.randn(int(.3*SR)),900,7500)*np.exp(-np.arange(int(.3*SR))/SR*17)
pads={}
def pad(ch):
    k=tuple(ch)
    if k not in pads:
        d=bar+1.4;o=0
        for m in ch[1:]:
            x,t=saw(hz(m),d);o=o+x
        o=band(o,140,1500);e=np.clip(t/1.0,0,1)*np.clip((d-t)/1.4,0,1);pads[k]=o*e[:,None]
    return pads[k]
def bass(m,d):
    t=np.arange(int(d*SR))/SR;f=hz(m);return np.tanh(1.6*(np.sin(2*np.pi*f*t)+.45*np.sin(4*np.pi*f*t)+.18*np.sin(6*np.pi*f*t)))*np.clip(t/.006,0,1)*np.exp(-t*4.2)

for B in range(nb):
    A=B*bar;s=sec(A+.3);ch=CHS["dark" if s in("hook","bomb","oil","fall") else "warm"][B%4]
    put(M,pad(ch),A-.5,{"hook":.24,"bomb":.3,"fall":.27,"warm":.22,"play":.16,"how":.16,"oil":.22,"end":.24}[s])
    for q in range(16):
        at=A+q*b/4;s=sec(at)
        if (s=="play" and q%4==0) or (s in("how","oil","end") and q%8==0) or (s in("hook","fall","bomb","warm") and q==0):put(M,bass(ch[0]+(12 if s=="play" and q%8==4 else 0),.9 if s!="play" else .4),at,.24)
        m=ch[[1,2,3,2,1,3,2,3][q%8]]+12
        if (s=="play" and q in(0,3,6,8,11,14)) or (s in("how","end") and q%2==0) or (s in("warm","oil") and q%4==0) or (s in("hook","fall") and q in(0,10)):
            PL.setdefault(m,pluck(m));put(M,PL[m],at,.15 if q%4==0 else .11,(-.45,.4,-.15,.55)[q%4])
        if s=="play" and q in(4,12):put(M,HT,at,.07,.3)
        if s in("how","oil") and q%8==4:put(M,HT,at,.05,-.3)
        if s in("oil","fall") and q in(0,2):put(M,K,at,.26 if q==0 else .14)
L=int(1.9*SR);ir=(band(rs.randn(L,2),250,5200)*np.exp(-np.arange(L)/SR*3.4)[:,None]).astype(np.float32);ir/=np.sqrt((ir**2).sum(0))
for q in(0,1):M[:,q]=M[:,q]*.86+.24*fftconvolve(M[:,q],ir[:,q])[:N]
tt=np.arange(N,dtype=np.float32)/SR
g=np.ones(N,np.float32)
for a,z,lv in((c(5,"officially")-.2,c(5,"worker"),.4),(t0(6),t0(7),.7),(c(9,"have")-.2,t0(10),.45),(t0(17),c(17,"same"),.6),(c(21,"maybe",1)-.4,t0(22),.4)):
    g=np.minimum(g,1-(1-lv)*np.clip((tt-a)/.5,0,1)*np.clip((z+.3-tt)/.3,0,1))
M*=(g*np.clip(tt/.4,0,1)*np.clip((T-tt)/2,0,1))[:,None]
def roar(d,a=.15,r=.5,lo=35,hi=900):
    n=int(d*SR);x=band(rs.randn(n,2),lo,hi);x/=np.abs(x).max();t=np.arange(n)/SR;cr=1+.5*np.interp(t,np.arange(0,d+.03,.03),rs.rand(len(np.arange(0,d+.03,.03))));return x*(np.clip(t/a,0,1)*np.clip((d-t)/r,0,1)*cr)[:,None]
def clank():
    t=np.arange(int(1.6*SR))/SR;x=sum(np.sin(2*np.pi*f*t+rs.uniform(0,6))*np.exp(-t*dd)*a for f,dd,a in((143,5,1),(287,6,.8),(463,8,.6),(731,10,.45),(1190,15,.3),(1873,22,.2)));return x/2.6+band(rs.randn(len(t)),200,3500)*np.exp(-t*38)*.8+np.sin(2*np.pi*(38*t+4*(1-np.exp(-t*20))))*np.exp(-t*4)*.9
def whoosh(d=.5):
    n=int(d*SR);x=rs.randn(n);u=np.linspace(0,1,n);lo=band(x,250,900);hi=band(x,900,4500);return (lo*(1-u)+hi*u*.8)*np.sin(np.pi*u)**2
def tick():
    t=np.arange(int(.07*SR))/SR;return band(rs.randn(len(t)),700,5000)*np.exp(-t*85)*.7+np.sin(2*np.pi*210*t)*np.exp(-t*60)*.6
def boom():
    t=np.arange(int(2.4*SR))/SR;return np.sin(2*np.pi*(34*t+7*(1-np.exp(-t*12))))*np.exp(-t*2.1)+band(rs.randn(len(t)),40,420)*np.exp(-t*5)*.8
def riser(d):
    n=int(d*SR);u=np.linspace(0,1,n);return band(rs.randn(n),500,6000)*u**3
CL,BO,TK=clank(),boom(),tick();E=[]
def fx(x,at,db,pan=0):
    p=np.abs(x).max();put(FX,x/p,at,10**(db/20),pan);E.append(round(at,2))
def hum(d):
    t=np.arange(int(d*SR))/SR;return sum(np.sin(2*np.pi*f*t)*a for f,a in((60,1),(120,.6),(180,.25),(240,.15)))*np.clip(t/.4,0,1)*np.clip((d-t)/.6,0,1)
def pop():
    t=np.arange(int(.12*SR))/SR;return np.sin(2*np.pi*(300*t+900*t*t))*np.exp(-t*45)
def steam(d):return band(rs.randn(int(d*SR)),1800,8000)*np.clip(np.arange(int(d*SR))/SR/.4,0,1)*np.clip((d-np.arange(int(d*SR))/SR)/.8,0,1)
def bub(d):
    x=np.zeros(int(d*SR))
    for a in np.arange(0,d-.15,.07):
        a+=rs.rand()*.05;t=np.arange(int(.08*SR))/SR;f=rs.uniform(180,520);y=np.sin(2*np.pi*(f*t+f*4*t*t))*np.exp(-t*50)*rs.uniform(.3,1);i=int(a*SR);x[i:i+len(y)]+=y[:len(x)-i]
    return x
PO=pop()
def tk(l,db=-14):[fx(TK,c(i,w,k)-.1,db) for i,w,k in l]
def bo(l,db=-11):[fx(BO,c(i,w,k)-.1,db) for i,w,k in l]
def wind(d):return roar(d,.8,1.2,120,900)
def water(d):return roar(d,.5,.8,200,4500)
fx(wind(5.8),.1,-22);bo([(0,"seventy",0)],-10);tk([(0,"not",0)],-12);bo([(1,"smoke",0)],-9);fx(whoosh(.5),c(1,"its",1)-.1,-18)
tk([(2,"coal",0),(2,"oil",0),(2,"gas",0),(2,"large",0)],-15);fx(whoosh(1.2),c(2,"tiny"),-21);tk([(2,"blood",0)],-12);bo([(2,"five",0)],-9);z=c(2,"ten")-.15;[fx(PO,z+i*.09,-17) for i in range(10)]
fx(wind(5.5),c(2,"no")-.1,-25);tk([(2,"explosion",0),(2,"sirens",0),(2,"breaking",0)],-15)
tk([(4,"two",0),(4,"twenty",0)],-13);fx(wind(5),c(4,"travelled")-.4,-20);[fx(whoosh(.9),c(4,w)-.2,-19) for w in("four","sixteen")];tk([(4,"never",0)],-13)
fx(water(4),t0(5),-24);bo([(5,"three",0)],-12);bo([(5,"one",0)],-10);tk([(5,"debated",0)]);z=c(6,"two")-.2;[fx(TK,z+i*.13,-20) for i in range(10)];fx(whoosh(1.3),c(6,"evacuation")-.5,-20);tk([(6,"most",0)]);bo([(6,"running",0)],-12)
[fx(PO,t0(7)+.4+i*.35,-16) for i in range(4)];[fx(whoosh(.7),c(8,w)-.1,-17) for w in("coal","oil","gas")];tk([(8,"zero",0)],-10);tk([(8,"998",0)],-11);tk([(8,"about",1)])
fx(water(4.4),t0(9),-22);fx(whoosh(1.5),c(9,"typhoon")-.2,-17);bo([(9,"broke",0)],-8);z=c(9,"dozens")-.1;[fx(PO,z+i*.07,-19) for i in range(18)];fx(water(5.6),c(9,"at")-.15,-19);bo([(9,"twenty",0)],-12)
fx(roar(3,.4,1,40,500),t0("P"),-24);bo([("P","crashes",0)],-10);tk([("P","planet",0)]);fx(roar(4,.6,.8,40,500),c("P","but"),-24);fx(roar(4.5,.6,.8,40,500),c("P","and")+.2,-24);tk([("P","someone",0),("P","three",0)],-13);z=c("P","thats");[fx(PO,z+i*.07,-19) for i in range(20)];tk([("P","no",1)],-12)
tk([("Q","doesnt",0),("Q","remembers",0)]);bo([("Q","big",0)],-10);fx(whoosh(.9),c("Q","disappear")-.2,-18);fx(whoosh(.8),c("E","car")-.5,-16);fx(whoosh(.8),c("E","nuclear")-.1,-16)
tk([("A","nuclear",0)]);z=c("A","three")-.1;fx(BO,c("A","bomb")-.6,-13);[fx(CL,z+i*.35,-21) for i in range(3)];tk([("A","image",0)]);fx(whoosh(1.4),c("A","every")-.2,-18);tk([("A","highest",0)],-12);z=c("A","what")-.1;e=c("A","gas");[fx(CL,z+(e-z)*i/7,-19) for i in range(7)];bo([("A","gas",0)],-9)
bo([(10,"bomb",0)],-9);tk([(10,"scared",0),(10,"caution",0),(10,"exactly",0)]);fx(hum(7),c(10,"well"),-27);h=c(10,"crash")-.05;fx(roar(2.2,1.6,.3,60,900),h-2,-17);fx(BO,h,-6);fx(CL,h+.02,-12);tk([(10,"others",0)])
tk([(13,"see",0),(13,"smell",0),(13,"feel",0),(13,"always",0)]);[fx(PO,c(13,w)-.1,-14) for w in("soil","air","banana")];fx(roar(3.4,.6,1.2,80,1200),c(13,"one")+.6,-20);bo([(13,"few",0)],-11)
tk([(14,"perfectly",0)]);bo([(14,"of",0)],-10);fx(CL,c(14,"two")-.1,-20);fx(CL,c(14,"two")+.25,-21)
bo([(15,"waste",0)],-13);fx(hum(9),t0(15),-27);z=c(15,"four")-.2;[fx(CL,z+i*.32,-24) for i in range(5)];fx(roar(1.6,.2,.9,30,300),c(15,"mountain")-.3,-14);fx(whoosh(.7),c(15,"but"),-18);tk([(15,"heavy",0),(15,"small",0),(15,"america",0)]);fx(whoosh(1),c(15,"fit")-.2,-18);fx(roar(1.1,.1,.5,40,500),c(15,"stacked")-.2,-17)
tk([(16,"except",0)],-12);fx(roar(3,.5,1,40,700),c(16,"more")-.4,-19);z=c(16,"put",1)-.1;[fx(TK,z+i*.13+.3,-17) for i in range(8)];fx(CL,c(16,"close")+.2,-12);bo([(16,"leave",0)],-13);tk([(16,"october",0)],-12)
bo([(17,"bomb",0)],-6);fx(roar(4.5,.05,3,30,500),c(17,"bomb")-.1,-13);fx(bub(.8),c(17,"five")-.2,-18);fx(bub(1.2),c(17,"ninety")-.2,-15);tk([(17,"same",1)]);bo([(17,"tested",0)],-8);tk([(17,"1974",0),(17,"canada",0)]);bo([(17,"atoms",0)],-12)
tk([(18,"nuclear",0)]);z=c(18,"new")+.15;[fx(PO,z+i*.25,-15) for i in range(3)];tk([(18,"nervous",0)],-13);tk([(19,"yes",0),(19,"not",0),(19,"safest",0)],-13)
tk([(20,"fear",0),(20,"but",0),(20,"if",0)]);bo([(20,"why",0)],-11);fx(CL,c(21,"built")-.1,-21);tk([(21,"seven",0)]);bo([(21,"thirty",0)],-11);bo([(21,"money",0)],-9);fx(wind(5),t0("M"),-26);tk([("M","every",0),("M","means",0)]);fx(roar(1,.1,.5,40,500),c("M","nuclear")-.15,-17);fx(whoosh(1.1),c("M","who")-.1,-15);bo([("M","who",0)],-9);fx(hum(8),t0(22),-26);tk([(22,"signing",0)]);bo([(22,"why",0)],-9);tk([(22,"part",0)],-11)
# --- mix: the voice leads
r=subprocess.run([str(shorts.find_ffmpeg()),"-nostdin","-v","error","-i",str(F/"voice.wav"),"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout;V=np.frombuffer(r,np.float32).copy();V=np.pad(V,(0,max(0,N-len(V))))[:N]
rm=lambda x:np.sqrt((x[np.abs(x)>.02*np.abs(x).max()]**2).mean());V*=.80/np.abs(V).max();vr=rm(V)
en=np.interp(tt,np.arange(0,N,480)/SR,[np.sqrt((V[i:i+480]**2).mean()) for i in range(0,N,480)]);k=9600;en=fftconvolve(en,np.ones(k)/k)[k//2:N+k//2];on=np.clip(en/(vr*.35),0,1)
M*=vr*10**(-17/20)/np.sqrt((M**2).mean());M*=(1-.30*on)[:,None];FX*=(vr/.12)*.62;FX*=(1-.42*on)[:,None]
VV=np.stack([V,V],1);BG=M+FX;X=VV+BG;pk=np.abs(X).max();gain=min(1,.89/pk);
if pk>.89:   # only the rare peaks above the ceiling are eased, the voice is never pumped
    a=np.abs(X).max(1);w=480;blk=np.array([a[i:i+w].max() for i in range(0,N,w)]);nd=np.minimum(1,.89/np.maximum(blk,1e-6));nd=np.array([nd[max(0,i-2):i+3].min() for i in range(len(nd))]);nd=np.convolve(np.pad(nd,2,mode="edge"),np.ones(5)/5,"valid");gg=np.interp(np.arange(N),np.arange(len(nd))*w+w/2,nd);BG=X*np.minimum(gg,1)[:,None]-VV;X=np.clip(VV+BG,-.97,.97)
for n,x in(("nar",VV),("sound",BG),("mix",X)):sf.write(F/f"{n}.wav",x.astype(np.float32),SR,subtype="PCM_16")
db=lambda x:round(float(20*np.log10(np.sqrt((x**2).mean())+1e-9)),1);sp=on>.6;print("dur",T,"peak",round(pk,2),"voice",db(V[sp]),"music under voice",round(db(M[sp])-db(V[sp]),1),"fx under voice",round(db(FX[sp])-db(V[sp]),1),"events",len(E))
