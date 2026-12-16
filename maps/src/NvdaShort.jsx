// NvdaShort.jsx: Bassel's Nvidia Short (2026-12-01, his notes 18:11 + 18:25 on the first cut: "mediocre"; animate the chips, the data
// centers and the stock; keep Huang's real clip ONLY where we say he resigned / came back; show his real statement as proof (date,
// signature), highlight each sentence as it is read and zoom in). Written by Ocean (Opus).
// Sources: Huang's message "A Message to Our Company" (nvidianews.nvidia.com, Nov 8 2026, quoted word for word); Nvidia press releases
// Nov 12 and Nov 23; CNBC Nov 23-24 (stock moves, investigations); Nvidia Q3 FY2027 results. The stock chart is an index (Nov 7 = 100)
// through the reported moves only: -14% intraday Nov 12, about -33% by Nov 21, +31% on Nov 23.
// Huang's clip: Narendra Modi's channel via Wikimedia Commons, CC BY 3.0 (credited on screen).
// 1080x1920, 30 fps; captions live at y 1180-1440 (another layer), so scenes keep that band clear. Pure function of the frame.
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, Easing, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

const W = 1080, H = 1920;
const BG = '#05070A', GREEN = '#76B900', LIME = '#B6FF3B', RED = '#FF3B4E', WHITE = '#FFFFFF', GREY = '#8A93A0', INK = '#05070A', GOLD = '#E8B04A', BLUE = '#3BA4FF';
const BIG = "'Archivo Black', sans-serif", SMALL = "'Montserrat', sans-serif", SERIF = "Georgia, 'Times New Roman', serif";
const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
const XF = 6 / 30;
const lerp = (a, b, p) => a + (b - a) * p;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (t, a, d = 0.4, e = Easing.out(Easing.cubic)) => interpolate(t, [a, a + d], [0, 1], {...CL, easing: e});
const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const pop = (t, a, fps, cfg) => (t < a ? 0 : spring({frame: Math.round((t - a) * fps), fps, config: cfg || {damping: 12, stiffness: 170, mass: 0.7}}));
const heavy = {damping: 14, stiffness: 120, mass: 1.1};
const snap = {damping: 18, stiffness: 260, mass: 0.5};
const cleanW = (w) => w.toLowerCase().replace(/[^a-z0-9.%']/g, '');
const makeAt = (lines) => (li, word, nth = 0) => {
  const L = lines[li];
  if (!L) return 0;
  const target = cleanW(word);
  let k = 0;
  for (const w of L.words) { if (cleanW(w[0]).startsWith(target)) { if (k === nth) return w[1]; k++; } }
  return L.t0;
};

// ---------- background: a dark circuit board, slowly drifting, green traces pulsing ----------
function Board({t, glow = 0.5}) {
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <radialGradient id="nvbg" cx="50%" cy="35%" r="75%"><stop offset="0" stopColor="#0E1A0A" /><stop offset="1" stopColor={BG} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#nvbg)" />
      {Array.from({length: 26}, (_, i) => {
        const y = 80 + i * 70, x0 = rnd(i) * 300, len = 300 + rnd(i + 5) * 500;
        const p = ((t * 0.25 + rnd(i + 9)) % 1);
        return (
          <g key={i} opacity={0.5}>
            <path d={`M${x0},${y} h${len * 0.6} l40,40 h${len * 0.4}`} stroke="#183014" strokeWidth={3} fill="none" />
            <circle cx={x0 + (len + 40) * p} cy={y + (p > 0.6 ? 40 * clamp01((p - 0.6) / 0.05) : 0)} r={5} fill={GREEN} opacity={glow} />
          </g>
        );
      })}
    </svg>
  );
}
function Scene({t, a, b, children, drift = 0.03}) {
  const o = a <= 0 ? 1 : ease(t, a, XF, Easing.inOut(Easing.quad));
  const punch = a <= 0 ? 0 : 0.08 * (1 - ease(t, a, 0.45, Easing.out(Easing.cubic)));   // v3: every cut lands with a small zoom punch
  const k = 1 + punch + drift * clamp01((t - a) / Math.max(1, b - a));
  const flash = a <= 0 ? 0 : 0.35 * (1 - ease(t, a, 0.25));
  return (
    <AbsoluteFill style={{opacity: o, transform: `scale(${k})`, transformOrigin: '50% 40%'}}>
      {children}
      {flash > 0.01 ? <AbsoluteFill style={{background: '#FFFFFF', opacity: flash, pointerEvents: 'none'}} /> : null}
    </AbsoluteFill>
  );
}
// v3: glowing particles rising
function Sparks({t, n = 40, color = GREEN}) {
  return (
    <svg width={W} height={H} style={{position: 'absolute', pointerEvents: 'none'}}>
      {Array.from({length: n}, (_, i) => { const sp = 40 + rnd(i) * 120, y = H - ((t * sp + rnd(i + 3) * H) % (H + 100)), x = rnd(i + 7) * W + 30 * Math.sin(t + i);
        return <circle key={i} cx={x} cy={y} r={2 + rnd(i + 11) * 4} fill={color} opacity={0.25 + 0.5 * rnd(i + 13)} style={{filter: `drop-shadow(0 0 6px ${color})`}} />; })}
    </svg>
  );
}
// v3: real footage / photo in a big window with a tag and a credit line
function Real({t, a, src, photo = false, from = 0, y = 380, h = 860, tag, credit, zoom = [1.05, 1.18], shake = 0, origin = '50% 50%'}) {
  const k = ease(t, a, 0.3);
  const z = lerp(zoom[0], zoom[1], clamp01((t - a) / 8));
  const sx = shake ? shake * Math.sin(t * 47) * Math.max(0, 1 - (t - a) / 1.5) : 0, sy = shake ? shake * Math.cos(t * 53) * Math.max(0, 1 - (t - a) / 1.5) : 0;
  const st = {width: W, height: h, objectFit: 'cover', transformOrigin: origin, transform: `translate(${sx}px, ${sy}px) scale(${z})`};
  return (
    <div style={{position: 'absolute', left: 0, top: y, width: W, height: h, overflow: 'hidden', opacity: k, boxShadow: `0 0 0 5px ${GREEN}66, 0 30px 80px #000`}}>
      {photo ? <Img src={staticFile(src)} style={st} /> : <Sequence from={Math.round(a * 30)} layout="none"><OffthreadVideo src={staticFile(src)} muted startFrom={Math.round(from * 30)} style={st} /></Sequence>}
      {tag ? <div style={{position: 'absolute', left: 24, top: 22, background: GREEN, color: INK, fontFamily: BIG, fontSize: 30, padding: '6px 16px', borderRadius: 10}}>{tag}</div> : null}
      {credit ? <div style={{position: 'absolute', right: 14, bottom: 10, fontFamily: SMALL, fontSize: 18, color: '#ffffffbb', textShadow: '0 1px 3px #000'}}>{credit}</div> : null}
    </div>
  );
}
function Big({t, a, fps, y, children, size = 120, color = WHITE, glow = GREEN, until, x = 540}) {
  const k = pop(t, a, fps, heavy) * (until !== undefined ? 1 - ease(t, until, 0.3) : 1);
  if (k <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: x - 520, width: 1040, top: y, textAlign: 'center', fontFamily: BIG, fontSize: size, lineHeight: 1.02, color,
      transform: `scale(${0.6 + 0.4 * k})`, opacity: Math.min(1, k * 1.4), WebkitTextStroke: `${Math.max(4, size / 22)}px ${INK}`, paintOrder: 'stroke fill',
      textShadow: `0 0 26px ${glow}, 0 0 60px ${glow}88`}}>{children}</div>
  );
}
function Pill({t, a, fps, x = 540, y, children, bg = GREEN, fg = INK, size = 34, until}) {
  const k = pop(t, a, fps, snap) * (until !== undefined ? 1 - ease(t, until, 0.25) : 1);
  if (k <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${0.5 + 0.5 * k})`, opacity: Math.min(1, k * 1.5), background: bg, color: fg,
      fontFamily: BIG, fontSize: size, padding: '10px 26px', borderRadius: 14, whiteSpace: 'nowrap', boxShadow: `0 0 24px ${bg}99`}}>{children}</div>
  );
}
function Count({t, a, d = 1.3, from = 0, to, y, size = 150, color = LIME, pre = '', post = '', dec = 0, fps, glow = GREEN, until}) {
  const p = ease(t, a, d, Easing.out(Easing.cubic));
  const k = pop(t, a, fps, heavy) * (until !== undefined ? 1 - ease(t, until, 0.3) : 1);
  if (k <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: BIG, fontSize: size, color, transform: `scale(${0.7 + 0.3 * k})`,
      WebkitTextStroke: `${size / 20}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 0 30px ${glow}, 0 0 70px ${glow}77`}}>{pre}{lerp(from, to, p).toFixed(dec)}{post}</div>
  );
}
// a rubber stamp that slams on its word
function Stamp({t, a, fps, text, color = RED, y = 300, rot = -8, size = 130}) {
  if (t < a) return null;
  const k = spring({frame: Math.round((t - a) * fps), fps, config: {damping: 11, stiffness: 300, mass: 0.6}});
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', pointerEvents: 'none'}}>
      <div style={{transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * k})`, opacity: Math.min(1, k * 2), border: `12px solid ${color}`, borderRadius: 18, padding: '6px 34px',
        fontFamily: BIG, fontSize: size, color, letterSpacing: 6, background: '#05070Acc', boxShadow: `0 0 40px ${color}66`}}>{text}</div>
    </div>
  );
}
// Huang's real clip, in a framed window (the clip carries its own name tag)
function Clip({t, a, src, from = 0, y = 520, h = 608, credit = 'Video: Narendra Modi / Wikimedia Commons, CC BY 3.0', crop = 1, origin = '50% 18%', push = true}) {
  const k = ease(t, a, 0.35);
  return (
    <div style={{position: 'absolute', left: 0, top: y, width: W, height: h, overflow: 'hidden', opacity: k, boxShadow: `0 0 0 6px ${GREEN}55, 0 30px 80px #000`}}>
      <Sequence from={Math.round(a * 30)} layout="none"><OffthreadVideo src={staticFile(src)} muted startFrom={Math.round(from * 30)} style={{width: W, height: h, objectFit: 'cover', transformOrigin: origin, transform: `scale(${crop * (push ? 1.05 + 0.05 * clamp01((t - a) / 6) : 1)})`}} /></Sequence>
      <div style={{position: 'absolute', right: 14, bottom: 10, fontFamily: SMALL, fontSize: 18, color: '#ffffffaa'}}>{credit}</div>
    </div>
  );
}

