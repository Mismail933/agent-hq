"""Nuclear part 1 v3 with Max (ElevenLabs v3, most expressive; Bassel 12-30): one take per thought with its own acting direction."""
import json,sys;from pathlib import Path
R=Path(r"C:\Users\USER\Downloads\agent-hq-core\agent-hq-core");sys.path.insert(0,str(R))
import settings;settings.ELEVEN_V3_STABILITY=0.0
import maplong,factshort
F=Path(__file__).parent
S=[("A","playful, confident","Boiled water. Nothing too fancy about it, RIGHT?!"),("A","amused","Well... that's not quite accurate."),("A","impressed","This is the main source of electricity production."),
("B","energetic, building","Combustion, heat, pressurized hot water, and finally, pressurized steam that turns the turbine."),("B","casual","Such a simple cycle."),
("C","curious","But how do we heat the water?"),("C","laughing, sarcastic","Definitely not like THAT!"),
(0,"intrigued","One of many ways is with this little pellet, which is about the size of your fingertip, yet it holds as much energy as a whole TON of coal."),
(1,"calm, impressed","It makes no smoke and no flame."),(1,"mysterious","So here's the strange part. We've known how to use it for more than seventy years, and today it gives us only nine percent of the world's electricity, which is half of what it was thirty years ago."),
(2,"curious, dramatic","So why did the world fall in love with nuclear energy, and then walk away?"),
(3,"serious, quiet","The story begins with a bomb."),(3,"somber, dramatic","In August 1945, two atomic bombs destroyed Hiroshima and Nagasaki, and the whole world learned what was hiding inside the atom."),
(4,"hopeful","Eight years later, President Eisenhower stood in front of the United Nations with a very different idea. The same force that had destroyed cities could light them up instead."),(4,"warm","He called it Atoms for Peace."),
(5,"excited","And people's imagination went WILD."),(5,"amazed","The head of America's atomic energy commission promised that one day, electricity would be too cheap to meter. So cheap that nobody would bother to measure it."),(5,"sarcastic","Well, that was too good to be true..."),
(6,"amused, excited","All sorts of inventions surfaced at that time. Ford designed a car with a small nuclear reactor in the back."),
(7,"disbelief, amused","And the American military even flew a plane with a working reactor, forty-seven times, just to know if the crew would survive sitting next to it."),(7,"relieved, dry","But maybe for the best, these inventions stayed in the testing phase."),
(8,"serious, intrigued","But behind all those dreams, there was a real machine. The nuclear reactor."),(8,"sarcastic, amused","A very FANCY, and EXPENSIVE, way to boil water."),
(9,"clear, engaging","Here's how it works. An atom of uranium is big, heavy, and unstable. Hit it with a tiny particle called a neutron, and it splits in two."),(9,"building excitement","That releases heat, and it also throws out two or three new neutrons, which go on to split more atoms, and then more. That's a chain reaction."),
(10,"tense","In a bomb, it runs away in an instant."),(10,"calm, reassuring","In a reactor, control rods soak up the extra neutrons, so the reaction stays steady, and the heat keeps coming."),
(11,"impressed","That heat goes into water, kept under so much pressure that it reaches 325 degrees without boiling."),(11,"engaging","It heats a second loop of water, which turns into steam. The steam spins a turbine, and the turbine makes electricity."),
(12,"curious","And that big white cloud above the towers?"),(12,"light, amused","That isn't smoke. It's just water vapor that managed to escape the cooling tower."),
(13,"casual","For years, nuclear grew slowly, because oil and coal were cheap."),(13,"tense, dramatic","Then came 1973. War broke out in the Middle East, Arab countries cut off their oil, and the price of a barrel went from about three dollars to almost twelve."),
(14,"worried","Gas stations ran dry."),(14,"determined","And France, which had almost no oil of its own, made a radical choice. Go nuclear, and go fast."),(14,"impressed","Over the next fifteen years, it built fifty-six reactors."),
("D","proud, optimistic","Today, around seventy percent of its electricity comes from these reactors, and they're preparing to build even more. More advanced, much more efficient, and safer than ever."),
(15,"serious, ominous","And that last point is the most important of them all, because three names changed everything."),
(16,"serious","The first was Three Mile Island. In March 1979, a reactor in Pennsylvania lost its cooling, and part of its core melted."),(16,"thoughtful","Very little radiation escaped, and investigators found almost no effect on people's health. But for days, nobody knew that, and the fear was real."),
(17,"grave","The second was Chernobyl, the worst nuclear disaster in history."),(17,"tense, dramatic","In April 1986, a badly designed reactor, and serious mistakes by the people running it, ended in an explosion that spread radioactive dust across Europe."),(17,"sad, quiet","Two workers died that night, twenty-eight more died in the weeks that followed, and hundreds of thousands of people had to leave their homes."),
(18,"serious","The third was Fukushima. In March 2011, a huge earthquake hit Japan, and the reactors shut down, exactly as they should."),(18,"alarmed, dramatic","But then came a wave fifteen meters high. It knocked out the power that kept the reactors cool, and three of them melted down."),(18,"somber","More than a hundred thousand people were evacuated."),
(19,"thoughtful","Three countries, three different causes. But for millions of people, only one thing stayed in their minds."),(19,"grave","Nuclear means danger."),(19,"questioning","But is it true? Should we really fear it?"),
(20,"confident","Now, there are 445 reactors running in 32 countries, with near-zero emissions."),(20,"puzzled","But why does it still sit at nine percent of the world's electricity?"),
(21,"curious, intense","Is it because of fear? How many people has nuclear energy really killed, compared to the coal, the oil, and the gas we burn every single day? Ever asked yourself that question?"),(21,"mysterious, teasing","Or maybe it's a different issue?"),(21,"playful, teasing","Well, you'll never guess. See you in part two!")]
ids=[];[ids.append(a) for a,_,_ in S if a not in ids]
story=[{"text":t,"tag":g} for _,g,t in S];print("takes",len(S),"lines",len(ids),"chars",sum(len(t)+len(g)+3 for _,g,t in S),flush=True)
if __name__=="__main__" and "--dry" not in sys.argv:
    parts,tot=maplong.voice({"story":story,"story_gap":.30,"voice":"eleven:ItKJeqCQp9zXEfMJgRLS","voice_model":"eleven_v3","voice_tempo":1.08},F)
    L=[]
    for a in ids:
        q=[(p,s) for p,s in zip(parts,S) if s[0]==a];tx=" ".join(s[2] for _,s in q)
        L.append({"id":a,"text":tx,"t0":q[0][0]["t0"],"t1":q[-1][0]["t1"],"words":[w for p,_ in q for w in p["words"]],"short":False})
        if len(L[-1]["words"])!=len(tx.split()):print("WORDS",a,len(L[-1]["words"]),len(tx.split()))
    (F/"max_parts.json").write_text(json.dumps(parts,default=float),encoding="utf8");(F/"voice.json").write_text(json.dumps({"lines":L,"seconds":tot},default=float),encoding="utf8")
    (F/"lines.txt").write_text("\n".join(l["text"] for l in L),encoding="utf8")
    w=factshort.align(F,L);(F/"lines.json").write_text(json.dumps({"lines":w or L,"total":tot},default=float),encoding="utf8");print("TOTAL",tot)
