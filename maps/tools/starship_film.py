"""long tracked portrait cuts from the CBP film (public domain): camera readings inpainted, the rocket followed. python star_film.py NAME"""
import cv2,numpy as np,subprocess,sys;from pathlib import Path
sys.path.insert(0,r"C:\Users\USER\Downloads\agent-hq-core\agent-hq-core");import shorts
F=Path(r"C:\Users\USER\Downloads\agent-hq-core\agent-hq-core\content\project-6\long\fs-starship");W,H=960,1130
# name: start, end, speed, crop width, keys [(t, cx, cy)] in source pixels
CK=[(76.4,1330,520,700),(77,1385,520,700),(78,1400,510,700),(79,1375,510,700),(80,1320,515,700),(82,1290,515,700),(86,1290,520,720),(93,1300,520,740)]
C={"r_return":(66.6,93.6,1.85,[(63.5,690,330,700),(66,810,350,700),(68,1090,420,700),(70,1116,500,700),(72,1186,560,720),(74,1130,600,720),(76,1190,600,720),(77.2,1330,540,710)]+CK[2:]),
"r_climb":(18.3,25.6,1.15,[(18,1090,520,800),(24,1080,540,800),(32,1090,520,800)]),
"r_held":(104,115.8,1.5,[(103,1240,500,700),(110,1240,505,680),(117,1230,510,660)]),
"t_hook":(36.3,47.2,1.567,[(35,850,290,660),(36,870,320,640),(38,930,470,620),(40,1000,570,600),(42,1060,650,560),(44,1075,680,520),(48,1080,690,500)]),"t_launch":(4.2,13.4,1.65,[(4,1050,560,800),(9,1040,520,860),(14,1040,500,860)])}
n=sys.argv[1];a,b,sp,K=C[n];K=np.array(K,float);c=cv2.VideoCapture(str(F/("film/toal.webm" if n[0]=="t" else "film/ift5.webm")));fps=c.get(5);c.set(0,(a-.1)*1000)
p=subprocess.Popen([str(shorts.find_ffmpeg()),"-nostdin","-y","-v","error","-f","rawvideo","-pix_fmt","bgr24","-s",f"{W}x{H}","-r","30","-i","-","-c:v","libx264","-crf","15","-preset","fast","-g","15","-pix_fmt","yuv420p",str(F/f"art/{n}.mp4")],stdin=subprocess.PIPE)
HUD=cv2.imread(str(Path(__file__).parent/'hud.png'),0)
def sm(t):   # keys joined by smooth cubics
    k=np.arange(-1.2,1.21,.2);w=np.exp(-(k/.6)**2);w/=w.sum();return [sum(np.interp(t+k,K[:,0],K[:,i])*w) for i in (1,2,3)]
def nxt():
    ok,f=c.read();return (c.get(0)/1000,f) if ok else (1e9,None)
t0,f0=nxt();t1,f1=nxt();N=int((b-a)/sp*30);cl=cv2.createCLAHE(1.6,(8,8));sh=[]
for i in range(N):
    t=a+i*sp/30
    while t1<=t:t0,f0=t1,f1;t1,f1=nxt()
    cx,cy,w=sm(t);h=w*H/W;x0=int(min(max(cx-w/2,0),1920-w-2));y0=int(min(max(cy-h/2,0 if n[0]=="t" else 48),1080-h-2));f=f0
    g=f[y0:int(y0+h)+2,x0:int(x0+w)+2].copy();q=g.astype(np.int16);m=((q[...,1]-np.maximum(q[...,0],q[...,2]))>17).astype(np.uint8)*255
    m=cv2.dilate(m,np.ones((7,7),np.uint8))
    if n[0]!="t":
        m=cv2.bitwise_or(m,HUD[y0:int(y0+h)+2,x0:int(x0+w)+2]);g=cv2.inpaint(g,m,5,cv2.INPAINT_TELEA);g=cv2.bilateralFilter(cv2.medianBlur(g,3),7,20,4)
    k=W/w;fx=min(max(cx-w/2,0),1920-w-2)-x0;fy=min(max(cy-h/2,0 if n[0]=="t" else 48),1080-h-2)-y0
    o=cv2.warpAffine(g,np.float32([[k,0,-fx*k],[0,k,-fy*k]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    o=cv2.bilateralFilter(o,9,16,6) if n[0]!="t" else cv2.bilateralFilter(o,5,12,4);o=cv2.addWeighted(o,1.12,cv2.GaussianBlur(o,(0,0),2.4),-.12,0)
    p.stdin.write(o.tobytes())
    if i%max(1,N//9)==0 and len(sh)<9:sh.append(cv2.resize(o,(230,271)))
p.stdin.close();p.wait();cv2.imwrite(str(F/f"film/_{n}.png"),np.hstack(sh+[sh[-1]*0]*(9-len(sh))));print(n,N/30)
