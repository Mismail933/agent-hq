# tags per sentence group; the text itself comes from lines.txt so the script stays word for word
from pathlib import Path;import re,json
F=Path(__file__).parent;ids=(F/"v2/ids.txt").read_text().split();T=dict(zip(ids,(F/"v2/lines.txt").read_text(encoding="utf8").splitlines()));del T["22"]
T["M"]=T["M"].replace("We'll come back to that one in part three.","Stay tuned for part three, where we explain more about this subject!")
C={"0":[("serious, quiet",1),("intrigued",1)],"1":[("curious",1),("mysterious",2)],
"2":[("serious",1),("grave",2),("quiet, dramatic",1),("dry, sarcastic",1)],
"P":[("engaging, storytelling",2),("serious, building",1),("shocked",1),("quiet, bitter",1)],
"Q":[("thoughtful",2),("dramatic, quiet",1)],"E":[("clear, confident",1)],
"A":[("honest, calm",2),("impressed, building",1)],
"4":[("serious",2),("grave",1),("tense",1),("serious",1),("thoughtful, sad",1)],
"5":[("alarmed",2),("curious",1),("surprised",1),("thoughtful",1)],
"6":[("sad, serious",1),("sad",1),("dramatic, somber",1)],
"7":[("engaging, energetic",2)],"8":[("clear, serious",3),("curious",1),("surprised, impressed",1),("impressed",1)],
"9":[("mysterious",1),("tense, dramatic",1),("grave",1),("knowing",2)],
"10":[("curious",1),("questioning",2),("confident, warm",2),("excited, impressed",1)],
"13":[("engaging",1),("amused",1),("mysterious",1),("amazed",1),("laughing, amazed",1)],
"14":[("curious",1),("honest, light",1),("serious",1)],
"15":[("serious",2),("impressed",1),("engaging",1),("amazed",1)],
"16":[("disappointed, dry",1),("bright, surprised",1),("intrigued",2),("proud, hopeful",1)],
"17":[("ominous, quiet",2),("dramatic",1),("clear, tense",3),("grave",2),("sarcastic, dry",1)],
"18":[("serious",1)],"19":[("thoughtful",2),("honest",1),("curious",1),("confident, firm",1),("impressed",1)],
"20":[("thoughtful",2),("curious, puzzled",1)],
"21":[("engaging",2),("thoughtful",1),("quiet, revealing",1)],
"M":[("serious, intrigued",2),("mysterious, teasing",1),("playful, warm",1)]}
def sent(t):
    t=t.replace("Maybe... it's","Maybe§ it's").replace("Officially... one.","Officially§ one.").replace("wins... who","wins§ who")
    return [x.replace("§","...") for x in re.split(r"(?<=[.!?])\s+",t)]
S=[]
for k in T:
    q=sent(T[k]);n=sum(x for _,x in C[k]);assert n==len(q),(k,n,len(q),q)
    for g,x in C[k]:S.append((k,g," ".join(q[:x]).replace("the WHO","the W.H.O.")));q=q[x:]
(F/"takes.json").write_text(json.dumps(S,indent=0),encoding="utf8");print(len(S),sum(len(t)+len(g)+3 for _,g,t in S))
(F/"ids.txt").write_text(" ".join(T),encoding="utf8")
