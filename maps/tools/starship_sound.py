"""Original music + effects for the Starship short: every sound here is synthesised (no samples, no song)."""
import json,numpy as np,soundfile as sf,subprocess,sys;from pathlib import Path;from numpy.fft import rfft,irfft,rfftfreq
R=Path(r"C:\Users\USER\Downloads\agent-hq-core\agent-hq-core");sys.path.insert(0,str(R));import shorts
F=R/"content/project-6/long/fs-starship";SR=48000;pr=json.loads((F/"_props.json").read_text(encoding="utf8"));T=pr["seconds"];N=int(round(T*SR));LN=pr["lines"];rs=np.random.RandomState(7)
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
bpm=104;b=60/bpm;bar=4*b;nb=int(np.ceil(T/bar))
CH=[[38,57,62,65],[34,58,62,65],[41,57,60,65],[36,55,60,64]]   # Dm Bb F C
sec=lambda at:"orbit" if t0(13)<=at<t0(16) else "fall" if t0(16)<=at<c(18,"close") else "end" if at>=c(18,"close") else "launch" if t0(8)<=at<t0(13) else "build" if at>=t0(4) else "intro"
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
KT=[]
for B in range(nb):
    ch=CH[B%4];A=B*bar;s=sec(A+.2)
    put(M,pad(ch),A-.5,{"intro":.17,"build":.17,"launch":.19,"orbit":.27,"fall":.18,"end":.25}[s])
    for q in range(16):
        at=A+q*b/4;s=sec(at)
        if s!="orbit" and q%2==0:put(M,bass(ch[0] if q%8!=6 else ch[0]+12,.34),at,{"intro":.16,"build":.22,"launch":.27,"fall":.25,"end":.25}[s])
        pt=[1,2,3,2,1,3,2,3];m=ch[pt[q%8]]+12+(12 if s in("orbit","end") and q%8==7 else 0)
        if (s=="orbit" and q%2==0) or (s in("launch","fall","end")) or (s=="build" and q%4!=3) or (s=="intro" and q%4==0):
            PL.setdefault(m,pluck(m));put(M,PL[m],at,{"orbit":.17,"intro":.13}.get(s,.105)*(1 if q%4==0 else .72),(-.45,.4,-.15,.55)[q%4])
        if s in("build","launch","fall","end") and q%4==0 and not(s=="build" and q%8):put(M,K,at,.42 if s!="build" else .3);KT.append(at)
        if s in("launch","fall","end") and q%4==2:put(M,HT,at,.10,.3)
        if s in("launch","end") and q in(4,12):put(M,SN,at,.10)
        if s=="orbit" and q in(0,8):put(M,HT,at,.03,-.4)
# a little space: decaying-noise reverb
L=int(1.9*SR);ir=band(rs.randn(L,2),250,5200)*np.exp(-np.arange(L)/SR*3.4)[:,None];ir/=np.sqrt((ir**2).sum(0));n2=N+L
M=M*.86+.22*irfft(rfft(M,n2,axis=0)*rfft(ir,n2,axis=0),n2,axis=0)[:N]
# drops where the story turns: a breath before the catch, before 'the ship', before the arms close
g=np.ones(N);tt=np.arange(N)/SR
for a,z,lv in ((c(11,"two")-.1,c(11,"catch"),.35),(t0(12),t0(13),.45),(c(17,"swings"),c(18,"close"),.45)):
    g=np.minimum(g,1-(1-lv)*np.clip((tt-a)/.3,0,1)*np.clip((z+.12-tt)/.12,0,1))
