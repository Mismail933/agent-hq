"""Original music + effects for nuclear part 1: every sound here is synthesised (no samples, no song)."""
import json,numpy as np,soundfile as sf,subprocess,sys;from pathlib import Path;from numpy.fft import rfft,irfft,rfftfreq
R=Path(r"C:\Users\USER\Downloads\agent-hq-core\agent-hq-core");sys.path.insert(0,str(R));import shorts
F=R/"content/project-6/long/nuclear-1";SR=48000;pr=json.loads((F/"_props.json").read_text(encoding="utf8"));T=pr["seconds"];N=int(round(T*SR));LN={l["id"]:l for l in pr["lines"]};rs=np.random.RandomState(7)
import re
def c(i,w,n=0):
    k=0
    for x in LN[i]["words"]:
        if re.sub("[^a-z0-9]","",x[0].lower()).startswith(w):
            if k==n:return x[1]
            k+=1
    raise SystemExit((i,w))
t0=lambda i:LN[i]["t0"]-.12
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
    if a<t0(0):return "play"
    if a<t0(1):return "hook"
    if a<t0(3):return "warm"
    if a<t0(4):return "bomb"
    if a<t0(5):return "warm"
    if a<t0(8):return "play"
    if a<t0(13):return "how"
    if a<c(14,"made"):return "oil"
    if a<t0(15):return "play"
    if a<t0(20):return "fall"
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
for a,z,lv in((t0(15),t0(16),.5),(c(17,"two")-.2,c(17,"followed")+.5,.55),(c(19,"nuclear")-.3,t0(20),.45)):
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
fx(bub(t0("B")-.3),.2,-21);fx(TK,c("A","main")-.1,-14);[fx(PO,c("B",w,k)-.1,-14) for w,k in(("combustion",0),("pressurized",0),("pressurized",1),("turns",0))];fx(roar(2.2,.2,1,200,2500),c("B","combustion")-.1,-21);fx(steam(1.8),c("B","pressurized",1),-23);fx(whoosh(1.3),c("B","turns")-.1,-18);fx(roar(t0(0)-t0("C"),.3,.5,300,3000),t0("C"),-24);fx(TK,c("C","like")-.1,-13);fx(TK,c(0,"little")+.1,-12);w=c(0,"as")-.1;fx(roar(2.1,.1,.6,90,1600),w+.3,-15);fx(BO,c(0,"ton")-.05,-14)
fx(TK,c(1,"nine"),-15);fx(TK,c(1,"half")+.1,-15)
fx(BO,t0(3)+.2,-9);fx(BO,c(3,"destroyed")-.1,-13)
fx(TK,c(4,"atoms")-.1,-15);fx(TK,c(5,"too")-.1,-15);fx(roar(4.5,.8,1.4,50,500),t0(7),-20);fx(TK,c(7,"forty")-.1,-15);fx(TK,c(7,"stayed")-.2,-12)
fx(hum(4.5),t0(8),-24);fx(PO,c(8,"way")-.1,-14);fx(bub(t0(9)-(c(8,"very")-.7)),(c(8,"very")-.7),-20)
h=c(9,"splits")-.05;fx(whoosh(.9),c(9,"hit")+.2,-20,-.4);fx(BO,h,-9);fx(CL,h,-19);fx(whoosh(.6),c(9,"throws")-.2,-20,.4)
g2=c(9,"split",1);[fx(PO,g2+i*.12,-15) for i in range(3)];g3=c(9,"then")-.1;[fx(PO,g3+i*.07,-18,.4) for i in range(9)];fx(TK,c(9,"chain"),-13)
r=c(10,"runs")-.1;[fx(PO,r+np.sqrt(i)*.12,-20) for i in range(0,40,3)];fx(riser(1.2),r,-20);fx(BO,c(10,"instant"),-7)
d=c(10,"control")-.1;fx(roar(1.6,.2,.3,80,700),d,-22);fx(CL,d+1.55,-17);fx(hum(2.5),c(10,"steady")-.1,-24)
fx(bub(4),c(11,"water")-.2,-24);fx(TK,c(11,"325")-.1,-14);fx(steam(2.4),c(11,"steam")-.2,-23);fx(whoosh(1.4),c(11,"spins")-.2,-19);fx(hum(2.2),c(11,"electricity")-.2,-20);fx(steam(4),t0(12),-27)
fx(BO,c(13,"war")-.1,-10);fx(CL,c(13,"cut")-.05,-14);z=c(13,"price")+.7;[fx(TK,z+i*(c(13,"twelve")-z)/9,-19) for i in range(9)]
o=c(14,"over")-.1;e=c(14,"reactors")+.1;[fx(PO,o+(e-o)*i/19,-19,-.3) for i in range(19)]
fx(TK,c("D","percent"),-14);[fx(TK,c("D",w)-.1,-15) for w in("advanced","efficient","safer")];[fx(TK,c(15,w)-.1,-14) for w in("last","most","all")];[fx(BO,c(15,w)-.1,-12) for w in("three","names","changed")];fx(TK,c(21,"maybe")-.3,-12);fx(BO,t0(16),-10);fx(BO,t0(17),-12);x=c(17,"explosion")-.05;fx(BO,x,-6);fx(roar(3,.02,2.2,30,500),x,-13)
q=c(18,"huge")-.3;fx(roar(2.6,.3,1,25,140),q,-10);fx(roar(4.6,1.6,1.6,60,1200),c(18,"then")+.2,-14);fx(roar(2.6,.4,1,60,600),c(18,"three"),-18)
[fx(PO,t0(19)+.33+i*.5,-15) for i in range(3)];fx(BO,c(19,"nuclear")-.1,-9)
[fx(TK,c(20,w)-.1,-15) for w in("445","32","near","nine")];fx(BO,c(21,"asked")-.5,-11);fx(TK,c(21,"part")-.35,-11)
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
