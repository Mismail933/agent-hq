"""Starship with Max (ElevenLabs v3, most expressive): one take per thought, each with its own acting direction (Bassel 12-25: 'feel emotions, not monotonic')."""
import json,re,sys;from pathlib import Path
R=Path(r"C:\Users\USER\Downloads\agent-hq-core\agent-hq-core");sys.path.insert(0,str(R))
import settings;settings.ELEVEN_V3_STABILITY=0.0
import maplong,factshort
F=R/"content/project-6/long/fs-starship";S=json.loads((F/"script.json").read_text(encoding="utf8"))["story"]
T={0:[(1,"excited"),(1,"amazed"),(1,"impressed")],1:[(1,"awe"),(1,"intrigued")],2:[(1,"serious"),(1,"regretful")],3:[(1,"amused"),(1,"playful, sarcastic")],
4:[(1,"thoughtful"),(3,"determined")],5:[(1,"matter-of-fact"),(1,"dramatic")],6:[(1,"proud"),(1,"awe")],7:[(2,"curious")],8:[(1,"excited, powerful")],
9:[(2,"tense"),(1,"suspenseful")],10:[(1,"worried"),(1,"cheerful, relieved"),(1,"cheerful, relieved")],11:[(1,"thrilled, building")],12:[(1,"mischievous")],13:[(1,"amazed"),(1,"calm"),(1,"quietly, mysterious")],
14:[(1,"thoughtful")],15:[(1,"patient, building")],16:[(1,"dramatic"),(1,"tense"),(1,"intense")],17:[(1,"nervous, tense"),(1,"excited, urgent")],18:[(1,"relieved, in awe")],19:[(1,"moved, triumphant")],20:[(1,"confident"),(1,"inspired"),(1,"inspired, triumphant")]}
story=[];own=[]
for i,l in enumerate(S):
    p=[x for x in re.split(r"(?<=[.?!])\s+",l["text"]) if x];k=0
    for n,tag in T[i]:
        story.append({"text":" ".join(p[k:k+n]),"tag":tag});own.append(i);k+=n
    assert k==len(p),(i,k,len(p),p)
print("takes",len(story),"chars",sum(len(x["text"])+len(x["tag"])+3 for x in story),flush=True)
if "--dry" in sys.argv:sys.exit()
parts,tot=maplong.voice({"story":story,"story_gap":.30,"voice":"eleven:ItKJeqCQp9zXEfMJgRLS","voice_model":"eleven_v3","voice_tempo":1.08},F)
L=[]
for i,l in enumerate(S):
    q=[p for p,o in zip(parts,own) if o==i];L.append({"text":l["text"],"t0":q[0]["t0"],"t1":q[-1]["t1"],"words":[w for p in q for w in p["words"]],"short":False})
    if len(L[-1]["words"])!=len(l["text"].split()):print("WORDS",i,len(L[-1]["words"]),len(l["text"].split()))
(F/"voice.json").write_text(json.dumps({"lines":L,"seconds":tot},indent=1),encoding="utf8")
(F/"max_parts.json").write_text(json.dumps(parts,indent=1),encoding="utf8")
w=factshort.align(F,L);(F/"lines.json").write_text(json.dumps({"lines":w or L,"total":tot},default=float),encoding="utf8");print("TOTAL",tot)