// ---------- the statement, typeset from the real page (word for word) ----------
const PARAS = [
  ['p0', 'I owe my family and all of you an apology.'],
  ['p1', 'I was unfaithful to my wife.', 'My actions hurt her and our children.', 'There is no excuse for what I did.', 'I am deeply sorry.'],
  ['p2', 'Throughout my life, my family has given me love and support. They deserve my honesty and loyalty. Instead, I let them down and damaged the life we built together.'],
  ['p3', 'Regarding the national security concerns raised in news reports, NVIDIA’s Board of Directors has initiated an independent investigation.', 'I support the investigation and will cooperate fully.'],
  ['p4', 'My family bears no responsibility for my choices. I do. Please give them privacy.'],
];
// layout of the page in page units (the page is 900 wide); y of each paragraph's top
const PAGE_W = 900;
function Statement({t, focus, marks}) {
  // focus: {x, y, s} camera on the page; marks: {sentenceText: startTime}
  const {x, y, s} = focus;
  const mark = (txt) => {
    const at = marks[txt];
    if (at === undefined || t < at) return null;
    return clamp01((t - at) / 0.6);
  };
  return (
    <div style={{position: 'absolute', left: 0, top: 250, width: W, height: 910, overflow: 'hidden'}}>
     <div style={{position: 'absolute', left: 540, top: 455, width: 0, height: 0}}>
      <div style={{position: 'absolute', left: 0, top: 0, transform: `scale(${s}) translate(${-x}px, ${-y}px)`, transformOrigin: '0 0'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: PAGE_W, background: '#FFFFFF', borderRadius: 10, boxShadow: '0 30px 90px #000', padding: '40px 56px', boxSizing: 'border-box', color: '#1A1A1A'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 14, borderBottom: '4px solid #76B900', paddingBottom: 14}}>
            <div style={{fontFamily: BIG, fontSize: 30, color: '#76B900'}}>NVIDIA</div>
            <div style={{fontFamily: SMALL, fontSize: 22, fontWeight: 700, color: '#444'}}>Newsroom</div>
          </div>
          <div style={{fontFamily: SMALL, fontWeight: 800, fontSize: 44, marginTop: 26}}>A Message to Our Company</div>
          <div style={{fontFamily: SMALL, fontSize: 24, color: '#555', marginTop: 8, position: 'relative', display: 'inline-block'}}>
            <Hl k={mark('date')} />NVIDIA founder and CEO Jensen Huang &middot; November 8, 2026
          </div>
          {PARAS.map(([id, ...sents]) => (
            <p key={id} style={{fontFamily: SERIF, fontSize: 30, lineHeight: 1.45, margin: '26px 0 0 0'}}>
              {sents.map((sx, i) => {
                const k = mark(sx);
                return <span key={i} style={{position: 'relative', background: k ? `linear-gradient(90deg, #FFE45C ${k * 100}%, transparent ${k * 100}%)` : 'none', borderRadius: 4}}>{sx}{' '}</span>;
              })}
            </p>
          ))}
          <div style={{fontFamily: "'Brush Script MT', 'Segoe Script', cursive", fontSize: 64, marginTop: 24, position: 'relative', display: 'inline-block'}}><Hl k={mark('sig')} />Jensen</div>
        </div>
      </div>
     </div>
    </div>
  );
}
const Hl = ({k}) => (k ? <div style={{position: 'absolute', left: -8, top: -4, height: '110%', width: `calc(${k * 100}% + 16px)`, background: '#FFE45C', borderRadius: 6, zIndex: -1}} /> : null);
// camera targets on the page (page units)
const CAM = {all: {x: 450, y: 560, s: 0.78}, head: {x: 450, y: 160, s: 1.15}, sig: {x: 450, y: 1000, s: 1.15}, p1: {x: 450, y: 360, s: 1.15}, p3: {x: 450, y: 760, s: 1.15}};
const camAt = (t, keys) => {   // keys: [[time, camName]] -> eased move between them
  let cur = CAM[keys[0][1]];
  for (let i = 1; i < keys.length; i++) {
    const [ti, n] = keys[i];
    const p = ease(t, ti, 0.9, Easing.inOut(Easing.cubic));
    if (p <= 0) break;
    const nx = CAM[n];
    cur = {x: lerp(cur.x, nx.x, p), y: lerp(cur.y, nx.y, p), s: lerp(cur.s, nx.s, p)};
  }
  return cur;
};

// ---------- the stock chart (index, Nov 7 = 100) ----------
const PTS = [['NOV 7', 100], ['NOV 10', 96], ['NOV 11', 92], ['NOV 12', 79], ['NOV 13', 80], ['NOV 14', 76], ['NOV 17', 74], ['NOV 18', 72], ['NOV 19', 70], ['NOV 20', 68], ['NOV 21', 67], ['NOV 23', 88]];
function Chart({t, a, upTo, jump, fps}) {
  // upTo: index of the last point drawn by time t (drawn over [a, a+dur]); jump: time the last point (Nov 23) shoots up
  const X0 = 110, X1 = 980, Y0 = 520, Y1 = 1080, lo = 60, hi = 105;
  const px = (i) => X0 + (X1 - X0) * i / (PTS.length - 1), py = (v) => Y1 - (Y1 - Y0) * (v - lo) / (hi - lo);
  const n = PTS.length - 1;
  const draw = ease(t, a, 2.2, Easing.inOut(Easing.quad)) * upTo;
  const j = jump !== undefined ? ease(t, jump, 0.8, Easing.out(Easing.back(1.4))) : 0;
  const pts = [];
  for (let i = 0; i <= Math.min(n - 1, Math.floor(draw)); i++) pts.push([px(i), py(PTS[i][1])]);
  const f = draw - Math.floor(draw), i0 = Math.floor(draw);
  if (i0 < n - 1 && f > 0) pts.push([lerp(px(i0), px(i0 + 1), f), lerp(py(PTS[i0][1]), py(PTS[i0 + 1][1]), f)]);
  if (j > 0) pts.push([lerp(px(n - 1), px(n), clamp01(j)), lerp(py(PTS[n - 1][1]), py(PTS[n][1]), j)]);
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  const last = pts[pts.length - 1] || [X0, py(100)];
  const col = j > 0 ? GREEN : RED;
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      {[100, 90, 80, 70].map((v) => <g key={v}><line x1={X0} x2={X1} y1={py(v)} y2={py(v)} stroke="#ffffff22" strokeDasharray="6 8" /><text x={X0 - 14} y={py(v) + 8} textAnchor="end" fill={GREY} fontFamily={SMALL} fontSize={24}>{v}</text></g>)}
      {[0, 3, 11].map((i) => <text key={i} x={px(i)} y={Y1 + 46} textAnchor="middle" fill={GREY} fontFamily={SMALL} fontWeight={700} fontSize={24}>{PTS[i][0]}</text>)}
      <path d={`${d} L${last[0]},${Y1} L${X0},${Y1} Z`} fill={col} opacity={0.12} />
      <path d={d} stroke={col} strokeWidth={9} fill="none" strokeLinejoin="round" strokeLinecap="round" style={{filter: `drop-shadow(0 0 12px ${col})`}} />
      <circle cx={last[0]} cy={last[1]} r={14 + 3 * Math.sin(t * 8)} fill={col} />
      <text x={X0} y={Y0 - 40} fill={WHITE} fontFamily={BIG} fontSize={40}>NVIDIA STOCK</text>
      <text x={X0} y={Y0 - 8} fill={GREY} fontFamily={SMALL} fontSize={22}>index, Nov 7 = 100 · reported moves (CNBC)</text>
    </svg>
  );
}

// ---------- chips, servers, data center ----------
function Chip({cx, cy, s = 1, t, lit = 0, rot = 0}) {
  const N = 12;
  return (
    <g transform={`translate(${cx},${cy}) rotate(${rot}) scale(${s})`}>
      <rect x={-210} y={-210} width={420} height={420} rx={26} fill="#1B1F24" stroke="#3A414A" strokeWidth={6} />
      {Array.from({length: 4 * 14}, (_, i) => { const side = Math.floor(i / 14), k = i % 14, o = -182 + k * 28; const [x, y, w, h] = side === 0 ? [o, -232, 12, 24] : side === 1 ? [o, 208, 12, 24] : side === 2 ? [-232, o, 24, 12] : [208, o, 24, 12]; return <rect key={i} x={x} y={y} width={w} height={h} fill={GOLD} />; })}
      <rect x={-150} y={-150} width={300} height={300} rx={10} fill="#0C140A" stroke={GREEN} strokeWidth={4} />
      {Array.from({length: N * N}, (_, i) => { const r = Math.floor(i / N), c = i % N; const on = lit > 0 && rnd(i + Math.floor(t * 8) * 3) < lit; return <rect key={i} x={-138 + c * 23} y={-138 + r * 23} width={18} height={18} rx={3} fill={on ? LIME : '#1E3A12'} opacity={on ? 1 : 0.8} />; })}
      <text x={0} y={190} textAnchor="middle" fill={GREEN} fontFamily={BIG} fontSize={28}>GPU</text>
    </g>
  );
}
function Server({x, y, w = 300, h = 70, t, lit = 1}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={8} fill="#161A1F" stroke="#3A414A" strokeWidth={3} />
      {Array.from({length: 8}, (_, i) => <rect key={i} x={x + 14 + i * ((w - 28) / 8)} y={y + 14} width={(w - 28) / 8 - 8} height={h - 28} rx={4} fill={rnd(i + Math.floor(t * 6) + x) < lit * 0.8 ? GREEN : '#1E3A12'} />)}
    </g>
  );
}

