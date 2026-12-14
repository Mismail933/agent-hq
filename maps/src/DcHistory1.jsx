// DcHistory1.jsx: Bassel's long video "The Hidden Factories Behind AI", Chapter 1: How We Got Here (2026-12-02; his voice note 10:17
// "start on the long version ... nice animations, wherever you can put actual footage put them"). Written by Ocean (Opus), never Fable.
// 1920x1080, 30 fps; the captions (AviHistShort) sit from y 935 down, so every picture keeps its words and labels above y 900.
// Real pictures and film (Wikimedia Commons, credited on screen and in the description): ENIAC (US Army, public domain), IBM System/360
// (public domain), Google's first production servers (Steve Jurvetson; Marcin Wichary, CC BY 2.0), Google's Council Bluffs data center
// (Chad Davis, CC BY 2.0), a server room (Carl Lender, CC BY 2.0), The National Archives' server room (CC BY 3.0), a backup generator
// (Jemimus, CC BY 2.0), data center film (Lawrence Systems, CC BY 3.0), SuperMUC (IBM Research, CC BY 3.0).
// Facts: see content/project-6/long/dc-ch1/script.json "sources". Pure function of the frame.
import React from 'react';
import {V} from './dcvCredits';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, Easing, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

const W = 1920, H = 1080;
const BG = '#060B14', BLUE = '#3BA4FF', CYAN = '#5FE3FF', AMBER = '#FFB547', WHITE = '#FFFFFF', GREY = '#8A97A8', RED = '#FF5468';
const BIG = "'Archivo Black', sans-serif", SMALL = "'Montserrat', sans-serif";
const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
const XF = 0.4;
const lerp = (a, b, p) => a + (b - a) * p;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (t, a, d = 0.5, e = Easing.out(Easing.cubic)) => interpolate(t, [a, a + d], [0, 1], {...CL, easing: e});
const inout = (t, a, d) => interpolate(t, [a, a + d], [0, 1], {...CL, easing: Easing.inOut(Easing.cubic)});
const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const pop = (t, a, fps) => (t < a ? 0 : spring({frame: Math.round((t - a) * fps), fps, config: {damping: 13, stiffness: 150, mass: 0.8}}));
const cleanW = (w) => w.toLowerCase().replace(/[^a-z0-9.%']/g, '');
const makeAt = (lines) => (li, word, nth = 0) => {
  const L = lines[li];
  if (!L) return 0;
  const target = cleanW(word);
  let k = 0;
  for (const w of L.words || []) { if (cleanW(w[0]).startsWith(target)) { if (k === nth) return w[1]; k++; } }
  return L.t0;
};

// ---------- shared pieces ----------
function Grid({t, tint = BLUE, o = 0.5}) {
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs><radialGradient id="dcbg" cx="50%" cy="40%" r="80%"><stop offset="0" stopColor="#0C1A2E" /><stop offset="1" stopColor={BG} /></radialGradient></defs>
      <rect width={W} height={H} fill="url(#dcbg)" />
      <g opacity={o * 0.35} stroke={tint} strokeWidth={1}>
        {Array.from({length: 25}, (_, i) => <line key={'v' + i} x1={i * 80 - ((t * 12) % 80)} y1={0} x2={i * 80 - ((t * 12) % 80)} y2={H} />)}
        {Array.from({length: 15}, (_, i) => <line key={'h' + i} x1={0} y1={i * 80} x2={W} y2={i * 80} />)}
      </g>
    </svg>
  );
}
// a full-frame real photo with a slow move; darkened at the bottom so the captions read
function Photo({t, a, src, zoom = [1.04, 1.14], origin = '50% 50%', credit, fit = 'cover', dur = 8, pos = '50% 50%'}) {
  const z = lerp(zoom[0], zoom[1], clamp01((t - a) / dur));
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
      <Img src={staticFile(src)} style={{width: W, height: H, objectFit: fit, objectPosition: pos, transformOrigin: origin, transform: `scale(${z})`}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 62%, rgba(0,0,0,0.78) 100%)'}} />
      {credit ? <Credit text={credit} /> : null}
    </AbsoluteFill>
  );
}
function Film({t, a, src, from = 0, zoom = [1.02, 1.1], credit, dur = 8, origin = '50% 50%'}) {
  const z = lerp(zoom[0], zoom[1], clamp01((t - a) / dur));
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
      <Sequence from={Math.round(a * 30)} layout="none">
        <OffthreadVideo src={staticFile(src)} muted startFrom={Math.round(from * 30)} style={{width: W, height: H, objectFit: 'cover', transformOrigin: origin, transform: `scale(${z})`}} />
      </Sequence>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 62%, rgba(0,0,0,0.78) 100%)'}} />
      {credit ? <Credit text={credit} /> : null}
    </AbsoluteFill>
  );
}
// v3 (Bassel 12-13: "more videos than photos"): an item whose src is a video plays it (from = seconds into the clip)
const isVid = (src) => /\.(mp4|webm)$/i.test(src);
function Pic({t, a, P, dur}) {
  return isVid(P.src) ? <Film t={t} a={a} src={P.src} from={P.from || 0} zoom={P.zoom || [1.03, 1.1]} origin={P.origin} credit={P.credit} dur={dur} />
    : <Photo t={t} a={a} src={P.src} zoom={P.zoom} origin={P.origin} pos={P.pos} dur={dur} credit={P.credit} />;
}
const VARIANTS = [null, {zoom: [1.55, 1.4], origin: '28% 38%'}, {zoom: [1.4, 1.55], origin: '72% 62%'}, {zoom: [1.6, 1.45], origin: '60% 30%'}];
function Slides({t, a, b, pics, each = 2.5}) {   // a new picture every `each` s; a longer line holds each picture longer (never replays one: Bassel 12-14)
  const n = pics.length;
  if (b - a > n * each) each = (b - a) / n;
  const idx = Math.max(0, Math.floor((t - a) / each));
  const at0 = (k) => {
    const P = pics[k % n], v = VARIANTS[Math.floor(k / n) % VARIANTS.length];
    return v ? {...P, zoom: v.zoom, origin: v.origin} : {...P, zoom: P.zoom || (k % 2 ? [1.14, 1.02] : [1.02, 1.14])};
  };
  const P = at0(idx), a0 = a + idx * each;
  const k = ease(t, a0, 0.18, Easing.linear);
  const Q = idx > 0 ? at0(idx - 1) : null;
  return (
    <AbsoluteFill>
      {Q && k < 1 ? <Pic t={t} a={a0 - each} P={Q} dur={each + 0.2} /> : null}
      <AbsoluteFill style={{opacity: idx ? k : 1}}>
        <Pic t={t} a={a0} P={P} dur={each + 0.2} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
const CC = (who, lic = 'CC BY 2.0') => `Photo: ${who} / Wikimedia Commons, ${lic}`;
const ARMY = 'Photo: US Army / Wikimedia Commons, public domain', ORNL = CC('Oak Ridge National Laboratory');
const Credit = ({text}) => (
  <div style={{position: 'absolute', right: 22, top: 18, fontFamily: SMALL, fontSize: 19, color: '#ffffffc0', textShadow: '0 1px 4px #000'}}>{text}</div>
);
// a small place/date tag (top left); Bassel wants little writing, so tags are short
function Tag({t, a, until, children, color = AMBER}) {
  const k = ease(t, a, 0.4) * (until !== undefined ? 1 - ease(t, until, 0.3) : 1);
  if (k <= 0.01) return null;
  return (
    <div style={{position: 'absolute', left: 40, top: 36, opacity: k, transform: `translateX(${(1 - k) * -30}px)`, display: 'flex', alignItems: 'center', gap: 14}}>
      <div style={{width: 8, height: 46, background: color}} />
      <div style={{fontFamily: BIG, fontSize: 38, color: WHITE, letterSpacing: 1, textShadow: '0 2px 10px #000'}}>{children}</div>
    </div>
  );
}
function Chip({t, a, x, y, children, color = CYAN, fps, size = 44}) {
  const k = pop(t, a, fps);
  if (k <= 0.01) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${0.5 + 0.5 * k})`, opacity: Math.min(1, k * 1.5),
      background: 'rgba(6,11,20,0.82)', border: `3px solid ${color}`, borderRadius: 14, padding: '10px 24px', fontFamily: BIG, fontSize: size, color: WHITE, whiteSpace: 'nowrap',
      boxShadow: `0 0 30px ${color}55`}}>{children}</div>
  );
}
function Scene({t, a, b, children, fadeIn = true}) {
  const o = (fadeIn ? ease(t, a - XF, XF, Easing.linear) : 1) * (1 - ease(t, b, XF, Easing.linear));
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
}

// ---------- drawn pieces ----------
function Phone({x, y, s = 1, children}) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <rect x={-170} y={-330} width={340} height={660} rx={46} fill="#111A27" stroke="#3A4A60" strokeWidth={6} />
      <rect x={-150} y={-300} width={300} height={600} rx={30} fill="#0A111C" />
      <rect x={-40} y={-318} width={80} height={10} rx={5} fill="#2A3648" />
      {children}
    </g>
  );
}
function Bubble({x, y, w, text, k, me}) {
  if (k <= 0) return null;
  const lines = text.split('|');
  return (
    <g opacity={Math.min(1, k * 1.5)} transform={`translate(${x},${y + (1 - k) * 20})`}>
      <rect x={me ? -w : 0} y={0} width={w} height={34 + lines.length * 30} rx={18} fill={me ? BLUE : '#22303F'} />
      {lines.map((l, i) => <text key={i} x={me ? -w + 18 : 18} y={34 + i * 30} fill={WHITE} fontFamily={SMALL} fontSize={21} fontWeight={700}>{l}</text>)}
    </g>
  );
}
function Rack({x, y, w = 90, h = 260, t, seed = 0, lit = 1}) {
  return (
    <g transform={`translate(${x},${y})`}>
      <rect width={w} height={h} rx={6} fill="#141E2C" stroke="#33445A" strokeWidth={3} />
      {Array.from({length: Math.floor(h / 22)}, (_, i) => (
        <g key={i}>
          <rect x={8} y={8 + i * 22} width={w - 16} height={16} rx={3} fill="#0B121C" />
          <circle cx={w - 18} cy={16 + i * 22} r={3.5} fill={rnd(seed * 31 + i + Math.floor(t * 6)) < 0.55 * lit ? CYAN : '#1B2A3A'} />
          <circle cx={w - 30} cy={16 + i * 22} r={3.5} fill={rnd(seed * 17 + i * 3 + Math.floor(t * 4)) < 0.35 * lit ? AMBER : '#1B2A3A'} />
        </g>
      ))}
    </g>
  );
}

// ---------- scenes (one per line of the voice) ----------
function S0({t, at, a, b, fps}) {  // You type a question into an AI, and a second later, the answer appears.
  const q = 'How do data|centers work?';
  const typed = q.slice(0, Math.floor(clamp01((t - a - 0.2) / 1.6) * q.length));
  const ans = ease(t, at(0, 'answer') - 0.1, 0.4);
  const dots = t > a + 1.9 && ans <= 0 ? '• • •'.slice(0, 1 + (Math.floor(t * 4) % 3) * 2) : '';
  return (
    <Scene t={t} a={a} b={b} fadeIn={false}><Grid t={t} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Phone x={960} y={455} s={1.3 + 0.03 * clamp01((t - a) / 5)}>
          <text x={0} y={-250} textAnchor="middle" fill={GREY} fontFamily={SMALL} fontSize={20} fontWeight={700}>AI ASSISTANT</text>
          <Bubble x={135} y={-200} w={200} text={typed + (typed.length < q.length && Math.floor(t * 3) % 2 ? '_' : '')} k={t > a + 0.2 ? 1 : 0} me />
          {dots ? <text x={-130} y={-90} fill={GREY} fontFamily={SMALL} fontSize={30}>{dots}</text> : null}
          <Bubble x={-135} y={-120} w={270} text={'Inside a data center,|thousands of servers|work together, cooled|and powered day and|night...'} k={ans} />
        </Phone>
      </svg>
    </Scene>
  );
}
function S1({t, at, a, b}) {  // ...comes from a building you will probably never see...
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={b} pics={[{src: 'fs/dc/google-council-bluffs.jpg', credit: CC('Chad Davis'), zoom: [1.0, 1.1]}, {src: 'fs/dc/google-council-bluffs.jpg', credit: CC('Chad Davis'), zoom: [1.9, 1.7], origin: '45% 60%'}, V('dc-aerial-1', 0), V('city-night-aerial-1', 0)]} />
      <Tag t={t} a={at(1, 'building') - 0.2} until={a + 4.8}>A GOOGLE DATA CENTER · IOWA</Tag>
    </Scene>
  );
}
function S2({t, at, a, b, fps}) {  // These buildings are called data centers. ... 1.5% of all the electricity in the world.
  const ring = ease(t, at(2, 'one') - 0.1, 1.6, Easing.out(Easing.cubic));
  const showRing = t > at(2, 'Together') - 0.3;
  const R = 230, C = 2 * Math.PI * R;
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={b} pics={[V('dc-aerial-2', 0), V('server-racks-pan-2', 0), V('sc-aisle-1', 2)]} />
      <AbsoluteFill style={{background: 'rgba(6,11,20,0.72)', opacity: ease(t, at(2, 'Together') - 0.3, 0.5)}} />
      {showRing ? (
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <g transform="translate(960,440)">
            <circle r={R} fill="none" stroke="#1E2C3E" strokeWidth={46} />
            <circle r={R} fill="none" stroke={AMBER} strokeWidth={46} strokeDasharray={`${C * 0.015 * ring * 3} ${C}`} transform="rotate(-90)" />
            <text y={30} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={110}>{(1.5 * ring).toFixed(1)}%</text>
            <text y={100} textAnchor="middle" fill={GREY} fontFamily={SMALL} fontWeight={700} fontSize={26} letterSpacing={2}>OF THE WORLD'S ELECTRICITY</text>
          </g>
        </svg>
      ) : null}
      <Tag t={t} a={at(2, 'centers') - 0.3} until={at(2, 'Together') - 0.2}>DATA CENTERS</Tag>
    </Scene>
  );
}
// the timeline of the chapter: years light up as the story reaches them
const YEARS = [[1946, 'ENIAC'], [1964, 'MAINFRAMES'], [1969, 'ARPANET'], [1991, 'THE WEB'], [2006, 'THE CLOUD'], [2022, 'AI']];
function Timeline({t, upto, y = 470, k = 1, focus}) {
  const x0 = 220, x1 = 1700;
  const px = (yr) => x0 + (x1 - x0) * YEARS.findIndex((Y) => Y[0] === yr) / (YEARS.length - 1);
  return (
    <svg width={W} height={H} style={{position: 'absolute', opacity: k}}>
      <line x1={x0} y1={y} x2={x1} y2={y} stroke="#2A3A50" strokeWidth={6} strokeLinecap="round" />
      <line x1={x0} y1={y} x2={lerp(x0, x1, clamp01(upto))} y2={y} stroke={CYAN} strokeWidth={6} strokeLinecap="round" />
      {YEARS.map(([yr, lab], i) => {
        const on = YEARS.findIndex((Y) => Y[0] === yr) / (YEARS.length - 1) <= upto + 0.001;
        const f = focus === yr;
        return (
          <g key={yr} transform={`translate(${px(yr)},${y})`}>
            <circle r={f ? 20 : 14} fill={on ? (f ? AMBER : CYAN) : '#1A2738'} stroke={on ? WHITE : '#2A3A50'} strokeWidth={3} />
            <text y={-42} textAnchor="middle" fill={on ? WHITE : '#3E5068'} fontFamily={BIG} fontSize={f ? 46 : 36}>{yr}</text>
            <text y={60} textAnchor="middle" fill={on ? (f ? AMBER : GREY) : '#2E3E52'} fontFamily={SMALL} fontWeight={800} fontSize={22} letterSpacing={2}>{lab}</text>
          </g>
        );
      })}
    </svg>
  );
}
function S3({t, a, b}) {  // So how did we get here?
  const k = ease(t, a, 1.6, Easing.inOut(Easing.cubic));
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} />
      <Timeline t={t} upto={k} k={ease(t, a, 0.4)} />
    </Scene>
  );
}
function S4({t, at, a, b, fps}) {  // ENIAC, 1946
  const lay = at(4, 'entire') - 0.3;
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={lay} pics={[
        {src: 'fs/dc/eniac-classic.jpg', credit: ARMY},
        {src: 'fs/dc/eniac-arl-01.png', credit: ARMY},
        {src: 'fs/dc/eniac-beck-snyder.jpg', credit: ARMY},
        {src: 'fs/dc/eniac-arl-02.png', credit: ARMY, pos: '50% 35%'},
        {src: 'fs/dc/eniac-tube.jpg', credit: ARMY, pos: '50% 30%'},
        {src: 'fs/dc/eniac-arl-04.png', credit: ARMY}]} />
      <Tag t={t} a={a + 0.3} until={lay - 0.2}>ENIAC · PHILADELPHIA · 1946</Tag>
      <Chip t={t} a={at(4, 'thirty') - 0.05} x={1580} y={360} fps={fps}>~30 TONS</Chip>
      <Chip t={t} a={at(4, 'eighteen') - 0.05} x={1580} y={480} fps={fps} color={AMBER}>~18,000 TUBES</Chip>
      {t > lay ? <AbsoluteFill style={{opacity: ease(t, lay, 0.35, Easing.linear)}}><EniacRoom t={t} a={lay} /></AbsoluteFill> : null}
    </Scene>
  );
}
// ENIAC's room, seen from above (simplified): about 40 panels in a U along the walls, the portable function tables and the IBM card
// machines in the middle. Labels only, nothing spoken (Bassel 13:12). Panels per Penn / the Army's ENIAC description.
const ROOM_PARTS = [
  {n: 'INITIATING UNIT', side: 'L', k: 0}, {n: 'CYCLING UNIT', side: 'L', k: 1}, {n: 'MASTER PROGRAMMER', side: 'L', k: 2},
  {n: '20 ACCUMULATORS', side: 'B', k: 0, wide: true}, {n: 'MULTIPLIER', side: 'B', k: 1}, {n: 'DIVIDER & SQUARE ROOT', side: 'R', k: 0},
  {n: 'CONSTANT TRANSMITTER', side: 'R', k: 1}, {n: 'FUNCTION TABLES', side: 'M', k: 0}, {n: 'IBM CARD MACHINES', side: 'M', k: 1},
];
function EniacRoom({t, a}) {
  const X0 = 230, X1 = 1690, Y0 = 120, Y1 = 830;   // the room: about 30 x 50 feet
  const pan = (side, i) => {   // the panel strip for a part
    if (side === 'L') return [X0 + 24, Y0 + 50 + i * 190, 60, 160];
    if (side === 'R') return [X1 - 84, Y0 + 50 + i * 250, 60, 220];
    if (side === 'B') return i === 0 ? [X0 + 110, Y1 - 84, 820, 60] : [X0 + 970, Y1 - 84, 300, 60];
    return i === 0 ? [X0 + 600, Y0 + 170, 260, 80] : [X0 + 600, Y0 + 400, 260, 80];   // a clear column in the middle (labels never meet the wall labels)
  };
  const lab = (side, i, x, y, w, h) => side === 'L' ? [x + w + 18, y + h / 2, 'start'] : side === 'R' ? [x - 18, y + h / 2, 'end'] : side === 'B' ? [x + w / 2, y - 22, 'middle'] : [x + w / 2, y + h + 40, 'middle'];
  return (
    <AbsoluteFill style={{background: BG}}>
      <Grid t={t} o={0.25} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} fill="#0B1626" stroke={GREY} strokeWidth={5} strokeDasharray={`${4400 * ease(t, a, 1.0)} 4400`} />
        <text x={(X0 + X1) / 2} y={Y0 - 26} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={36} opacity={ease(t, a + 0.3, 0.5)}>ENIAC'S ROOM · PHILADELPHIA</text>
        <text x={(X0 + X1) / 2} y={Y1 + 40} textAnchor="middle" fill={GREY} fontFamily={SMALL} fontWeight={700} fontSize={22} letterSpacing={2} opacity={ease(t, a + 0.3, 0.5)}>SEEN FROM ABOVE · SIMPLIFIED · ABOUT 9 x 15 METRES</text>
        {ROOM_PARTS.map((P, i) => {
          const k = ease(t, a + 0.6 + i * 0.32, 0.35);
          if (k <= 0) return null;
          const [x, y, w, h] = pan(P.side, P.k);
          const [lx, ly, an] = lab(P.side, P.k, x, y, w, h);
          const col = P.side === 'M' ? AMBER : CYAN;
          return (
            <g key={P.n} opacity={k}>
              <rect x={x} y={y} width={w} height={h} rx={4} fill={col + '33'} stroke={col} strokeWidth={3} />
              {Array.from({length: Math.max(2, Math.round((w > h ? w : h) / 26))}, (_, j) => w > h
                ? <line key={j} x1={x + 13 + j * 26} y1={y + 6} x2={x + 13 + j * 26} y2={y + h - 6} stroke={col} strokeWidth={1.5} opacity={0.5} />
                : <line key={j} x1={x + 6} y1={y + 13 + j * 26} x2={x + w - 6} y2={y + 13 + j * 26} stroke={col} strokeWidth={1.5} opacity={0.5} />)}
              <text x={lx} y={ly + 10} textAnchor={an} fill={WHITE} fontFamily={BIG} fontSize={28}>{P.n}</text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
}
function S5({t, at, a, b}) {  // And that idea, a room built around a computer, never went away.
  return (
    <Scene t={t} a={a} b={b} fadeIn={false}>
      <EniacRoom t={t} a={at(4, 'entire') - 0.3} />
    </Scene>
  );
}
function S6({t, at, a, b, fps}) {  // 1960s mainframes, IBM System/360
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={b} pics={[
        {src: 'fs/dc/ibm-360.png', zoom: [2.02, 2.14], origin: '100% 0%', credit: 'Photo: Wikimedia Commons, public domain'},
        {src: 'fs/dc/ibm-360.png', zoom: [2.14, 2.02], origin: '0% 0%', credit: 'Photo: Wikimedia Commons, public domain'},
        {src: 'fs/dc/ibm-360-controls.png', credit: 'Photo: John Sauter / Wikimedia Commons, public domain'},
        {src: 'fs/dc/ibm-360.png', zoom: [2.02, 2.14], origin: '100% 100%', credit: 'Photo: Wikimedia Commons, public domain'},
        {src: 'fs/dc/ibm-360.png', zoom: [2.14, 2.02], origin: '0% 100%', credit: 'Photo: Wikimedia Commons, public domain'}]} />
      <Tag t={t} a={a + 0.3}>THE 1960s · MAINFRAMES</Tag>
      <Chip t={t} a={at(6, 'cooled') - 0.05} x={420} y={760} fps={fps} size={34}>COOLED ROOMS</Chip>
      <Chip t={t} a={at(6, 'raised') - 0.05} x={860} y={760} fps={fps} size={34} color={AMBER}>RAISED FLOORS</Chip>
      <Chip t={t} a={at(6, 'special') - 0.05} x={1300} y={760} fps={fps} size={34} color={WHITE}>SPECIAL POWER</Chip>
    </Scene>
  );
}
function S7({t, at, a, b}) {  // 1969, ARPANET: two computers in California
  const send = at(7, 'exchanged') - 0.1;
  const p = clamp01((t - send) / 1.4);
  const ax = 660, ay = 600, bx = 1260, by = 300;
  const grow = ease(t, at(7, 'internet') - 0.2, 1.4);
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.35} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {/* the net that grew from it: more nodes join */}
        {Array.from({length: 26}, (_, i) => {
          const x = 200 + rnd(i * 3) * 1520, y = 120 + rnd(i * 7 + 1) * 700;
          const j = (i * 5 + 3) % 26, x2 = 200 + rnd(j * 3) * 1520, y2 = 120 + rnd(j * 7 + 1) * 700;
          const g = clamp01(grow * 26 - i);
          return g > 0 ? <g key={i} opacity={g}><line x1={x} y1={y} x2={x2} y2={y2} stroke={BLUE} strokeWidth={2} opacity={0.6} /><circle cx={x} cy={y} r={8} fill={CYAN} /></g> : null;
        })}
        <line x1={ax} y1={ay} x2={bx} y2={by} stroke={CYAN} strokeWidth={5} strokeDasharray={`${700 * ease(t, a + 0.3, 0.8)} 700`} />
        {[[ax, ay, 'UCLA'], [bx, by, 'STANFORD RESEARCH INSTITUTE']].map(([x, y, n]) => (
          <g key={n} transform={`translate(${x},${y}) scale(1.4)`}>
            <rect x={-60} y={-45} width={120} height={80} rx={8} fill="#141E2C" stroke={CYAN} strokeWidth={4} />
            <rect x={-44} y={-32} width={88} height={48} rx={4} fill="#0B2234" />
            <text y={n === 'UCLA' ? 80 : -62} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={26}>{n}</text>
          </g>
        ))}
        {p > 0 && p < 1 ? <circle cx={lerp(ax, bx, p)} cy={lerp(ay, by, p)} r={14} fill={AMBER} /> : null}
      </svg>
      <Tag t={t} a={a + 0.3}>CALIFORNIA · 1969 · ARPANET</Tag>
    </Scene>
  );
}
function S8({t, at, a, b}) {  // 1991, the first website at CERN
  const k = ease(t, a + 0.2, 0.6);
  const lines = ['World Wide Web', 'The WorldWideWeb (W3) is a wide-area', 'hypermedia information retrieval', 'initiative aiming to give universal', 'access to a large universe of documents.'];
  const shown = clamp01((t - at(8, 'website')) / 2.2) * lines.length;
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <div style={{position: 'absolute', left: 360, top: 120, width: 1200, height: 660, opacity: k, transform: `scale(${0.92 + 0.08 * k})`,
        background: '#F2F2F2', borderRadius: 14, overflow: 'hidden', boxShadow: '0 30px 90px #000'}}>
        <div style={{height: 64, background: '#C9CED6', display: 'flex', alignItems: 'center', padding: '0 24px', gap: 12}}>
          {[RED, AMBER, '#3CCB5A'].map((c) => <div key={c} style={{width: 18, height: 18, borderRadius: 9, background: c}} />)}
          <div style={{marginLeft: 20, flex: 1, height: 38, background: WHITE, borderRadius: 8, fontFamily: SMALL, fontSize: 24, display: 'flex', alignItems: 'center', padding: '0 16px', color: '#333'}}>http://info.cern.ch</div>
        </div>
        <div style={{padding: '40px 60px', fontFamily: 'Georgia, serif', color: '#111'}}>
          {lines.map((l, i) => (shown > i ? <div key={i} style={{fontSize: i ? 34 : 64, fontWeight: i ? 400 : 700, marginBottom: i ? 8 : 26, color: i ? '#222' : '#000'}}>{l}</div> : null))}
        </div>
      </div>
      <Tag t={t} a={a + 0.3}>CERN · 1991</Tag>
      <div style={{position: 'absolute', right: 22, top: 18, fontFamily: SMALL, fontSize: 19, color: '#ffffffa0'}}>The first website's opening words (CERN)</div>
    </Scene>
  );
}
function S9({t, at, a, b}) {  // servers: offices and closets, then shared buildings with air conditioning and backup power
  const shared = at(9, 'renting') - 0.2, gen = at(9, 'backup') - 0.3;
  return (
    <Scene t={t} a={a} b={b}>
      {t < shared ? <Slides t={t} a={a} b={shared} pics={[
        {src: 'fs/dc/server-room.jpg', credit: CC('Carl Lender')},
        {src: 'fs/dc/server-room.jpg', zoom: [1.8, 1.65], origin: '75% 35%', credit: CC('Carl Lender')}]} />
        : t < gen ? <Slides t={t} a={shared} b={gen} pics={[
          {src: 'fs/dc/centaur-server-room.jpg', credit: CC('VIA Gallery')},
          {src: 'fs/dc/centaur-server-room.jpg', zoom: [1.7, 1.55], origin: '35% 50%', credit: CC('VIA Gallery')}]} />
        : <Slides t={t} a={gen} b={b} pics={[
          {src: 'fs/dc/backup-generator.jpg', credit: CC('Jemimus')},
          {src: 'fs/dc/backup-generator.jpg', zoom: [1.7, 1.55], origin: '45% 60%', credit: CC('Jemimus')}]} />}
      <Tag t={t} a={a + 0.2} until={shared - 0.2}>A SERVER ROOM</Tag>
      <Tag t={t} a={shared + 0.2} until={gen - 0.2}>SHARED SERVER BUILDINGS</Tag>
      <Tag t={t} a={gen + 0.2}>BACKUP POWER</Tag>
    </Scene>
  );
}
function S10({t, a, b}) {  // Google's homemade servers
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={b} pics={[
        {src: 'fs/dc/google-corkboard.jpg', credit: CC('Marcin Wichary')},
        {src: 'fs/dc/google-first-server-pitti.jpg', pos: '50% 40%', credit: CC('Erik Pitti')},
        {src: 'fs/dc/google-first-server.jpg', pos: '50% 35%', credit: CC('Steve Jurvetson')},
        {src: 'fs/dc/google-corkboard.jpg', zoom: [1.9, 1.75], origin: '40% 45%', credit: CC('Marcin Wichary')}]} />
      <Tag t={t} a={a + 0.3}>GOOGLE'S EARLY SERVERS · LATE 1990s</Tag>
    </Scene>
  );
}
function S11({t, at, a, b, fps}) {  // 2006: The Dalles, Oregon, by the Columbia River's hydro power
  const k = ease(t, a, 0.8);
  const dam = ease(t, at(11, 'hydroelectric') - 0.2, 0.6);
  const flow = clamp01((t - at(11, 'hydroelectric')) / 1.2);
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.25} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {/* the Columbia River, drawn on, and the town by it */}
        <path d="M 0 520 C 300 470 520 600 760 540 S 1200 430 1440 500 S 1760 560 1920 520" fill="none" stroke={BLUE} strokeWidth={46} strokeLinecap="round"
          strokeDasharray={`${2400 * k} 2400`} opacity={0.85} />
        <text x={1500} y={620} fill={BLUE} fontFamily={SMALL} fontWeight={800} fontSize={26} letterSpacing={3} opacity={k}>COLUMBIA RIVER</text>
        {/* the dam */}
        <g transform="translate(560,545)" opacity={dam}>
          <rect x={-22} y={-90} width={44} height={180} rx={6} fill="#8FA3B8" />
          <text y={-110} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={28}>HYDRO DAM</text>
        </g>
        {/* the data center */}
        <g transform="translate(1100,300)" opacity={ease(t, at(11, 'Google') - 0.2, 0.6)}>
          <rect x={-170} y={-70} width={340} height={140} rx={10} fill="#1B2838" stroke={CYAN} strokeWidth={4} />
          {[-120, -60, 0, 60, 120].map((x) => <rect key={x} x={x - 20} y={-40} width={40} height={80} rx={4} fill="#0B1522" stroke="#2D4560" />)}
          <text y={-100} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={32}>THE DALLES, OREGON</text>
        </g>
        {/* power flowing from the dam to the building */}
        {flow > 0 ? Array.from({length: 6}, (_, i) => {
          const q = ((t * 0.9 + i / 6) % 1);
          return <circle key={i} cx={lerp(580, 1100, q)} cy={lerp(470, 380, q) - Math.sin(q * Math.PI) * 60} r={9} fill={AMBER} opacity={flow} />;
        }) : null}
      </svg>
      <Tag t={t} a={a + 0.3}>2006</Tag>
    </Scene>
  );
}
function S12({t, at, a, b, fps}) {  // Amazon rents computers by the hour: the cloud
  const c = ease(t, at(12, 'cloud') - 0.3, 0.8);
  const rent = at(12, 'Anyone') - 0.2;
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {Array.from({length: 7}, (_, i) => <Rack key={i} x={420 + i * 160} y={430} w={110} h={300} t={t} seed={i + 3} />)}
        {/* users around the world plugging in */}
        {Array.from({length: 10}, (_, i) => {
          const k = clamp01((t - rent - i * 0.18) / 0.5);
          const x = 160 + (i % 5) * 400, y = i < 5 ? 150 : 820;
          return k > 0 ? <g key={i} opacity={k}><circle cx={x} cy={y} r={26} fill="#22303F" stroke={CYAN} strokeWidth={3} />
            <line x1={x} y1={y + (i < 5 ? 26 : -26)} x2={960} y2={580} stroke={CYAN} strokeWidth={2} strokeDasharray="8 10" strokeDashoffset={-t * 60} opacity={0.6} /></g> : null;
        })}
        <g opacity={c} transform={`translate(960,330) scale(${0.8 + 0.2 * c})`}>
          <path d="M -260 60 C -330 60 -340 -40 -270 -55 C -270 -140 -150 -170 -100 -110 C -60 -200 90 -200 120 -110 C 200 -160 300 -90 270 -20 C 340 -10 340 70 260 70 Z" fill="rgba(95,227,255,0.12)" stroke={CYAN} strokeWidth={6} />
          <text y={20} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={64}>THE CLOUD</text>
        </g>
      </svg>
      <Tag t={t} a={a + 0.3}>AMAZON · 2006</Tag>
    </Scene>
  );
}
function S13({t, a, b}) {  // Your photos, your emails, your videos moved into these buildings
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={b} pics={[V('hdd-spinning-1', 0), V('hard-drive-insert-1', 2)]} />
      {Array.from({length: 18}, (_, i) => {
        const s = a + 0.2 + i * 0.22;
        const q = clamp01((t - s) / 1.4);
        if (q <= 0 || q >= 1) return null;
        const x0 = rnd(i) < 0.5 ? -80 : W + 80, y0 = 120 + rnd(i + 9) * 650;
        const x = lerp(x0, 960, Easing.in(Easing.cubic)(q)), y = lerp(y0, 470, q);
        return <svg key={i} width={120} height={120} viewBox="-60 -60 120 120" style={{position: 'absolute', left: x - 60, top: y - 60, transform: `scale(${1.2 - q})`, opacity: 1 - q * 0.6}}><Icon kind={i % 4} /></svg>;
      })}
    </Scene>
  );
}
function Icon({kind}) {   // photo, email, video, music: white on a blue tile
  return (
    <g>
      <rect x={-52} y={-52} width={104} height={104} rx={22} fill={['#2D7FF9', '#F0A030', '#E8455A', '#7B5CF5'][kind]} stroke={WHITE} strokeWidth={4} />
      {kind === 0 ? <g fill="none" stroke={WHITE} strokeWidth={6}><rect x={-30} y={-22} width={60} height={44} rx={6} /><path d="M -26 18 L -6 -4 L 8 10 L 16 2 L 28 16" /><circle cx={14} cy={-10} r={5} fill={WHITE} /></g> : null}
      {kind === 1 ? <g fill="none" stroke={WHITE} strokeWidth={6}><rect x={-32} y={-22} width={64} height={44} rx={5} /><path d="M -32 -20 L 0 6 L 32 -20" /></g> : null}
      {kind === 2 ? <path d="M -16 -26 L 28 0 L -16 26 Z" fill={WHITE} /> : null}
      {kind === 3 ? <g fill={WHITE}><circle cx={-14} cy={20} r={11} /><circle cx={20} cy={14} r={11} /><path d="M -5 20 L -5 -26 L 29 -32 L 29 14 L 23 14 L 23 -22 L 1 -18 L 1 20 Z" /></g> : null}
    </g>
  );
}
function S14({t, at, a, b, fps}) {  // ChatGPT, November 2022; ~100 million monthly users two months later
  const cnt = clamp01((t - at(14, 'hundred') + 1.2) / 1.6);
  const n = Math.round(100 * Easing.out(Easing.cubic)(cnt));
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Phone x={600} y={455} s={1.3}>
          <text x={0} y={-250} textAnchor="middle" fill={GREY} fontFamily={SMALL} fontSize={20} fontWeight={700}>CHATGPT · NOV 2022</text>
          <Bubble x={135} y={-200} w={250} text={'Write me a poem|about the sea'} k={ease(t, a + 0.3, 0.4)} me />
          <Bubble x={-135} y={-100} w={270} text={'The sea is wide,|the sea is deep...'} k={ease(t, a + 1.3, 0.4)} />
        </Phone>
        <g transform="translate(1320,420)" opacity={ease(t, at(14, 'About') - 0.3, 0.5)}>
          <text textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={170}>~{n}M</text>
          <text y={70} textAnchor="middle" fill={GREY} fontFamily={SMALL} fontWeight={800} fontSize={30} letterSpacing={2}>MONTHLY USERS</text>
          <text y={118} textAnchor="middle" fill={AMBER} fontFamily={SMALL} fontWeight={800} fontSize={30} letterSpacing={2}>ABOUT 2 MONTHS IN (ESTIMATE)</text>
        </g>
      </svg>
    </Scene>
  );
}
function S15({t, at, a, b}) {  // AI needs far more computing... the race to build bigger data centers
  const race = at(15, 'race') - 0.2;
  if (t >= race + 1.6) {
    return (
      <Scene t={t} a={a} b={b}>
        <Slides t={t} a={race + 1.6} b={b} each={2.2} pics={[V('construction-cranes-1', 0), V('dc-aerial-1', 6), V('construction-site-aerial-1', 0)]} />
        <Tag t={t} a={race + 1.8}>THE RACE TO BUILD</Tag>
      </Scene>
    );
  }
  const z = 1 + 0.25 * clamp01((t - a) / (race + 1.6 - a));
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(960,480) scale(${z}) translate(-960,-480)`}>
          {Array.from({length: 14}, (_, i) => {
            const k = i < 3 ? 1 : clamp01((t - a - 0.6 - (i - 3) * 0.12) / 0.3);
            const x = 960 + (i - 6.5) * 128;
            return k > 0 ? <g key={i} opacity={k} transform={`translate(0,${(1 - k) * 60})`}><Rack x={x - 50} y={300} w={100} h={360} t={t} seed={i + 11} /></g> : null;
          })}
          <line x1={120} y1={680} x2={1800} y2={680} stroke="#2A3A50" strokeWidth={4} />
        </g>
      </svg>
    </Scene>
  );
}
function S16({t, a, b}) {  // But what is actually inside one of these buildings?
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={b} each={2.4} pics={[V('hall-walk-2', 0)]} />
    </Scene>
  );
}

const SCENES = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16];
export const DcHistory1 = ({lines = [], words = [], seconds = 151}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const at = makeAt(lines);
  const T = (i) => (lines[i] ? lines[i].t0 - 0.25 : seconds);
  return (
    <AbsoluteFill style={{background: BG}}>
      {SCENES.map((C, i) => {
        const a = i ? T(i) : 0, b = i < SCENES.length - 1 ? T(i + 1) : seconds + 1;
        if (lines[i] && lines[i].skip) return null;   // v3: a line cut from the film (Bassel 12-13: a shorter history)
        return t >= a - XF && t < b + XF ? <C key={i} t={t} at={at} fps={fps} a={a} b={b} /> : null;
      })}
      {/* no fade at the end: Bassel 11:40, the four chapters are one continuous film */}
    </AbsoluteFill>
  );
};

// shared with the later chapters (one continuous film, one look)
export {Grid, Photo, Film, Slides, Tag, Chip, Scene, Rack, Credit, makeAt, ease, inout, pop, clamp01, lerp, rnd, CC, ORNL, W, H, BG, BLUE, CYAN, AMBER, WHITE, GREY, RED, BIG, SMALL, CL, XF};
