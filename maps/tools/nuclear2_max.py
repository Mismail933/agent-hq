"""Part 2 v3 with Max (ElevenLabs v3, stability 0): one take per thought, its own direction (takes.json from mk.py)."""
import json,sys;from pathlib import Path
R=Path(r"C:\Users\USER\Downloads\agent-hq-core\agent-hq-core");sys.path.insert(0,str(R))
F=Path(__file__).parent;S=[tuple(x) for x in json.loads((F/"takes.json").read_text(encoding="utf8"))]
if __name__=="__main__" and "--dry" not in sys.argv:
    import settings;settings.ELEVEN_V3_STABILITY=0.0
    import maplong
    parts,tot=maplong.voice({"story":[{"text":t,"tag":g} for _,g,t in S],"story_gap":.30,"voice":"eleven:ItKJeqCQp9zXEfMJgRLS","voice_model":"eleven_v3","voice_tempo":1.08},F);print("TAKES DONE",len(parts),tot)
