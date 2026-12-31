"""stills t,t,.. | render"""
import json,os,shutil,subprocess,sys;from pathlib import Path
R=Path(r"C:\Users\USER\Downloads\agent-hq-core\agent-hq-core");sys.path.insert(0,str(R));import mapsample
F=R/"content/project-6/long/nuclear-3";A=mapsample.ensure_app();APP=mapsample.APP
for n in ("NuclearP1.jsx","NuclearP3.jsx","nuclear3-index.jsx"):shutil.copy(R/"maps/src"/n,APP/"src"/n)
N=Path.home()/".agent-hq-anim/maps-public-nuc3/nuc";N.mkdir(parents=True,exist_ok=True)
for p in [x for x in (F/"art").iterdir() if x.suffix in (".png",".jpg",".mp4")]:
    if p.name[0]!="_":shutil.copy(p,N/p.name)
shutil.copy(Path.home()/".agent-hq-anim/fonts/logo/bebasneue/BebasNeue-Regular.ttf",N/"bebas.ttf")
v=json.loads((F/"lines.json").read_text(encoding="utf8"));L=v["lines"];tot=round(float(v["total"])+0.8,2)
for l in L:l.setdefault("t1",l["words"][-1][2])
I=(F/'ids.txt').read_text().split();assert len(I)==len(L)
for i,l in zip(I,L):l['id']=i
pf=F/"_props.json";pf.write_text(json.dumps({"seconds":tot,"lines":L,"check":sys.argv[1]!="render"}),encoding="utf8")
cli=str(A.APP/"node_modules/@remotion/cli/remotion-cli.js")
def go(*a):
    p=subprocess.run([str(A.NODE_EXE),cli,*a],cwd=APP,env=A.node_env(),capture_output=True,text=True,encoding="utf-8",errors="replace")
    if p.returncode:print((p.stderr+p.stdout)[:2500].encode('ascii','ignore').decode());raise SystemExit(1)
    [print(x[:3000]) for x in (p.stdout+p.stderr).splitlines() if "SHOTS" in x][:1]
B=Path(r"C:\Users\USER\AppData\Local\Temp\claude\s\367816288576\scratchpad")/"nuc3_bundle";go("bundle","src/nuclear3-index.jsx",f"--out-dir={B}",f"--public-dir={N.parent}")
G=[f"--props={pf}","--timeout=180000"]
if sys.argv[1]=="stills":   # one low-res pass over the wanted frames, then a sheet
    from PIL import Image,ImageDraw
    T=[float(x) for x in sys.argv[2].split(",")] if len(sys.argv)>2 else [];D=F/"_stills";D.mkdir(exist_ok=True)
    from concurrent.futures import ThreadPoolExecutor
    def one(t):go("still",str(B),"NuclearP3",str(D/f"{t:06.2f}.png"),f"--frame={int(t*30)}","--scale=0.4",*G);return t
    with ThreadPoolExecutor(2) as ex:list(ex.map(one,T))
elif sys.argv[1]=="gif":    # every 24th frame through the real thing
    go("render",str(B),"NuclearP3",str(F/"test.gif"),"--codec=gif","--every-nth-frame=%s"%sys.argv[2],"--scale=0.3","--concurrency=3","--overwrite",*G)
elif sys.argv[1]=="part":go("render",str(B),"NuclearP3",str(F/sys.argv[3]),f"--frames={sys.argv[2]}","--concurrency=3","--crf=17","--muted","--overwrite",*G)
else:go("render",str(B),"NuclearP3",str(F/"picture.mp4"),"--concurrency=3","--crf=17","--muted","--overwrite",*G)
print("OK",tot)
