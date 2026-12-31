"""Original music + effects for nuclear part 3: every sound here is synthesised (no samples, no song)."""
import json,numpy as np,soundfile as sf,subprocess,sys;from pathlib import Path;from numpy.fft import rfft,irfft,rfftfreq
R=Path(r"C:\Users\USER\Downloads\agent-hq-core\agent-hq-core");sys.path.insert(0,str(R));import shorts
F=R/"content/project-6/long/nuclear-3";SR=48000;pr=json.loads((F/"_props.json").read_text(encoding="utf8"));T=pr["seconds"];N=int(round(T*SR));LN={str(l["id"]):l for l in pr["lines"]};rs=np.random.RandomState(33)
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
bpm=80;b=60/bpm;bar=4*b;nb=int(np.ceil(T/bar))
CHS={"warm":[[38,57,62,66],[43,59,62,67],[35,57,62,66],[45,57,61,64]],"dark":[[38,57,62,65],[34,58,62,65],[43,58,62,67],[33,57,61,64]]}   # D G Bm A | Dm Bb Gm A
def sec(a):
    for z,n in((t0(1),"hook"),(t0(2),"how"),(c(2,"so"),"oil"),(t0(3),"play"),(c(3,"it",1),"fall"),(c(3,"but"),"warm"),(t0(4),"fall"),(t0(6),"play"),(t0(7),"how"),(t0(8),"hook"),(t0(9),"oil"),(t0(10),"bomb"),(t0(12),"play"),(t0(13),"how"),(t0(14),"warm"),(t0(15),"fall"),(t0(16),"warm"),(t0(17),"how"),(t0(18),"warm")):
        if a<z:return n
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
for a,z,lv in((c(3,"and",4)-.2,c(3,"in",4),.55),(c(9,"ask")-.2,t0(10),.35),(c(14,"nuclear")-.2,c(14,"rain"),.5),(c(16,"heres")-.2,c(16,"closing"),.4),(c(17,"but")-.2,t0(18),.5)):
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
fx(wind(5),.1,-24);fx(BO,2.0,-8);fx(roar(3.2,.3,1.6,35,600),2.1,-10);tk([(0,"buys",0)]);fx(whoosh(.9),c(0,"france")-.3,-17);bo([(0,"nuclear",1)],-9)
tk([(1,"side",1)]);fx(whoosh(1),c(1,"opposite")-.2,-17);bo([(1,"who",0)],-10);fx(whoosh(.8),c(1,"whole")-.4,-18)
tk([(2,"1973",0),(2,"no",0),(2,"little",0)],-13);z=c(2,"fiftysix")-.3;[fx(PO,z+i*.12,-17) for i in range(18)];tk([(2,"fifteen",0),(2,"thirds",0)]);z=c(2,"sells")-.1;[fx(whoosh(.5),z+i*.22,-21) for i in range(6)];tk([(2,"neighbors",0)])
z=t0(3);fx(BO,z+2,-10);fx(roar(4,.4,2,35,600),z+2.1,-13);tk([(3,"eight",0),(3,"closed",0),(3,"more",0)],-13);fx(wind(7),c(3,"built")-.3,-25);fx(roar(4.5,.6,.8,40,400),c(3,"but")-.2,-23);fx(whoosh(1),c(3,"ten")-.2,-15);bo([(3,"ten",0)],-13);fx(steam(7),c(3,"and",4)+.7,-27);bo([(3,"hundreds",0)],-12);tk([(3,"dirty",0),(3,"january",0)]);bo([(3,"huge",1)],-9)
z=t0(4)+.1;[fx(PO,z+i*.32,-15) for i in range(7)];fx(BO,c(4,"well")+.35,-9);bo([(4,"money",0)],-9)
z=c(5,"four")-.25;[fx(TK,z+i*.17,-13) for i in range(4)];tk([(5,"and",0),(5,"one",0),(5,"fraction",0)],-13);fx(roar(5.5,.4,.6,60,500),c(5,"how"),-24);[fx(CL,c(5,"how")+.4+i*.85,-23) for i in range(6)];tk([(5,"build",2),(5,"with",0)]);fx(whoosh(1),c(5,"forgets")-.1,-16);bo([(5,"zero",0)],-9)
z=t0(6)+.1;[fx(PO,z+i*.07,-20) for i in range(25)];fx(whoosh(.9),c(6,"half")-.2,-17);tk([(6,"started",0),(6,"april",0)]);fx(roar(4.8,.5,.8,40,350),t0(7),-23);bo([(7,"who",0)],-8)
z=c(8,"three")-.4;[fx(TK,z+i*.05,-17) for i in range(16)];fx(roar(1.4,.1,.8,40,500),z,-13);tk([(8,"every",0),(8,"sixty",0)]);z=c(8,"so");[fx(CL,z+.4+i*.7,-25) for i in range(7)];tk([(8,"customer",0),(8,"lifetime",0)]);fx(PO,c(8,"public")-.4,-13);fx(steam(1.6),c(8,"gas",1)-.2,-19);bo([(8,"gas",1)],-13);tk([(8,"they",0),(8,"only",0)])
tk([(9,"ohio",0),(9,"sixty",0)],-12);bo([(9,"secret",0)],-12);[fx(CL,c(9,"politician")-.3+i*.09,-19) for i in range(5)];fx(CL,c(9,"twenty")-.1,-10);tk([(9,"perfect",0),(9,"evil",0)],-12);h=c(9,"who")-.2;fx(riser(1.2),h-1.2,-19);fx(BO,h,-7)
fx(hum(5),t0(10),-26);tk([(10,"new",0)]);bo([(10,"artificial",0)],-10);fx(hum(6.5),t0(11),-26);tk([(11,"never",0)]);fx(whoosh(1.1),c(11,"twice")-.3,-16);tk([(11,"signed",0),(11,"twentyyear",0)],-13);fx(steam(1.6),c(11,"back")-.1,-19);bo([(11,"three",0)],-8);tk([(11,"melted",0),(11,"right",0)],-13);fx(steam(1.8),c(11,"2027")-.6,-19)
z=c(12,"small")-.2;[fx(PO,z+i*.2,-14) for i in range(4)];[fx(CL,c(12,"you")+i*1.1,-23) for i in range(5)];fx(CL,c(12,"cancelled")-.1,-11);bo([(12,"cancelled",0)],-11);z=c(12,"price")-.4;[fx(TK,z+i*.25,-13) for i in range(4)];tk([(12,"building",1),(12,"2030",0)]);tk([(12,"beautiful",0),(12,"prove",0)])
fx(wind(7),t0(13),-26);tk([(13,"cheaper",0),(13,"faster",0)]);fx(whoosh(1.3),c(13,"more")-.3,-16);bo([(13,"so",1)],-11);fx(wind(4),t0(14),-24);tk([(14,"goes",0),(14,"stops",0)]);fx(hum(3.8),c(14,"and")-.1,-24);fx(whoosh(.5),c(14,"and")+.3,-19);z=c(14,"can");e=c(14,"winter");[fx(TK,z+(e-z)*i/7,-15) for i in range(8)];bo([(14,"nuclear",0)],-9);fx(steam(4.3),c(14,"nuclear"),-26);tk([(14,"rain",0),(14,"night",0),(14,"winter",1)],-13)
tk([(15,"nuclear",0)]);fx(whoosh(.9),c(15,"they")-.1,-16);fx(roar(1.8,.2,1,35,400),c(15,"smoke")-.4,-13);bo([(15,"smoke",0)],-11);bo([(16,"who",0)],-12);tk([(16,"heres",0),(16,"safe",0)]);fx(roar(4.6,.5,.8,40,400),c(16,"closing"),-24);bo([(16,"makes",0)],-9);[fx(CL,c(16,"building")+.3+i*.9,-24) for i in range(4)];tk([(16,"only",0)]);fx(whoosh(1),c(16,"thirtynine")-.3,-17);tk([(16,"triple",0),(16,"2050",0)]);tk([(16,"promise",1),(16,"building",1)])
fx(hum(4),t0(17),-28);tk([(17,"too",0)],-12);tk([(17,"scared",0),(17,"walked",0),(17,"now",0)]);[fx(whoosh(.6),c(17,"not")+.3+i*.35,-20) for i in range(4)];bo([(17,"finally",0)],-10);bo([(18,"your",0)],-12);fx(roar(1.1,.1,.6,40,500),c(18,"reactor")-.4,-15);tk([(18,"would",0)],-12);fx(TK,c(18,"would")+.15,-12);bo([(18,"tell",0)],-11)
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
