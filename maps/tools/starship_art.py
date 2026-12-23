"""Our own halftone cut-outs for the Starship short (16 px = 1 m)."""
import numpy as np, math
from PIL import Image, ImageDraw, ImageFilter
from pathlib import Path
O=Path(r"C:\Users\USER\Downloads\agent-hq-core\agent-hq-core\content\project-6\long\fs-starship\art");O.mkdir(exist_ok=True)
rs=np.random.RandomState(4);K=16;SS=2
def half(L,cell=5.0,ang=45):   # dots of ink on paper
    h,w=L.shape;y,x=np.mgrid[0:h,0:w].astype(np.float32);a=math.radians(ang);u=(x*math.cos(a)+y*math.sin(a))/cell;v=(-x*math.sin(a)+y*math.cos(a))/cell
    t=.5+.25*(np.cos(2*np.pi*u)+np.cos(2*np.pi*v));q=np.clip((L-t)*5+.5,0,1);q=np.where(L<.10,0,q);return q
def save(n,L,M,edge=7):   # L tone 0-1, M mask 0-255 image
    m=M.filter(ImageFilter.GaussianBlur(.7));ma=np.asarray(m,np.float32)/255;inn=np.asarray(M.filter(ImageFilter.MinFilter(5)),np.float32)/255
    q=half(np.clip(L,0,1));q=np.where(inn<.5,0,q)[...,None];c=np.array([26,25,24])*(1-q)+np.array([240,236,224])*q
    out=np.asarray(M.filter(ImageFilter.MaxFilter(edge)).filter(ImageFilter.GaussianBlur(.8)),np.float32)/255
    rgb=c*ma[...,None]+np.array([246,242,231])*(1-ma[...,None]);Image.fromarray(np.dstack([rgb,out*255]).astype(np.uint8),"RGBA").save(O/f"{n}.png");print(n,L.shape[::-1])
def cyl(w,x0,x1,H,dark=0):   # steel cylinder tone by column
    x=np.arange(w);u=np.clip((x-x0)/(x1-x0),0,1);t=.18+.62*np.exp(-((u-.30)/.13)**2)+.28*np.exp(-((u-.62)/.10)**2)+.10*np.sin(u*math.pi)-.10*(u>.85)
    return np.tile(t,(H,1)).astype(np.float32)
# --- booster: 72 m x 9 m
P=60;w=9*K+2*P+60;h=72*K+30;x0=(w-9*K)//2;x1=x0+9*K
L=cyl(w,x0,x1,h);y=np.arange(h)
for r in range(0,h,int(1.83*K)): L[r:r+2]*=.45
L+=rs.normal(0,.02,L.shape)+np.interp(y,[0,h],[.05,-.08])[:,None];L[h-150:]*=np.interp(np.arange(150),[0,150],[1,.45])[:,None]
M=Image.new("L",(w,h),0);d=ImageDraw.Draw(M);d.rectangle((x0,0,x1,h-22),fill=255)
for q in np.linspace(x0+8,x1-28,7): d.polygon((q+4,h-22,q+16,h-22,q+20,h-2,q,h-2),fill=255)
L[:52]=.12
for q in range(x0,x1,22): L[8:44,q+6:q+16]=.75      # hot-staging ring
fy=95
for sx in (-1,1):
    X=x0 if sx<0 else x1;b=(X-64,fy,X+4,fy+74) if sx<0 else (X-4,fy,X+64,fy+74);d.rectangle(b,fill=255);xa,ya,xb,yb=map(int,b);L[ya:yb,xa:xb]=.12
    for gx in range(xa+5,xb-6,16):
        for gy in range(ya+5,yb-6,16): L[gy:gy+10,gx:gx+10]=.85
for sx in (-1,1):
    X=x0-16 if sx<0 else x1; d.polygon((X,h-300,X+16,h-300,X+16,h-22,X,h-22),fill=255);L[h-300:h-22,X:X+16]=.3