M*=g[:,None];M*=(np.clip(tt/.4,0,1)*np.clip((T-tt)/1.8,0,1))[:,None]
# --- effects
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
h0=c(0,"sky")-.25;fx(roar(h0+.35,.05,.4),0,-15);fx(CL,h0,-9);half=c(0,"both");fx(whoosh(),half-.3,-17);fx(BO,c(1,"never"),-11)
b1=c(2,"lost");fx(whoosh(.8),b1,-18);fx(roar(1.1),c(2,"burned"),-20);fx(band(rs.randn(int(.9*SR)),300,3500)*np.exp(-np.arange(int(.9*SR))/SR*4),b1+1.5,-22)
D=(t0(4)-t0(3));[fx(whoosh(.7),t0(3)+i*D*.27+.55,-19,.3) for i in range(3)]
for i in range(3):fx(TK,t0(4)+.1+i*.35,-17);fx(TK,c(5,"each")+i*.28,-14)
[fx(whoosh(.35),x-.1,-19) for x in(c(4,"reach"),c(4,"catch"),c(4,"catch",1))];fx(BO,c(5,"until")+.1,-11);fx(TK,c(5,"december"),-14)
fx(whoosh(.5),t0(6),-19);fx(riser(1.6),c(6,"tall")-.6,-24);fx(TK,c(6,"tall")+.88,-14);fx(whoosh(.4),t0(7),-19)
for i in range(11):fx(TK,t0(8)+i*(c(8,"engines")+.3-t0(8))/11,-22)
p=c(8,"push")-.1;q=c(8,"power")-.1;fx(roar(q-p+.5,.12,.5,30,1400),p,-10);fx(whoosh(.45),q,-19)
fx(roar(c(9,"separate")-t0(9),.1,.2),t0(9),-15);fx(BO,c(9,"separate")-.3,-9);fx(whoosh(.9),c(9,"turns")-.1,-18);fx(roar(c(10,"landing")+.45-c(9,"falls")+.1,.3,.15,35,1200),c(9,"falls")-.1,-14);fx(roar(c(7,"stacked")-c(6,"largest")-.4,.2,.25,30,1200),c(6,"largest")-.1,-17)
fx(TK,c(10,"doesn"),-12);fx(roar(1.2),c(10,"others")-.1,-17);h=c(11,"catch");fx(roar(h+.3-t0(11),1.4,.35),t0(11),-13);fx(CL,h,-6);fx(BO,h,-11);fx(roar(max(.4,t0(12)-h-.75),.05,.2,35,1200),h+.75,-14)
fx(TK,t0(12)+.1,-15);fx(TK,c(12,"easy")+.1,-14);d0=c(13,"drops")-.15
for i in range(8):fx(TK,d0+.2+i*(c(13,"satellites")-d0)/8,-24,(-.5,.5)[i%2])
E1=c(15,"lines")+.15;fx(riser(1.4),E1-1.4,-23);fx(TK,E1,-13);fx(roar(c(16,"thousands")-t0(16),.8,.4,120,2200),t0(16),-19);fx(roar(t0(17)-c(16,"thousands")+.1,.1,.3,60,1500),c(16,"thousands")-.1,-15)
fx(whoosh(1.0),t0(17),-20);l=c(17,"three")-.1;h2=c(18,"close");fx(roar(h2+.3-l,.12,.35),l,-11);fx(whoosh(1.1),c(17,"swings")-.1,-16);fx(CL,h2,-5);fx(BO,h2,-9)
hm=c(19,"whole")-.1;fx(TK,hm+.1,-12);fx(TK,hm+.35,-12);fx(roar(c(20,"if")-t0(20),.1,.3,35,1200),t0(20),-16);fx(whoosh(.3),c(20,"throw")+.2,-15);fx(CL,c(20,"catch")-.1,-13);fl=c(20,"fly",1)-.1;fx(riser(fl-c(20,"refuel")),c(20,"refuel"),-24);fx(roar(T-fl,.15,1.2,28,1300),fl,-9);fx(BO,fl,-10)
# --- mix: the voice leads
r=subprocess.run([str(shorts.find_ffmpeg()),"-nostdin","-v","error","-i",str(F/"voice.wav"),"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout;V=np.frombuffer(r,np.float32).copy();V=np.pad(V,(0,max(0,N-len(V))))[:N]
rm=lambda x:np.sqrt((x[np.abs(x)>.02*np.abs(x).max()]**2).mean());V*=.80/np.abs(V).max();vr=rm(V)
en=np.interp(tt,np.arange(0,N,480)/SR,[np.sqrt((V[i:i+480]**2).mean()) for i in range(0,N,480)]);k=9600;en=irfft(rfft(en,N+k)*rfft(np.ones(k)/k,N+k),N+k)[k//2:N+k//2];on=np.clip(en/(vr*.35),0,1)
M*=vr*10**(-15/20)/np.sqrt((M**2).mean());M*=(1-.30*on)[:,None];FX*=(vr/.12)*.62;FX*=(1-.42*on)[:,None]
VV=np.stack([V,V],1);BG=M+FX;X=VV+BG;pk=np.abs(X).max();gain=min(1,.89/pk);
if pk>.89:   # only the rare peaks above the ceiling are eased, the voice is never pumped
    a=np.abs(X).max(1);w=480;blk=np.array([a[i:i+w].max() for i in range(0,N,w)]);nd=np.minimum(1,.89/np.maximum(blk,1e-6));nd=np.array([nd[max(0,i-2):i+3].min() for i in range(len(nd))]);nd=np.convolve(np.pad(nd,2,mode="edge"),np.ones(5)/5,"valid");gg=np.interp(np.arange(N),np.arange(len(nd))*w+w/2,nd);BG=X*np.minimum(gg,1)[:,None]-VV;X=np.clip(VV+BG,-.97,.97)
for n,x in(("nar",VV),("sound",BG),("mix",X)):sf.write(F/f"{n}.wav",x.astype(np.float32),SR,subtype="PCM_16")
db=lambda x:round(float(20*np.log10(np.sqrt((x**2).mean())+1e-9)),1);sp=on>.6;print("dur",T,"peak",round(pk,2),"voice",db(V[sp]),"music under voice",round(db(M[sp])-db(V[sp]),1),"fx under voice",round(db(FX[sp])-db(V[sp]),1),"events",len(E))