// ---------- scenes, one per line ----------
function N0({t, at, fps, a, b}) {
  return (
    <Scene t={t} a={a} b={b}><Board t={t} />
      <Clip t={t} a={a} src="fs/huang-a.mp4" from={0} />
      <Stamp t={t} a={at(0, 'quit')} fps={fps} text="QUIT" y={210} />
      <Pill t={t} a={at(0, 'eleven')} fps={fps} y={1190} bg={WHITE} size={40}>11 DAYS LATER</Pill>
      <Stamp t={t} a={at(0, 'back')} fps={fps} text="BACK" color={GREEN} y={210} rot={6} />
    </Scene>
  );
}
function N1({t, at, fps, a, b}) {
  return (
    <Scene t={t} a={a} b={b}><Board t={t} />
      <Clip t={t} a={a} src="fs/huang-b.mp4" from={0} />
      <Pill t={t} a={at(1, 'November')} fps={fps} y={300} bg={WHITE} size={44}>NOV 12, 2026</Pill>
      <Stamp t={t} a={at(1, 'resigned')} fps={fps} text="RESIGNED" y={380} size={110} />
    </Scene>
  );
}
function N2({t, at, fps, a, b}) {
  const cam = camAt(t, [[a, 'all'], [at(2, 'November') - 0.2, 'head'], [at(2, 'message') - 0.1, 'sig']]);
  return (
    <Scene t={t} a={a} b={b} drift={0}><Board t={t} glow={0.3} />
      <Statement t={t} focus={cam} marks={{date: at(2, 'November'), sig: at(2, 'message')}} />
      <Pill t={t} a={a + 0.3} fps={fps} y={240} bg={GREEN} size={34}>HIS REAL STATEMENT · NVIDIA NEWSROOM</Pill>
    </Scene>
  );
}
function N3({t, at, fps, a, b}) {
  const cam = camAt(t, [[a, 'sig'], [a, 'p1']]);
  return (
    <Scene t={t} a={a} b={b} drift={0}><Board t={t} glow={0.3} />
      <Statement t={t} focus={cam} marks={{'I was unfaithful to my wife.': at(3, 'unfaithful') - 0.3, 'There is no excuse for what I did.': at(3, 'excuse') - 0.3, 'I am deeply sorry.': at(3, 'deeply') - 0.3, date: a - 99, sig: a - 99}} />
    </Scene>
  );
}
function N4({t, at, fps, a, b}) {
  const cam = camAt(t, [[a, 'p1'], [a, 'p3']]);
  return (
    <Scene t={t} a={a} b={b} drift={0}><Board t={t} glow={0.3} />
      <Statement t={t} focus={cam} marks={{'Regarding the national security concerns raised in news reports, NVIDIA’s Board of Directors has initiated an independent investigation.': at(4, 'national') - 0.2,
        'I was unfaithful to my wife.': a - 99, 'There is no excuse for what I did.': a - 99, 'I am deeply sorry.': a - 99, date: a - 99, sig: a - 99}} />
    </Scene>
  );
}
function N5({t, at, fps, a, b}) {
  return (
    <Scene t={t} a={a} b={b}><Board t={t} glow={0.25} />
      <Chart t={t} a={a} upTo={10} fps={fps} />
      <Big t={t} a={at(5, '14%')} fps={fps} y={220} size={150} color={RED} glow={RED}>-14%</Big>
      <Pill t={t} a={at(5, '14%') + 0.2} fps={fps} y={400} bg={RED} fg={WHITE} size={32}>IN ONE DAY · NOV 12</Pill>
      <Pill t={t} a={at(5, 'Colette')} fps={fps} y={1150} bg={WHITE} size={36}>COLETTE KRESS · INTERIM CEO</Pill>
    </Scene>
  );
}
function N6({t, at, fps, a, b, clip = 'fs/huang-c.mp4', cfrom = 0, credit, crop = 1, cdur = 4.5}) {
  return (
    <Scene t={t} a={a} b={b}><Board t={t} />
      {clip === 'fs/huang-computex.mp4' && t > a + cdur ? <Real t={t} a={a + cdur} src="fs/summit.jpg" photo y={520} h={608} credit="Summit supercomputer: Oak Ridge National Laboratory, CC BY 2.0" zoom={[1.0, 1.15]} /> : <Clip t={t} a={a} src={clip} from={cfrom} credit={credit} crop={crop} />}
      {/* Bassel 12-15: the quote overlapped the captions; it now takes the top band (date + stamp make room), the vote pill goes */}
      <div style={{opacity: 1 - ease(t, at(6, 'government') - 0.3, 0.3)}}>
        <Pill t={t} a={at(6, 'November')} fps={fps} y={260} bg={WHITE} size={44}>NOV 23, 2026</Pill>
        <Stamp t={t} a={at(6, 'back')} fps={fps} text="BACK" color={GREEN} y={330} rot={6} />
      </div>
      <Pill t={t} a={at(6, 'unanimously')} fps={fps} y={1190} bg={GREEN} size={36} until={at(6, 'government') - 0.3}>BOARD VOTE: UNANIMOUS</Pill>
      {t > at(6, 'government') ? (
        <div style={{position: 'absolute', left: 90, right: 90, top: 250, background: '#0B1206ee', border: `3px solid ${GREEN}`, borderRadius: 18, padding: '18px 24px', opacity: ease(t, at(6, 'government'), 0.4),
          fontFamily: SERIF, fontSize: 46, color: WHITE, textAlign: 'center'}}>&ldquo;his return poses no national security risk&rdquo;<div style={{fontFamily: SMALL, fontSize: 22, color: GREY, marginTop: 6}}>NVIDIA board, Nov 23</div></div>
      ) : null}
    </Scene>
  );
}
function N7({t, at, fps, a, b}) {
  const jump = at(7, 'jumped');
  return (
    <Scene t={t} a={a} b={b}><Board t={t} glow={0.25} />
      <Chart t={t} a={a - 3} upTo={10} jump={jump} fps={fps} />
      <Big t={t} a={jump} fps={fps} y={210} size={150} color={LIME} glow={GREEN}>+31%</Big>
      <Big t={t} a={at(7, 'nearly')} fps={fps} y={370} size={76} color={LIME}>$1 TRILLION ADDED</Big>
    </Scene>
  );
}
function N8({t, at, fps, a, b}) {
  const cards = [['NVIDIA’S OWN PROBE', 'independent investigation', at(8, 'own')], ['CALIFORNIA', 'state Justice Department', at(8, 'California')], ['CONGRESS', 'Senate hearing, Dec 3', at(8, 'Congress')]];
  return (
    <Scene t={t} a={a} b={b}><Board t={t} />
      <Big t={t} a={a} fps={fps} y={230} size={100} color={WHITE} glow={RED}>STILL UNDER<br />INVESTIGATION</Big>
      {cards.map(([h, s, ta], i) => {
        const k = pop(t, ta, fps, snap);
        return k > 0.001 ? (
          <div key={h} style={{position: 'absolute', left: 120, right: 120, top: 560 + i * 190, height: 160, background: '#11161C', border: `4px solid ${RED}`, borderRadius: 20, opacity: Math.min(1, k * 1.5),
            transform: `translateX(${(1 - k) * 300}px)`, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: 40}}>
            <div style={{fontFamily: BIG, fontSize: 50, color: WHITE}}>{h}</div>
            <div style={{fontFamily: SMALL, fontSize: 28, color: GREY, fontWeight: 700}}>{s}</div>
          </div>
        ) : null;
      })}
    </Scene>
  );
}
function N9({t, at, fps, a, b}) {
  const k = pop(t, a, fps, heavy);
  return (
    <Scene t={t} a={a} b={b}><Board t={t} glow={0.7} />
      <Big t={t} a={at(9, 'why')} fps={fps} y={210} size={88} color={WHITE} until={at(9, 'chips') - 0.2}>WHY DOES IT MATTER?</Big>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g opacity={k}><Chip cx={540} cy={720} s={0.6 + 0.6 * k} rot={-8 + 8 * k + 2 * Math.sin(t)} t={t} lit={t > at(9, 'power') ? 0.75 : 0.15} /></g>
      </svg>
      <Big t={t} a={at(9, 'chips')} fps={fps} y={190} size={110} color={LIME}>AI CHIPS</Big>
    </Scene>
  );
}
function N10({t, at, fps, a, b}) {
  const cpuOn = at(10, 'few'), gpuOn = at(10, 'thousands'), once = at(10, 'once');
  return (
    <Scene t={t} a={a} b={b}><Board t={t} glow={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g opacity={ease(t, a, 0.4)}>
          <text x={270} y={330} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={44}>CPU</text>
          <rect x={110} y={360} width={320} height={320} rx={20} fill="#1B1F24" stroke="#3A414A" strokeWidth={5} />
          {Array.from({length: 8}, (_, i) => { const r = Math.floor(i / 2), c = i % 2; const on = t > cpuOn && Math.floor((t - cpuOn) * 6) % 8 === i; return <rect key={i} x={135 + c * 140} y={380 + r * 72} width={130} height={62} rx={8} fill={on ? BLUE : '#1A2633'} />; })}
          <text x={270} y={730} textAnchor="middle" fill={GREY} fontFamily={SMALL} fontWeight={700} fontSize={26}>a few big cores, one job at a time</text>
        </g>
        <g opacity={ease(t, gpuOn - 0.2, 0.4)}>
          <text x={810} y={330} textAnchor="middle" fill={LIME} fontFamily={BIG} fontSize={44}>GPU</text>
          <rect x={650} y={360} width={320} height={320} rx={20} fill="#1B1F24" stroke={GREEN} strokeWidth={5} />
          {Array.from({length: 24 * 24}, (_, i) => { const r = Math.floor(i / 24), c = i % 24; const on = t > once - 0.2 || (t > gpuOn && rnd(i + Math.floor(t * 10)) < 0.35); return <rect key={i} x={662 + c * 12.4} y={372 + r * 12.4} width={9.5} height={9.5} fill={on ? LIME : '#1E3A12'} />; })}
          <text x={810} y={730} textAnchor="middle" fill={GREY} fontFamily={SMALL} fontWeight={700} fontSize={26}>thousands of cores, all at once</text>
        </g>
      </svg>
      <Big t={t} a={once} fps={fps} y={820} size={86} color={LIME}>ALL AT ONCE</Big>
      <Pill t={t} a={at(10, 'training')} fps={fps} y={1040} bg={WHITE} size={36}>= HOW AI IS TRAINED</Pill>
    </Scene>
  );
}
function N11({t, at, fps, a, b}) {
  const s1 = at(11, 'servers'), s2 = at(11, 'fill'), s3 = at(11, 'run');
  const k0 = ease(t, a, 0.4), k1 = ease(t, s1, 0.5), k2 = ease(t, s2, 0.8), k3 = ease(t, s3, 0.5);
  const camS = lerp(1.6, 1, ease(t, s1, 1.6, Easing.inOut(Easing.cubic))) * lerp(1, 0.75, ease(t, s2, 1.2, Easing.inOut(Easing.cubic)));
  return (
    <Scene t={t} a={a} b={b} drift={0}><Board t={t} glow={0.4} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(540,700) scale(${camS}) translate(-540,-700)`}>
          <g opacity={k0 * (1 - k1 * 0.6)}><Chip cx={540} cy={700} s={0.32} t={t} lit={0.6} /></g>
          {k1 > 0 ? <g opacity={k1 * (1 - k2)}>{Array.from({length: 6}, (_, i) => <Server key={i} x={390} y={560 + i * 48} w={300} h={40} t={t + i} />)}</g> : null}
          {k2 > 0 ? <g opacity={k2}>{Array.from({length: 4}, (_, c) => Array.from({length: 2}, (_, r) => <g key={c + '-' + r}>{Array.from({length: 6}, (_, i) => <Server key={i} x={150 + c * 200} y={(r ? 880 : 400) + i * 40} w={180} h={34} t={t + c + r + i} />)}</g>))}</g> : null}
        </g>
      </svg>
      <Pill t={t} a={a + 0.2} fps={fps} y={300} bg={WHITE} size={36} until={s1}>1 CHIP</Pill>
      <Pill t={t} a={s1} fps={fps} y={300} bg={WHITE} size={36} until={s2}>A SERVER</Pill>
      <Pill t={t} a={s2} fps={fps} y={300} bg={GREEN} size={40} until={s3}>AN AI DATA CENTER</Pill>
      {k3 > 0 ? (
        <div style={{position: 'absolute', left: 170, right: 170, top: 1180, background: '#11161C', border: `3px solid ${GREEN}`, borderRadius: 26, padding: '18px 26px', opacity: k3, transform: `translateY(${(1 - k3) * 40}px)`,
          fontFamily: SMALL, fontWeight: 800, fontSize: 32, color: WHITE}}>AI chatbots · image tools · search · translation</div>
      ) : null}
    </Scene>
  );
}
function N12({t, at, fps, a, b}) {
  const e80 = at(12, '80%'), rev = at(12, '115.8'), d93 = at(12, '93%');
  const p = ease(t, e80, 1.2, Easing.out(Easing.cubic)) * 0.8;
  const R = 200, C = 2 * Math.PI * R;
  return (
    <Scene t={t} a={a} b={b}><Board t={t} glow={0.4} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g opacity={ease(t, e80 - 0.3, 0.4) * (1 - ease(t, rev - 0.2, 0.3))} transform="rotate(-90 540 650)">
          <circle cx={540} cy={650} r={R} fill="none" stroke="#1E2A16" strokeWidth={70} />
          <circle cx={540} cy={650} r={R} fill="none" stroke={GREEN} strokeWidth={70} strokeDasharray={`${C * p} ${C}`} style={{filter: `drop-shadow(0 0 14px ${GREEN})`}} />
        </g>
      </svg>
      <Count t={t} a={e80} fps={fps} y={580} size={120} from={0} to={80} pre="" post="%" until={rev - 0.3} />
      <Pill t={t} a={e80 + 0.3} fps={fps} y={920} bg={WHITE} size={30} until={rev - 0.2}>OF THE WORLD'S AI CHIPS (ANALYST ESTIMATES)</Pill>
      <Count t={t} a={rev} fps={fps} y={300} size={130} from={0} to={115.8} dec={1} pre="$" post="B" />
      <Pill t={t} a={rev + 0.2} fps={fps} y={490} bg={WHITE} size={32}>REVENUE IN ONE QUARTER</Pill>
      {t > d93 ? (
        <div style={{position: 'absolute', left: 140, right: 140, top: 700, height: 80, background: '#1E2A16', borderRadius: 40, overflow: 'hidden'}}>
          <div style={{width: `${93 * ease(t, d93, 1.0)}%`, height: '100%', background: GREEN, boxShadow: `0 0 30px ${GREEN}`}} />
        </div>
      ) : null}
      <Big t={t} a={d93} fps={fps} y={820} size={90} color={LIME}>93% DATA CENTERS</Big>
    </Scene>
  );
}
function N13({t, at, fps, a, b}) {
  return (
    <Scene t={t} a={a} b={b}><Board t={t} glow={0.8} />
      <svg width={W} height={H} style={{position: 'absolute'}}><Chip cx={540} cy={720} s={0.95} t={t} lit={0.6} rot={2 * Math.sin(t * 0.7)} /></svg>
      <Big t={t} a={at(13, 'Should')} fps={fps} y={210} size={92} color={WHITE}>SHOULD HE HAVE<br />COME BACK?</Big>
      <Pill t={t} a={at(13, 'Tell')} fps={fps} y={1150} bg={GREEN} size={40}>TELL US IN THE COMMENTS</Pill>
    </Scene>
  );
}

export const NvdaPiece = ({lines = [], words = [], seconds = 115}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const at = makeAt(lines);
  const T = (i) => (lines[i] ? lines[i].t0 : seconds);
  const S = [N0, N1, N2, N3, N4, N5, N6, N7, N8, N9, N10, N11, N12, N13];
  const scenes = S.map((C, i) => [i ? T(i) : 0, i < S.length - 1 ? T(i + 1) : seconds + 1, C]);
  return (
    <AbsoluteFill style={{background: BG}}>
      {scenes.map(([a, b, C], i) => (t >= a - 0.01 && t < b + XF ? <C key={i} t={t} at={at} fps={fps} a={a} b={b} /> : null))}
      <AbsoluteFill style={{background: BG, opacity: interpolate(t, [seconds - 0.5, seconds], [0, 1], CL), pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};

// ================= v3 (Bassel 12-01 19:24 + 22:44): new hook + his impact, real data center / GPU footage, the Computex clip for his
// return, no comments ending, punchier animation. Lines: 0 hook, 1 impact, 2 resigned, 3-5 statement, 6 stock down, 7 back, 8 stock up,
// 9 investigations, 10 chips, 11 cpu/gpu, 12 data centers, 13 numbers, 14 end.
const DC_CREDIT = 'Data center: Lawrence Systems / Wikimedia Commons, CC BY 3.0';
function V0({t, at, fps, a, b}) {
  const shook = at(0, 'shook');
  return (
    <Scene t={t} a={a} b={b}><Board t={t} />
      <Real t={t} a={a} src="fs/dc-a.mp4" from={0} y={300} h={900} shake={t > shook ? 26 : 0} credit={DC_CREDIT} zoom={[1.32, 1.42]} origin="72% 12%" />
      {t > shook ? <AbsoluteFill style={{background: RED, opacity: 0.25 * Math.max(0, 1 - (t - shook) / 1.2), mixBlendMode: 'screen'}} /> : null}
      <Sparks t={t} color={RED} n={30} />
    </Scene>
  );
}
function V1({t, at, fps, a, b}) {
  const k = pop(t, a, fps, heavy), co = at(1, 'co-founded'), most = at(1, 'most');
  const ry = 25 * Math.sin(t * 0.9), rx = 12 * Math.cos(t * 0.7);
  return (
    <Scene t={t} a={a} b={b}><Board t={t} glow={0.8} /><Sparks t={t} />
      <div style={{position: 'absolute', left: 0, top: 380, width: W, height: 720, perspective: 1200}}>
        <div style={{width: W, height: 720, transform: `rotateY(${ry}deg) rotateX(${rx}deg) scale(${0.6 + 0.4 * k})`, transformStyle: 'preserve-3d'}}>
          <svg width={W} height={720}><Chip cx={540} cy={360} s={1.25} t={t} lit={t > most ? 0.85 : 0.3} /></svg>
        </div>
      </div>
      <Big t={t} a={a + 0.1} fps={fps} y={190} size={110} color={LIME}>JENSEN HUANG</Big>
      <Count t={t} a={co} fps={fps} y={1110} size={84} from={1950} to={1993} pre="CO-FOUNDED " until={most - 0.2} />
      <Big t={t} a={most} fps={fps} y={1110} size={70} color={WHITE}>MOST OF THE WORLD'S AI CHIPS</Big>
    </Scene>
  );
}
const shiftAt = (at, d) => (li, w, n) => at(li + d, w, n);   // the v2 scenes read old line numbers: v3 line = old + 1
function V10({t, at, fps, a, b}) {
  const chips = at(9, 'chips');
  return (
    <Scene t={t} a={a} b={b}><Board t={t} glow={0.7} /><Sparks t={t} />
      <Big t={t} a={at(9, 'why')} fps={fps} y={200} size={88} color={WHITE} until={chips - 0.2}>WHY DOES IT MATTER?</Big>
      {t >= chips - 0.1 && t < chips + 3.2 ? <Real t={t} a={chips - 0.1} src="fs/h100.png" photo y={420} h={700} tag="REAL NVIDIA H100 GPU" credit="Photo: Geekerwan / Wikimedia Commons, CC BY 3.0" zoom={[1.0, 1.12]} /> : null}
      {t >= chips + 3.0 ? (
        <svg width={W} height={H} style={{position: 'absolute'}}><g opacity={ease(t, chips + 3.0, 0.4)}><Chip cx={540} cy={760} s={1.05} rot={3 * Math.sin(t)} t={t} lit={0.8} /></g></svg>
      ) : null}
      <Big t={t} a={chips} fps={fps} y={200} size={110} color={LIME}>AI CHIPS</Big>
    </Scene>
  );
}
function V12({t, at, fps, a, b}) {
  const s1 = at(11, 'servers'), s2 = at(11, 'fill'), s3 = at(11, 'run');
  return (
    <Scene t={t} a={a} b={b}><Board t={t} />
      <Real t={t} a={a} src="fs/rtx5090.mp4" from={0} y={360} h={780} tag="THE CHIPS" credit="Video: ZMASLO / Wikimedia Commons, CC BY 3.0" />
      {t >= s1 ? <Real t={t} a={s1} src="fs/supermuc.mp4" from={96} y={360} h={780} tag="INTO SERVERS" credit="Video: IBM Research / Wikimedia Commons, CC BY 3.0" /> : null}
      {t >= s2 ? <Real t={t} a={s2} src="fs/supermuc.mp4" from={69} y={360} h={780} tag="A REAL DATA CENTER" credit="Video: IBM Research / Wikimedia Commons, CC BY 3.0" /> : null}
      {t >= s3 ? <Real t={t} a={s3} src="fs/frontier.jpg" photo y={360} h={780} tag="RUNNING THE AI YOU USE" credit="Frontier supercomputer: Oak Ridge National Laboratory, CC BY 2.0" zoom={[1.0, 1.15]} /> : null}
      <Sparks t={t} n={20} />
    </Scene>
  );
}
function V13(p) {
  const {t, a} = p;
  return (
    <AbsoluteFill>
      <N12 {...p} />
    </AbsoluteFill>
  );
}
function V14({t, at, fps, a, b}) {
  return (
    <Scene t={t} a={a} b={b}><Board t={t} />
      <Real t={t} a={a} src="fs/supermuc.mp4" from={98} y={300} h={900} credit="Video: IBM Research / Wikimedia Commons, CC BY 3.0" zoom={[1.1, 1.25]} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #05070A00 30%, #05070Aee 75%)'}} />
      <Big t={t} a={at(13, 'whole')} fps={fps} y={760} size={96} color={LIME}>THE WHOLE AI WORLD<br />FEELS IT</Big>
      <Sparks t={t} />
    </Scene>
  );
}
const sh = (C, extra = {}) => (p) => <C {...p} {...extra} at={shiftAt(p.at, 1)} />;
export const NvdaPiece3 = ({lines = [], words = [], seconds = 118}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const at = makeAt(lines);
  const T = (i) => (lines[i] ? lines[i].t0 : seconds);
  const S = [V0, N1, N2, N3, N4, N5,
             (p) => <N6 {...p} clip="fs/huang-computex.mp4" cfrom={12} credit={'Video: \uB208\uC7C1\uC774 (Computex 2025) / Wikimedia Commons, CC BY 3.0'} />,
             N7, N8, V10, N10, V12, V13, V14];
  const scenes = S.map((C, i) => [i ? T(i) : 0, i < S.length - 1 ? T(i + 1) : seconds + 1, C]);
  return (
    <AbsoluteFill style={{background: BG}}>
      {scenes.map(([a, b, C], i) => (t >= a - 0.01 && t < b + XF ? <C key={i} t={t} at={at} fps={fps} a={a} b={b} /> : null))}
      <AbsoluteFill style={{background: BG, opacity: interpolate(t, [seconds - 0.6, seconds], [0, 1], CL), pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};

// ================= v4 (Bassel 12-02 00:38/00:39): less text, Korean subs cropped off, what a server is made of (labelled animation),
// Huang on screen at the end with no words. Lines: 0 hook ... 11 data centers, 12 inside a server, 13 numbers, 14 end.
function Part({x, y, w, h, fill, stroke = '#3A414A', k, children}) {
  if (k <= 0) return null;
  return <g opacity={Math.min(1, k * 1.4)} transform={`translate(${x + w / 2},${y + h / 2}) scale(${0.85 + 0.15 * k}) translate(${-x - w / 2},${-y - h / 2})`}>
    <rect x={x} y={y} width={w} height={h} rx={10} fill={fill} stroke={stroke} strokeWidth={4} />{children}</g>;
}
function Label({x, y, tx, ty, text, k, color = LIME}) {
  if (k <= 0) return null;
  const p = clamp01(k * 1.3), bw = text.length * 22 + 24, ex = x > tx + bw ? tx + bw - 10 : tx - 10, ey = ty - 10;
  return (
    <g opacity={p}>
      <line x1={x} y1={y} x2={lerp(x, ex, p)} y2={lerp(y, ey, p)} stroke={color} strokeWidth={4} />
      <circle cx={x} cy={y} r={9} fill={color} />
      <rect x={tx - 10} y={ty - 34} width={bw} height={50} rx={10} fill={INK} stroke={color} strokeWidth={3} />
      <text x={tx + 2} y={ty} fill={color} fontFamily={BIG} fontSize={30}>{text}</text>
    </g>
  );
}
function V12s({t, at, fps, a, b}) {
  const kg = ease(t, at(12, 'eight') - 0.1, 0.5), kc = ease(t, at(12, 'CPUs') - 0.1, 0.5), km = ease(t, at(12, 'memory') - 0.1, 0.5),
        kn = ease(t, at(12, 'network') - 0.1, 0.5), kf = ease(t, at(12, 'cooling') - 0.1, 0.5), kp = ease(t, at(12, 'power') - 0.1, 0.5);
  const k0 = ease(t, a, 0.4);
  // a top-down AI server (8-GPU board, 2 CPUs, memory, NICs, fans, power supplies); chassis 140..940 x 360..1120
  return (
    <Scene t={t} a={a} b={b} drift={0.02}><Board t={t} glow={0.3} />
      <Big t={t} a={a} fps={fps} y={190} size={78} color={WHITE}>INSIDE AN AI SERVER</Big>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g opacity={k0} transform="translate(540,740) scale(0.82) translate(-540,-740)">
          <rect x={140} y={360} width={800} height={760} rx={18} fill="#14181D" stroke="#4A525C" strokeWidth={6} />
          {kf > 0 ? Array.from({length: 6}, (_, i) => <g key={i} opacity={kf}><circle cx={200 + i * 136} cy={400} r={30} fill="#0B0E12" stroke="#4A525C" strokeWidth={4} />
            <g transform={`translate(${200 + i * 136},400) rotate(${t * 720 + i * 30})`}>{[0, 1, 2, 3].map((q) => <rect key={q} x={-4} y={-26} width={8} height={24} fill={BLUE} transform={`rotate(${q * 90})`} />)}</g></g>) : null}
          {Array.from({length: 8}, (_, i) => { const c = i % 4, r = Math.floor(i / 4); const on = t > at(12, 'math') && rnd(i + Math.floor(t * 8)) < 0.6;
            return <Part key={i} x={170 + c * 150} y={460 + r * 200} w={130} h={180} fill="#0C140A" stroke={GREEN} k={ease(t, at(12, 'eight') - 0.1 + i * 0.06, 0.4)}>
              <rect x={190 + c * 150} y={480 + r * 200} width={90} height={90} rx={6} fill={on ? LIME : '#1E3A12'} /><text x={235 + c * 150} y={612 + r * 200} textAnchor="middle" fill={GREEN} fontFamily={BIG} fontSize={22}>GPU</text></Part>; })}
          {[0, 1].map((i) => <Part key={i} x={790} y={470 + i * 190} w={130} h={130} fill="#101826" stroke={BLUE} k={ease(t, at(12, 'CPUs') - 0.1 + i * 0.1, 0.4)}><text x={855} y={548 + i * 190} textAnchor="middle" fill={BLUE} fontFamily={BIG} fontSize={26}>CPU</text></Part>)}
          {Array.from({length: 8}, (_, i) => <Part key={i} x={175 + i * 70} y={880} w={40} h={110} fill="#1B2A12" stroke={GOLD} k={ease(t, at(12, 'memory') - 0.1 + i * 0.04, 0.35)} />)}
          {[0, 1, 2].map((i) => <Part key={i} x={790 + (i % 2) * 70} y={860 + Math.floor(i / 2) * 70} w={60} h={50} fill="#1A1020" stroke={RED} k={ease(t, at(12, 'network') - 0.1 + i * 0.08, 0.35)} />)}
          {[0, 1].map((i) => <Part key={i} x={175 + i * 380} y={1020} w={340} h={70} fill="#202020" stroke="#9AA3AD" k={ease(t, at(12, 'power') - 0.1 + i * 0.1, 0.4)}><text x={345 + i * 380} y={1066} textAnchor="middle" fill="#9AA3AD" fontFamily={BIG} fontSize={24}>PSU</text></Part>)}
        </g>
        {/* short names in the side margins, a line to each part */}
        <Label k={kf} x={261} y={461} tx={25} ty={395} text="COOLING" color={BLUE} />
        <Label k={kg} x={290} y={560} tx={25} ty={600} text="GPUs" />
        <Label k={km} x={343} y={900} tx={25} ty={930} text="MEMORY" color={GOLD} />
        <Label k={kc} x={798} y={572} tx={890} ty={560} text="CPUs" color={BLUE} />
        <Label k={kn} x={819} y={859} tx={890} ty={880} text="NETWORK" color={RED} />
        <Label k={kp} x={692} y={998} tx={890} ty={1110} text="POWER" color={'#C9D1DA'} />
      </svg>
    </Scene>
  );
}
function V14h({t, at, fps, a, b}) {
  return (
    <Scene t={t} a={a} b={b}><Board t={t} /><Sparks t={t} n={24} />
      <Clip t={t} a={a} src="fs/huang-b.mp4" from={3} y={420} h={700} crop={1.7} origin="86% 38%" />
    </Scene>
  );
}
// Bassel 12-15 11:13: on "the whole AI world" keep the screen STILL: one frame of the same clip, no push-in, no sparks
// Bassel 12-15 13:15: the end clip MOVING as in the earlier versions, not so zoomed in (no sparks, no push-in)
function V14move({t, a, b}) {
  return (
    <Scene t={t} a={a} b={b}><Board t={t} />
      <Clip t={t} a={a} src="fs/huang-b.mp4" from={3} y={420} h={700} crop={1.45} origin="90% 38%" push={false} />
    </Scene>
  );
}
function V14still({t, a, b}) {
  const k = ease(t, a, 0.35);
  return (
    <Scene t={t} a={a} b={b}><Board t={t} />
      <div style={{position: 'absolute', left: 0, top: 420, width: W, height: 700, overflow: 'hidden', opacity: k, boxShadow: `0 0 0 6px ${GREEN}55, 0 30px 80px #000`}}>
        <Img src={staticFile('fs/huang-b-still.jpg')} style={{width: W, height: 700, objectFit: 'cover', transformOrigin: '86% 38%', transform: 'scale(1.785)'}} />
        <div style={{position: 'absolute', right: 14, bottom: 10, fontFamily: SMALL, fontSize: 18, color: '#ffffffaa'}}>Video: Narendra Modi / Wikimedia Commons, CC BY 3.0</div>
      </div>
    </Scene>
  );
}
export const NvdaPiece4 = ({lines = [], words = [], seconds = 122}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const at = makeAt(lines);
  const T = (i) => (lines[i] ? lines[i].t0 : seconds);
  const S = [V0, N1, N2, N3, N4, N5,
             (p) => <N6 {...p} clip="fs/huang-computex.mp4" cfrom={12} crop={1.3} credit={'Video: \uB208\uC7C1\uC774 (Computex 2025) / Wikimedia Commons, CC BY 3.0'} />,
             N7, N8, V10, N10, V12, V12s, (p) => <V13 {...p} at={shiftAt(p.at, 1)} />, V14h];
  const scenes = S.map((C, i) => [i ? T(i) : 0, i < S.length - 1 ? T(i + 1) : seconds + 1, C]);
  return (
    <AbsoluteFill style={{background: BG}}>
      {scenes.map(([a, b, C], i) => (t >= a - 0.01 && t < b + XF ? <C key={i} t={t} at={at} fps={fps} a={a} b={b} /> : null))}
      <AbsoluteFill style={{background: BG, opacity: interpolate(t, [seconds - 0.6, seconds], [0, 1], CL), pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};

// ================= v5 (Bassel 12-14 14:44: "change the opening videos they're so bad, write something to grasp attention on the screen with
// something more relevant playing in the background"; music C = Floating Cities). Line 0: a real Nvidia GPU lighting up in the dark
// (ZMASLO, CC BY 3.0, 6 s on; line 11 uses its first 3 s) under the hook; line 1: an animated nameplate whose CEO title is struck out.
const RTX_CREDIT = 'Video: ZMASLO / Wikimedia Commons, CC BY 3.0';
function W0({t, at, fps, a, b}) {   // Bassel 12-14 16:38: a shocking first line, no screen shake, no stock market here, no "~"
  const one = at(0, 'one'), conf = at(0, 'confession'), shook = at(0, 'shook');
  const z = lerp(1.04, 1.2, clamp01(t / 4.5));
  return (
    <AbsoluteFill style={{background: BG}}>
      <OffthreadVideo src={staticFile('fs/rtx5090.mp4')} muted startFrom={180} style={{width: W, height: H, objectFit: 'cover', transform: `scale(${z})`, transformOrigin: '50% 48%'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #05070Aee 0%, #05070A66 30%, #05070A00 45%, #05070A00 55%, #05070Acc 68%, #05070Aee 100%)'}} />
      <Big t={t} a={Math.max(0.05, one - 0.1)} fps={fps} y={140} size={112} color={WHITE} until={shook - 0.12}>ONE MAN'S</Big>
      <Big t={t} a={conf - 0.05} fps={fps} y={275} size={132} color={RED} glow={RED} until={shook - 0.12}>CONFESSION</Big>
      <Big t={t} a={shook} fps={fps} y={140} size={100} color={WHITE}>SHOOK THE</Big>
      <Big t={t} a={shook + 0.3} fps={fps} y={265} size={124} color={LIME}>ENTIRE<br />AI WORLD</Big>
      <div style={{position: 'absolute', right: 16, bottom: 14, fontFamily: SMALL, fontSize: 18, color: '#ffffff99'}}>{RTX_CREDIT}</div>
    </AbsoluteFill>
  );
}
function W1({t, at, fps, a, b}) {
  const nov = at(1, 'November'), res = at(1, 'resigned'), eff = at(1, 'effective');
  const k = pop(t, a + 0.05, fps, heavy), strike = ease(t, res - 0.05, 0.35, Easing.inOut(Easing.cubic));
  const dim = 1 - 0.45 * ease(t, res, 0.6);
  return (
    <Scene t={t} a={a} b={b} drift={0.02}><Board t={t} glow={0.35} /><Sparks t={t} n={24} />
      <Pill t={t} a={nov} fps={fps} y={330} bg={WHITE} size={46}>NOV 12, 2026</Pill>
      <div style={{position: 'absolute', left: 90, width: 900, top: 470, height: 460, transform: `scale(${0.7 + 0.3 * k}) rotateX(${(1 - k) * 25}deg)`, opacity: Math.min(1, k * 1.5),
        background: 'linear-gradient(160deg, #20262D 0%, #0D1115 60%, #171C21 100%)', border: `4px solid ${GREEN}88`, borderRadius: 26,
        boxShadow: `0 40px 90px #000, inset 0 2px 0 #ffffff22, 0 0 50px ${GREEN}33`}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 58, textAlign: 'center', fontFamily: SMALL, fontWeight: 700, fontSize: 30, letterSpacing: 10, color: GREEN}}>NVIDIA</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', fontFamily: BIG, fontSize: 86, whiteSpace: 'nowrap', color: WHITE, opacity: dim}}>JENSEN HUANG</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 245, textAlign: 'center'}}>
          <span style={{position: 'relative', display: 'inline-block', fontFamily: BIG, fontSize: 92, color: t > res ? GREY : LIME, letterSpacing: 8, padding: '0 20px'}}>
            CEO
            <span style={{position: 'absolute', left: 0, top: '50%', height: 14, width: `${strike * 100}%`, background: RED, borderRadius: 7, transform: 'rotate(-6deg)', boxShadow: `0 0 18px ${RED}`}} />
          </span>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 392, textAlign: 'center', fontFamily: SMALL, fontSize: 26, color: GREY, letterSpacing: 4}}>CO-FOUNDER · SINCE 1993</div>
      </div>
      <Stamp t={t} a={res + 0.2} fps={fps} text="RESIGNED" y={975} size={104} rot={-7} />
    </Scene>
  );
}
// v5 line 8 (Bassel 15:00 "Use the news"): December's hearings, the Attorney General, the investigations still open
function N8b({t, at, fps, a, b}) {
  const cards = [['CONGRESS', 'Senate Dec 3 · House Dec 10', at(8, 'Congress'), BLUE], ['ATTORNEY GENERAL', 'no evidence of a crime', at(8, 'Attorney'), GREEN],
                 ['INVESTIGATIONS', 'still going: board, SEC, Justice Dept., states', at(8, 'investigations'), RED]];
  return (
    <Scene t={t} a={a} b={b}><Board t={t} />
      <Big t={t} a={a} fps={fps} y={250} size={110} color={WHITE} glow={BLUE}>DECEMBER</Big>
      {cards.map(([h, s, ta, col], i) => {
        const k = pop(t, ta, fps, snap);
        return k > 0.001 ? (
          <div key={h} style={{position: 'absolute', left: 110, right: 110, top: 470 + i * 200, height: 170, background: '#11161C', border: `4px solid ${col}`, borderRadius: 20, opacity: Math.min(1, k * 1.5),
            transform: `translateX(${(1 - k) * 300}px)`, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: 40, boxShadow: `0 0 30px ${col}44`}}>
            <div style={{fontFamily: BIG, fontSize: 52, color: WHITE}}>{h}</div>
            <div style={{fontFamily: SMALL, fontSize: 29, color: GREY, fontWeight: 700}}>{s}</div>
          </div>
        ) : null;
      })}
    </Scene>
  );
}
export const NvdaPiece5 = ({lines = [], words = [], seconds = 122}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const at = makeAt(lines);
  const T = (i) => (lines[i] ? lines[i].t0 : seconds);
  const S = [W0, W1, N2, N3, N4, N5,
             (p) => <N6 {...p} clip="fs/huang-computex.mp4" cfrom={15.85} cdur={2.8} crop={1.3} credit={'Video: 눈쟁이 (Computex 2025) / Wikimedia Commons, CC BY 3.0'} />,
             N7, N8b, V10, N10, V12, V12s, (p) => <V13 {...p} at={shiftAt(p.at, 1)} />, V14move];
  const scenes = S.map((C, i) => [i ? T(i) : 0, i < S.length - 1 ? T(i + 1) : seconds + 1, C]);
  return (
    <AbsoluteFill style={{background: BG}}>
      {scenes.map(([a, b, C], i) => (t >= a - 0.01 && t < b + XF ? <C key={i} t={t} at={at} fps={fps} a={a} b={b} /> : null))}
      <AbsoluteFill style={{background: BG, opacity: interpolate(t, [seconds - 0.6, seconds], [0, 1], CL), pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};

// ================= Opening tests (Bassel 12-16 00:13 + 00:38: "something to get attention ... the AI world cracking ... a captivating figure";
// Michael's free voice; each clip = a hook line, then the 'resigned' line). Lines: 0 hook, 1 resigned. No screen shake, no "~".
const GLOBE_R = 330, GX = 540, GY = 700;
function globePts(n, t, spin = 0.25) {   // points on a sphere (fibonacci), turning
  const out = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), th = i * 2.399963 + t * spin;
    out.push({x: Math.cos(th) * r, y, z: Math.sin(th) * r, i});
  }
  return out;
}
function AIGlobe({t, crack = 0, split = 0, dark = 0, s = 1, cx = GX, cy = GY}) {
  const pts = globePts(260, t);
  const R = GLOBE_R * s;
  const proj = pts.map((p) => ({...p, X: cx + p.x * R, Y: cy - p.y * R}));
  const front = proj.filter((p) => p.z > -0.15);
  const links = [];
  for (let i = 0; i < front.length; i++) for (let j = i + 1; j < front.length && links.length < 420; j++) {
    const a = front[i], b = front[j], d = Math.hypot(a.X - b.X, a.Y - b.Y);
    if (d < 62 * s && rnd(a.i * 7 + b.i) < 0.55) links.push([a, b]);
  }
  // the crack: a jagged line from the top-left of the globe to the bottom-right, drawn on with `crack` (0..1)
  const CR = [[-0.55, -0.85], [-0.38, -0.5], [-0.46, -0.28], [-0.18, -0.05], [-0.24, 0.16], [0.05, 0.3], [0.0, 0.52], [0.28, 0.66], [0.42, 0.9]];
  const crackPts = CR.map(([u, v]) => [cx + u * R, cy + v * R]);
  const nSeg = (crackPts.length - 1) * crack;
  const shown = [];
  for (let k = 0; k <= Math.floor(nSeg) && k < crackPts.length; k++) shown.push(crackPts[k]);
  if (crack > 0 && nSeg % 1 > 0 && Math.floor(nSeg) + 1 < crackPts.length) {
    const a = crackPts[Math.floor(nSeg)], b = crackPts[Math.floor(nSeg) + 1], f = nSeg % 1;
    shown.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f)]);
  }
  const side = (X, Y) => {   // which side of the crack line (approximated by the line from its first to last point)
    const [x1, y1] = crackPts[0], [x2, y2] = crackPts[crackPts.length - 1];
    return (x2 - x1) * (Y - y1) - (y2 - y1) * (X - x1) > 0 ? 1 : -1;
  };
  const off = (X, Y) => { const sd = side(X, Y); return [sd * split * 60, -sd * split * 26]; };
  const col = (p) => (dark > 0 && rnd(p.i * 3.1) < dark ? '#3A1418' : (p.z > 0.4 ? LIME : GREEN));
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <radialGradient id="aiglow" cx="50%" cy="50%" r="50%"><stop offset="0.55" stopColor={GREEN} stopOpacity={0.22 * (1 - dark)} /><stop offset="1" stopColor={GREEN} stopOpacity={0} /></radialGradient>
        <radialGradient id="aicore" cx="45%" cy="40%" r="60%"><stop offset="0" stopColor="#1C3412" /><stop offset="1" stopColor="#05070A" /></radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={R * 1.45} fill="url(#aiglow)" />
      <circle cx={cx} cy={cy} r={R} fill="url(#aicore)" stroke={GREEN} strokeOpacity={0.5} strokeWidth={3} />
      {links.map(([a, b], k) => { const [ox, oy] = off((a.X + b.X) / 2, (a.Y + b.Y) / 2);
        const pulse = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * 3 + k));
        return <line key={k} x1={a.X + ox} y1={a.Y + oy} x2={b.X + ox} y2={b.Y + oy} stroke={dark > 0 && rnd(k * 1.7) < dark ? '#3A1418' : GREEN} strokeWidth={1.6} opacity={pulse * (0.4 + 0.6 * Math.max(a.z, 0))} />; })}
      {front.map((p) => { const [ox, oy] = off(p.X, p.Y); return <circle key={p.i} cx={p.X + ox} cy={p.Y + oy} r={2.5 + 3 * Math.max(0, p.z)} fill={col(p)} style={{filter: `drop-shadow(0 0 6px ${col(p)})`}} />; })}
      {shown.length > 1 ? (
        <g>
          <polyline points={shown.map((q) => q.join(',')).join(' ')} fill="none" stroke="#FFFFFF" strokeWidth={6 + split * 18} strokeLinejoin="round" style={{filter: `drop-shadow(0 0 14px ${RED}) drop-shadow(0 0 30px ${RED})`}} />
          <polyline points={shown.map((q) => q.join(',')).join(' ')} fill="none" stroke={RED} strokeWidth={2 + split * 8} strokeLinejoin="round" />
        </g>
      ) : null}
    </svg>
  );
}
// 1) the crack: "What incident cracked the AI world?"
function O1({t, at, fps, a, b}) {
  const what = at(0, 'what'), cr = at(0, 'cracked'), ai = at(0, 'AI');
  const crack = ease(t, cr - 0.15, 0.9, Easing.inOut(Easing.cubic)), split = ease(t, cr + 0.6, 1.4, Easing.out(Easing.cubic));
  const z = 1 + 0.06 * clamp01(t / 4);
  return (
    <AbsoluteFill style={{background: BG}}>
      <Board t={t} glow={0.25} />
      <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '50% 42%'}}><AIGlobe t={t} crack={crack} split={split} dark={0.5 * split} cy={800} s={0.9} /></AbsoluteFill>
      <Big t={t} a={Math.max(0.05, what - 0.05)} fps={fps} y={110} size={100} color={WHITE}>WHAT INCIDENT</Big>
      <Big t={t} a={cr} fps={fps} y={225} size={140} color={RED} glow={RED}>CRACKED</Big>
      <Big t={t} a={ai} fps={fps} y={375} size={86} color={LIME}>THE AI WORLD?</Big>
    </AbsoluteFill>
  );
}
// 2) one big number: Nvidia's stock fell as much as 14% in one day (Nov 12, CNBC); counted on the word, a plunging line
function O2({t, at, fps, a, b}) {
  const n = at(0, 'fourteen'), day = at(0, 'day'), what = at(0, 'what');
  const p = ease(t, n - 0.1, 1.1, Easing.out(Easing.cubic));
  const pts = Array.from({length: 40}, (_, i) => { const u = i / 39; const drop = u < 0.55 ? 0 : (u - 0.55) / 0.45; return [90 + u * 900, 420 + 40 * Math.sin(i * 1.3) * 0.3 + (u < 0.55 ? -12 * Math.sin(i) : drop * 420)]; });
  const shownN = Math.max(2, Math.round(lerp(18, 40, p)));
  const lineK = ease(t, 0.05, 0.5);
  return (
    <AbsoluteFill style={{background: BG}}>
      <Board t={t} glow={0.25} />
      <svg width={W} height={H} style={{position: 'absolute', opacity: lineK}}>
        <polyline points={pts.slice(0, shownN).map((q) => q.join(',')).join(' ')} fill="none" stroke={p > 0.05 ? RED : GREEN} strokeWidth={10} strokeLinejoin="round" style={{filter: `drop-shadow(0 0 16px ${p > 0.05 ? RED : GREEN})`}} />
        <circle cx={pts[shownN - 1][0]} cy={pts[shownN - 1][1]} r={16} fill={WHITE} />
      </svg>
      <Pill t={t} a={0.05} fps={fps} y={300} bg={GREEN} size={40}>NVIDIA STOCK</Pill>
      {t >= n - 0.1 ? <div style={{position: 'absolute', left: 0, right: 0, top: 790, textAlign: 'center', fontFamily: BIG, fontSize: 250, color: RED, WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill',
        textShadow: `0 0 40px ${RED}, 0 0 90px ${RED}88`, transform: `scale(${0.75 + 0.25 * pop(t, n - 0.1, fps, heavy)})`}}>-{Math.round(lerp(0, 14, p))}%</div> : null}
      <Big t={t} a={day - 0.1} fps={fps} y={1060} size={74} color={WHITE} glow={RED}>IN ONE DAY</Big>
      <Big t={t} a={what} fps={fps} y={110} size={92} color={LIME}>WHAT HAPPENED?</Big>
    </AbsoluteFill>
  );
}
// 3) the zoom out: one chip -> a wall of chips -> server rows -> the glowing AI world, which starts to go dark: "The day the AI world started to fall apart."
function O3({t, at, fps, a, b}) {
  const ai = at(0, 'AI'), fall = at(0, 'fall');
  const z = Math.exp(lerp(Math.log(3.2), Math.log(0.16), ease(t, 0.05, 1.7, Easing.inOut(Easing.cubic))));   // camera pull-back
  const globeK = ease(t, 1.35, 0.5);
  const dark = ease(t, Math.max(fall - 0.1, 1.9), 1.2);
  return (
    <AbsoluteFill style={{background: BG}}>
      <Board t={t} glow={0.2} />
      <svg width={W} height={H} style={{position: 'absolute', opacity: 1 - globeK}}>
        <g transform={`translate(${GX},650) scale(${z})`}>
          {Array.from({length: 49}, (_, i) => { const r = Math.floor(i / 7) - 3, c = (i % 7) - 3; return <Chip key={i} cx={c * 520} cy={r * 520} s={1} t={t} lit={0.5} />; })}
          {Array.from({length: 24}, (_, i) => { const side = i % 2 ? 1 : -1, k = Math.floor(i / 2); return <Server key={'s' + i} x={side * 2000 - (side < 0 ? 1600 : 0)} y={-2200 + k * 380} w={1600} h={300} t={t} />; })}
        </g>
      </svg>
      <AbsoluteFill style={{opacity: globeK, transform: `scale(${0.6 + 0.4 * globeK})`, transformOrigin: '50% 34%'}}><AIGlobe t={t} dark={0.85 * dark} cy={650} s={0.85} /></AbsoluteFill>
      <Big t={t} a={Math.max(0.05, ai - 0.6)} fps={fps} y={110} size={92} color={WHITE}>THE DAY THE<br />AI WORLD</Big>
      <Big t={t} a={fall - 0.05} fps={fps} y={945} size={96} color={RED} glow={RED}>STARTED TO<br />FALL APART</Big>
    </AbsoluteFill>
  );
}