save("booster",L,M)
# --- ship: 52 m
def ship(tiles):
    w=9*K+2*110+40;h=52*K+26;cx=w//2;x0=cx-72;x1=cx+72;L=cyl(w,x0,x1,h)
    for r in range(260,h,int(1.83*K)): L[r:r+2]*=.45
    L+=rs.normal(0,.02,L.shape);M=Image.new("L",(w,h),0);d=ImageDraw.Draw(M);nose=250
    pts=[];
    for i in range(41):
        yy=nose*i/40;r=72*math.sqrt(max(0,1-((nose-yy)/nose)**1.75));pts.append((r,yy))
    d.polygon([(cx-r,yy+4) for r,yy in pts]+[(cx-72,h-18),(cx+72,h-18)]+[(cx+r,yy+4) for r,yy in reversed(pts)],fill=255)
    for i in range(6): q=x0+10+i*22;d.polygon((q+4,h-18,q+13,h-18,q+17,h-2,q,h-2),fill=255)
    for s in (-1,1):
        fw=[(cx+s*48,95),(cx+s*112,205),(cx+s*112,262),(cx+s*66,270)];af=[(cx+s*68,h-330),(cx+s*122,h-215),(cx+s*122,h-38),(cx+s*68,h-30)]
        for p in (fw,af):
            d.polygon(p,fill=255);m2=Image.new("L",(w,h),0);ImageDraw.Draw(m2).polygon(p,fill=255);k=np.asarray(m2)>0;L[k]=.16 if (tiles or s>0) else .5
    if tiles:
        yy,xx=np.mgrid[0:h,0:w];c=13;ro=(yy//int(c*.87)).astype(int);qx=(xx+(ro%2)*c/2)%c;ed=(qx<1.8)|((yy%int(c*.87))<1.8);L=np.where(ed,.62,.14+.10*np.exp(-(((xx-cx)/72+.3)/.4)**2));L[h-120:]*=1
    else:
        yy,xx=np.mgrid[0:h,0:w];L=np.where((xx>cx+26)&(yy<h-20),L*.25+.02,L)
        for i in range(4): L[330:333,x0+6:x0+60]=.1
    return L.astype(np.float32),M
L,M=ship(False);save("ship",L,M)
L,M=ship(True);save("ship_tiles",L,M)
# --- tower: 146 m at 10 px/m
k=10;w,h=230,1480;M=Image.new("L",(w,h),0);d=ImageDraw.Draw(M);a,b=60,170
for x in (a,b,(a+b)//2): d.line((x,60,x,h),fill=255,width=11 if x!=(a+b)//2 else 7)
for i,yy in enumerate(range(60,h,71)):
    d.line((a,yy,b,yy),fill=255,width=8);d.line((a,yy,b,yy+71),fill=255,width=6);d.line((b,yy,a,yy+71),fill=255,width=6)
d.rectangle((a-26,28,b+26,66),fill=255);d.line((115,0,115,30),fill=255,width=7);d.rectangle((a-6,h-90,b+6,h),fill=255)
for yy in range(200,h-100,213): d.rectangle((b,yy,b+30,yy+34),fill=255)
L=np.full((h,w),.22,np.float32)+rs.normal(0,.05,(h,w)).astype(np.float32);save("tower",L,M,5)
# arms: 430 long truss, root on the right
w,h=430,120;M=Image.new("L",(w,h),0);d=ImageDraw.Draw(M);d.polygon((0,34,w-40,10,w-40,24,0,46),fill=255);d.polygon((0,52,w-40,96,w-40,110,0,64),fill=255);d.rectangle((0,30,30,68),fill=255);d.rectangle((w-52,0,w,h),fill=255)
for i in range(8):
    x=30+i*44;yt=34-24*x/(w-40)+6;yb=52+44*x/(w-40)+6;d.line((x,yt,x+22,yb),fill=255,width=7);d.line((x+22,yb,x+44,yt-2),fill=255,width=7)
save("arm",np.full((h,w),.25,np.float32),M,5)
# pad mount
w,h=300,150;M=Image.new("L",(w,h),0);d=ImageDraw.Draw(M);d.rectangle((0,0,w,38),fill=255)
for x in (12,82,196,262): d.rectangle((x,38,x+28,h),fill=255)
save("mount",np.full((h,w),.2,np.float32)+(np.arange(w)[None]%40<4)*.3,M,5)
# airliner, side view, nose right
w,h=760,300;M=Image.new("L",(w,h),0);d=ImageDraw.Draw(M);d.rounded_rectangle((60,120,700,196),38,fill=255);d.polygon((640,120,735,160,735,172,650,196),fill=255);d.polygon((70,140,24,20,92,20,170,130),fill=255);d.polygon((90,150,20,120,60,116,160,140),fill=255);d.polygon((330,176,230,282,300,282,470,186),fill=255);d.rounded_rectangle((330,206,430,244),16,fill=255)
yy,xx=np.mgrid[0:h,0:w];L=(.86-.5*np.clip((yy-130)/70,0,1)).astype(np.float32);L[yy>198]=.4
for x in range(130,640,22): L[142:156,x:x+11]=.05
L[136:154,668:704]=.05;L[(yy<118)]=.35;save("jet",L,M)
# skydiver, belly down, seen from the side
w,h=420,190;M=Image.new("L",(w,h),0);d=ImageDraw.Draw(M);d.ellipse((330,52,392,114),fill=255);d.polygon((150,92,330,70,342,118,160,132),fill=255);d.rounded_rectangle((190,42,310,92),18,fill=255)
d.line((320,96,372,140,412,104),fill=255,width=24,joint="curve");d.line((300,108,336,158,384,164),fill=255,width=22,joint="curve");d.line((165,112,86,122,40,58),fill=255,width=30,joint="curve");d.line((165,120,70,138,16,84),fill=255,width=26,joint="curve")
yy,xx=np.mgrid[0:h,0:w];L=(.62-.45*np.clip((yy-50)/90,0,1)+.12*np.sin(xx/19)*np.cos(yy/13)).astype(np.float32);L[60:82,360:392]=.95;save("diver",L,M)
# paper
w,h=1080,1920;n=np.asarray(Image.fromarray(rs.randint(0,255,(120,68),np.uint8)).resize((w,h),Image.BICUBIC),np.float32)/255;n2=np.asarray(Image.fromarray(rs.randint(0,255,(480,270),np.uint8)).resize((w,h),Image.BICUBIC),np.float32)/255
p=np.array([214,206,187])+((n-.5)*11+(n2-.5)*7+rs.normal(0,2.6,(h,w)))[...,None];im=Image.fromarray(np.clip(p,0,255).astype(np.uint8));d=ImageDraw.Draw(im,"RGBA")
for x in range(90,w,225): d.line((x,0,x,h),fill=(60,52,40,46),width=1)
for y in range(75,h,225):
    d.line((0,y,w,y),fill=(60,52,40,46),width=1)
    for x in range(90,w,225): d.line((x-7,y,x+7,y),fill=(30,26,20,170),width=2);d.line((x,y-7,x,y+7),fill=(30,26,20,170),width=2)
im.save(O/"paper.png")
S=im.copy()
for n,s,x,y in (("booster",.8,40,60),("ship",.8,300,60),("ship_tiles",.8,560,60),("tower",.7,860,60),("arm",.8,560,760),("mount",.8,560,880),("jet",.6,560,1040),("diver",.8,560,1260)):
    q=Image.open(O/f"{n}.png");q=q.resize((int(q.width*s),int(q.height*s)),Image.LANCZOS);S.paste(q,(x,y),q)
S.crop((0,0,1080,1440)).save(O/"_check.png")
# land dots for the globe
import json;from pathlib import Path as PP
g=json.loads((PP.home()/".agent-hq-anim/land.json").read_text());print(type(g),str(g)[:160])