// 4) Bassel 12-16 13:41-13:45: a number first, then the affair that cracked the AI world, then "here's what happened, and why".
// $1.16 trillion: Nvidia's market value lost after Huang resigned (Al Jazeera 2026-11-24, citing a Financial Times analysis).
function O4({t, at, fps, a, b}) {
  const one = at(0, 'one'), wiped = at(0, 'wiped'), affair = at(0, 'affair'), cr = at(0, 'cracked'), here = at(0, "here's"), why = at(0, 'why');
  const p = ease(t, Math.max(0.05, one - 0.1), 1.6, Easing.out(Easing.cubic));
  const numOut = 1 - ease(t, affair - 0.35, 0.35);
  const globeK = ease(t, affair - 0.3, 0.5);
  const crack = ease(t, cr - 0.15, 0.9, Easing.inOut(Easing.cubic)), split = ease(t, cr + 0.6, 1.4, Easing.out(Easing.cubic));
  const kNum = pop(t, Math.max(0.05, one - 0.1), fps, heavy);
  return (
    <AbsoluteFill style={{background: BG}}>
      <Board t={t} glow={0.25} />
      {numOut > 0.01 ? (
        <AbsoluteFill style={{opacity: numOut}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 470, textAlign: 'center', fontFamily: BIG, fontSize: 210, color: RED, WebkitTextStroke: `11px ${INK}`, paintOrder: 'stroke fill',
            textShadow: `0 0 40px ${RED}, 0 0 90px ${RED}88`, transform: `scale(${0.75 + 0.25 * kNum})`, opacity: Math.min(1, kNum * 1.5)}}>-${lerp(0, 1.16, p).toFixed(2)}</div>
          <Big t={t} a={at(0, 'trillion') - 0.05} fps={fps} y={720} size={120} color={WHITE}>TRILLION</Big>
          <Pill t={t} a={Math.max(0.1, one + 0.4)} fps={fps} y={330} bg={GREEN} size={40}>NVIDIA'S MARKET VALUE</Pill>
          <Stamp t={t} a={wiped} fps={fps} text="WIPED OUT" y={900} size={110} />
        </AbsoluteFill>
      ) : null}
      {globeK > 0.01 ? (
        <AbsoluteFill style={{opacity: globeK}}>
          <AbsoluteFill style={{transform: `scale(${0.8 + 0.2 * globeK})`, transformOrigin: '50% 42%'}}><AIGlobe t={t} crack={crack} split={split} dark={0.5 * split} cy={800} s={0.9} /></AbsoluteFill>
          <Big t={t} a={affair - 0.05} fps={fps} y={110} size={100} color={WHITE} until={here - 0.15}>THE AFFAIR</Big>
          <Big t={t} a={cr - 0.05} fps={fps} y={225} size={104} color={RED} glow={RED} until={here - 0.15}>THAT CRACKED</Big>
          <Big t={t} a={cr + 0.35} fps={fps} y={350} size={86} color={LIME} until={here - 0.15}>THE AI WORLD</Big>
          <Big t={t} a={here - 0.05} fps={fps} y={150} size={104} color={WHITE}>WHAT HAPPENED</Big>
          <Big t={t} a={why - 0.05} fps={fps} y={285} size={124} color={LIME}>AND WHY</Big>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
}
const openPiece = (O) => ({lines = [], words = [], seconds = 10}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const at = makeAt(lines);
  const T = (i) => (lines[i] ? lines[i].t0 : seconds);
  const S = [O, W1];
  const scenes = S.map((C, i) => [i ? T(i) : 0, i < S.length - 1 ? T(i + 1) : seconds + 1, C]);
  return (
    <AbsoluteFill style={{background: BG}}>
      {scenes.map(([a, b, C], i) => (t >= a - 0.01 && t < b + XF ? <C key={i} t={t} at={at} fps={fps} a={a} b={b} /> : null))}
      <AbsoluteFill style={{background: BG, opacity: interpolate(t, [seconds - 0.5, seconds], [0, 1], CL), pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
export const NvdaOpen1 = openPiece(O1), NvdaOpen2 = openPiece(O2), NvdaOpen3 = openPiece(O3), NvdaOpen4 = openPiece(O4);

// v10 (Bassel 12-16 14:06 "Perfect add it to the video"): v9 with opening test 4 (O4) in place of W0; everything after it unchanged.
export const NvdaPiece6 = ({lines = [], words = [], seconds = 122}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const at = makeAt(lines);
  const T = (i) => (lines[i] ? lines[i].t0 : seconds);
  const S = [O4, W1, N2, N3, N4, N5,
             (p) => <N6 {...p} clip="fs/huang-computex.mp4" cfrom={15.85} cdur={2.8} crop={1.3} credit={'Video: 눈쟁이 (Computex 2025) / Wikimedia Commons, CC BY 3.0'} />,
             N7, N8b, V10, N10, V12, V12s, (p) => <V13 {...p} at={shiftAt(p.at, 1)} />, V14move];
  const scenes = S.map((C, i) => [i ? T(i) : 0, i < S.length - 1 ? T(i + 1) : seconds + 1, C]);
  return (
    <AbsoluteFill style={{background: BG}}>
      {scenes.map(([a, b, C], i) => (t >= a - 0.01 && t < b + XF ? <C key={i} t={t} at={at} fps={fps} a={a} b={b} /> : null))}
      <AbsoluteFill style={{background: BG, opacity: interpolate(t, [seconds - 0.6, seconds], [0, 1], CL), pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};

// v11 (Bassel 12-16 14:37): the spy line after the quote (NYT 10-29 / FT: U.S. intelligence suspected the woman of spying for China; China denies it),
// a pause after "So why does one CEO matter so much?" (its own voice line, merged back into one line for the scenes), the last line with an exclamation.
function N4s(p) {
  const {t, at, fps} = p;
  const s0 = at(4, 'Those'), spy = at(4, 'spying');
  const dim = ease(t, s0 - 0.1, 0.4);
  return (
    <AbsoluteFill>
      <N4 {...p} />
      {dim > 0.001 ? <AbsoluteFill style={{background: BG, opacity: 0.86 * dim}} /> : null}
      <Pill t={t} a={s0} fps={fps} y={400} bg={WHITE} size={36}>NEWS REPORTS</Pill>
      <Big t={t} a={at(4, 'affair')} fps={fps} y={500} size={70} color={WHITE}>THE AFFAIR WAS WITH</Big>
      <Stamp t={t} a={spy - 0.1} fps={fps} text={<div style={{textAlign: 'center', lineHeight: 1.05}}>SUSPECTED<br />CHINESE SPY</div>} y={640} size={86} rot={-6} />
      <Pill t={t} a={spy + 0.5} fps={fps} y={1010} bg={GREEN} size={30}>U.S. INTELLIGENCE · CHINA DENIES IT</Pill>
    </AbsoluteFill>
  );
}
const mergeLines = (lines, i) => (lines.length > i + 1 ? [...lines.slice(0, i), {...lines[i], t1: lines[i + 1].t1, text: lines[i].text + ' ' + lines[i + 1].text, words: [...(lines[i].words || []), ...(lines[i + 1].words || [])]}, ...lines.slice(i + 2)] : lines);
export const NvdaPiece7 = ({lines = [], words = [], seconds = 130}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const L = mergeLines(lines, 9);
  const at = makeAt(L);
  const T = (i) => (L[i] ? L[i].t0 : seconds);
  const S = [O4, W1, N2, N3, N4s, N5,
             (p) => <N6 {...p} clip="fs/huang-computex.mp4" cfrom={15.85} cdur={2.8} crop={1.3} credit={'Video: 눈쟁이 (Computex 2025) / Wikimedia Commons, CC BY 3.0'} />,
             N7, N8b, V10, N10, V12, V12s, (p) => <V13 {...p} at={shiftAt(p.at, 1)} />, V14move];
  const scenes = S.map((C, i) => [i ? T(i) : 0, i < S.length - 1 ? T(i + 1) : seconds + 1, C]);
  return (
    <AbsoluteFill style={{background: BG}}>
      {scenes.map(([a, b, C], i) => (t >= a - 0.01 && t < b + XF ? <C key={i} t={t} at={at} fps={fps} a={a} b={b} /> : null))}
      <AbsoluteFill style={{background: BG, opacity: interpolate(t, [seconds - 0.6, seconds], [0, 1], CL), pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
