// Bassel 2026-12-27: nuclear energy, part 1 of 3 (wide). The look of his Starship Short (paper, ink, one orange accent, caption chip) without any
// dots, grids or dashes. Real film wherever it exists; a drawing only where it explains something; every shot stays at least 4 s.
// Every frame is a pure function of the frame number; every move hangs on a spoken word: c(line, 'word', nth).
import React from 'react';
import {AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {geoMercator, geoNaturalEarth1, geoPath} from 'd3-geo';
import geo from './geo.json';

const FH = delayRender('font');
new FontFace('Bebas Neue', `url(${staticFile('nuc/bebas.ttf')})`).load().then((x) => { document.fonts.add(x); continueRender(FH); });
const OR = '#FF4A12', INK = '#1A1918', PAPER = '#F6F2E7', BG = '#D9D1BF', BL = '#2F6FB5', SAND = '#C9BFA9', SEA = '#B9CEDD', F1 = 'Bebas Neue';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const io = Easing.inOut(Easing.cubic), out = Easing.out(Easing.cubic), inn = Easing.in(Easing.quad), back = Easing.out(Easing.back(1.4)), lin = (u) => u;
const L = (t, a, b, x, y, e = io) => x + (y - x) * e(cl((t - a) / Math.max(0.001, b - a)));
const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const tok = (w) => w.toLowerCase().replace(/[^a-z0-9]/g, '');
const Txt = ({x, y, s = 60, a = 'middle', f = INK, o = 1, children, ls = 1}) => <text x={x} y={y} fontFamily={F1} fontSize={s} textAnchor={a} fill={f} opacity={o} letterSpacing={ls}>{children}</text>;
function Chip({x, y, text, t, on, off = 1e9, s = 54, bg = PAPER, fg = INK, a = 'middle'}) {
  if (t < on || t > off) return null;
  const w = text.length * s * 0.418 + s * 0.8, h = s * 1.26, k = back(cl((t - on) / 0.3)), dx = a === 'start' ? w / 2 : a === 'end' ? -w / 2 : 0;
  return <g transform={`translate(${x + dx} ${y}) scale(${k})`} opacity={L(t, off - 0.2, off, 1, 0)}><rect x={-w / 2} y={-h / 2} width={w} height={h} fill={bg} stroke={INK} strokeWidth={bg === PAPER ? 4 : 0} /><Txt x={0} y={s * 0.36} s={s} f={fg}>{text}</Txt></g>;
}
const FX = 200, FY = 44, FW = 1520, FHH = 855;
function Film({src, a, b, z = [1.02, 1.07], pos = '50% 50%', label, keep}) {
  const f = useCurrentFrame(), t = f / 30, d = b - a, k = z[0] + (z[1] - z[0]) * (t / d), i = out(cl(t / 0.3)) * (keep ? 1 : L(t, d, d + 0.35, 1, 0));
  const st = {width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${k})`, transformOrigin: pos};
  return <div style={{position: 'absolute', left: FX, top: FY, width: FW, height: FHH, overflow: 'hidden', border: `7px solid ${PAPER}`, outline: `3px solid ${INK}`, background: INK, boxSizing: 'border-box', opacity: i}}>
    {src.endsWith('.mp4') ? <OffthreadVideo src={staticFile(`nuc/${src}`)} muted style={st} /> : <Img src={staticFile(`nuc/${src}`)} style={st} />}
    {label ? <div style={{position: 'absolute', left: 0, bottom: 0, background: PAPER, color: INK, fontFamily: F1, fontSize: 30, padding: '6px 18px 0', letterSpacing: 1}}>{label}</div> : null}</div>;
}
// ---------- shared drawings
const lumps = Array.from({length: 66}, (_, i) => { const row = Math.floor((-1 + Math.sqrt(1 + 8 * i)) / 2), q = i - row * (row + 1) / 2; return {row, q, r: 38 + rnd(i) * 14, a: Math.floor(rnd(i + 90) * 360), sh: rnd(i + 300)}; });
const Lump = ({x, y, r, a, sh}) => {
  const p = Array.from({length: 7}, (_, k) => { const u = (k / 7) * Math.PI * 2, q = r * (0.82 + 0.3 * rnd(k * 7 + a)); return [Math.cos(u) * q, Math.sin(u) * q * 0.86]; }), s = (z) => z.map((v) => v.map((n) => n.toFixed(1)).join(',')).join(' '), m = [r * 0.12, -r * 0.1];
  return <g transform={`translate(${x} ${y})`}><polygon points={s(p)} fill={sh > 0.5 ? '#2B2927' : '#22201F'} stroke="#0F0E0E" strokeWidth={3} /><polygon points={s([p[4], p[5], p[6], m])} fill="#4A4744" /><polygon points={s([p[6], p[0], m])} fill="#38352F" /></g>;
};
const Pellet = ({x, y, k = 1}) => <g transform={`translate(${x} ${y}) scale(${k})`}><path d="M-70 -80 V84 A70 24 0 0 0 70 84 V-80 Z" fill="url(#pel)" stroke={INK} strokeWidth={5} /><ellipse cx={0} cy={-80} rx={70} ry={24} fill="#77726B" stroke={INK} strokeWidth={5} /><ellipse cx={0} cy={-80} rx={40} ry={12} fill="#5D5852" /></g>;
const Tower = ({x, y, k = 1, f = INK, st = PAPER}) => <g transform={`translate(${x} ${y}) scale(${k})`}><path d="M-90 0 C-62 -70 -52 -130 -62 -200 L62 -200 C52 -130 62 -70 90 0 Z" fill={f} stroke={st} strokeWidth={9} /><ellipse cx={0} cy={-200} rx={62} ry={12} fill={st} /></g>;
const Ball = ({x, y, r, n}) => <circle cx={x} cy={y} r={Math.max(0, r)} fill={n ? 'url(#neu)' : 'url(#pro)'} stroke={INK} strokeWidth={Math.max(1.2, r * 0.09)} />;
// a nucleus: balls packed in a disc (sunflower), drawn outside-in
const pack = (n, R) => Array.from({length: n}, (_, i) => { const r = R * Math.sqrt((i + 0.5) / n), u = i * 2.39996; return [Math.cos(u) * r, Math.sin(u) * r, rnd(i + 5) > 0.4]; }).reverse();
const N46 = pack(46, 118), N22 = pack(22, 80);
const Nuc = ({x, y, k = 1, set = N46, r = 25, sx = 1, sy = 1}) => <g transform={`translate(${x} ${y}) scale(${k * sx} ${k * sy})`}>{set.map(([a, b, n], i) => <Ball key={i} x={a} y={b} r={r} n={n} />)}</g>;
const Burst = ({x, y, r, o}) => <circle cx={x} cy={y} r={Math.max(1, r)} fill="url(#heat)" opacity={o} />;
// arrowheads travelling along a pipe
function Flow({pts, t, v = 150, gap = 150, f, s = 15}) {
  const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])), tot = seg.reduce((a, b) => a + b, 0), n = Math.floor(tot / gap), g = tot / n;
  return <g>{Array.from({length: n}, (_, i) => { let d = (i * g + t * v) % tot, k = 0; while (d > seg[k] && k < seg.length - 1) { d -= seg[k]; k++; } const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], u = d / seg[k];
    return <path key={i} d={`M${s} 0 L${-s * 0.7} ${s * 0.8} L${-s * 0.25} 0 L${-s * 0.7} ${-s * 0.8} Z`} transform={`translate(${x0 + (x1 - x0) * u} ${y0 + (y1 - y0) * u}) rotate(${Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI})`} fill={f} />; })}</g>;
}
const Pipe = ({pts, f, w = 42}) => <g><polyline points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={w + 14} strokeLinejoin="round" /><polyline points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke={f} strokeWidth={w} strokeLinejoin="round" /></g>;
// ---------- maps (Natural Earth, public domain), each path made once
const feats = geo.world.features;
const mapOf = (proj) => { const gp = geoPath(proj); return {proj, paths: feats.map((x) => [x.properties.a3 || x.id, gp(x)]).filter((x) => x[1])}; };
const cen = (c, s, x = 960, y = 450) => geoMercator().center(c).scale(s).translate([x, y]).clipExtent([[-60, -60], [1980, 1140]]).precision(0.4);
const JP = mapOf(cen([140.2, 38], 3600, 860, 450)), ME = mapOf(cen([33, 27], 1500)), FR = mapOf(cen([2.4, 46.5], 3650, 620, 450)), EU = mapOf(cen([17, 54], 1300)), WO = mapOf(geoNaturalEarth1().scale(345).translate([930, 560]).precision(0.4));
const Land = ({m, fill, sw = 2.5}) => <g><rect x={0} y={0} width={1920} height={925} fill={SEA} /><g clipPath="url(#top)">{m.paths.map(([a, d], i) => <path key={i} d={d} fill={(fill && fill(a)) || PAPER} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />)}</g></g>;
const Pin = ({x, y, t, on, text, side = 'start', s = 58}) => t < on ? null : <g><circle cx={x} cy={y} r={15 * back(cl((t - on) / 0.3))} fill={OR} stroke={INK} strokeWidth={4} /><Chip x={x + (side === 'start' ? 34 : -34)} y={y} a={side} text={text} t={t} on={on + 0.08} s={s} bg={INK} fg="#fff" /></g>;
const SITES = [[2.1, 51.0], [4.76, 44.6], [4.73, 44.25], [5.27, 45.8], [2.52, 47.75], [-0.69, 45.25], [0.17, 47.2], [1.58, 47.7], [7.56, 47.9], [0.63, 49.85], [-1.88, 49.5], [4.75, 45.4], [6.2, 49.4], [2.87, 47.45], [3.5, 48.5], [0.85, 44.1], [1.2, 50.0], [4.8, 50.05], [0.65, 46.45]];
const ARAB = 'SAU KWT IRQ ARE QAT BHR DZA LBY EGY SYR'.split(' ');

const Defs = () => <defs>
  <clipPath id="top"><rect x={0} y={0} width={1920} height={925} /></clipPath>
  <linearGradient id="pel"><stop offset="0" stopColor="#3B3733" /><stop offset="0.35" stopColor="#8D877F" /><stop offset="1" stopColor="#2A2724" /></linearGradient>
  <linearGradient id="skin"><stop offset="0" stopColor="#D9996F" /><stop offset="0.4" stopColor="#F0BC95" /><stop offset="1" stopColor="#C98559" /></linearGradient>
  <radialGradient id="pro" cx="0.35" cy="0.3"><stop offset="0" stopColor="#FF9A75" /><stop offset="0.6" stopColor={OR} /><stop offset="1" stopColor="#B9320A" /></radialGradient>
  <radialGradient id="neu" cx="0.35" cy="0.3"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.6" stopColor="#D9D2C2" /><stop offset="1" stopColor="#9B9383" /></radialGradient>
  <radialGradient id="heat"><stop offset="0" stopColor="#FFE9B0" /><stop offset="0.4" stopColor="#FFB03A" stopOpacity="0.85" /><stop offset="1" stopColor={OR} stopOpacity="0" /></radialGradient>
  <radialGradient id="dust"><stop offset="0" stopColor={OR} stopOpacity="0.95" /><stop offset="0.55" stopColor={OR} stopOpacity="0.55" /><stop offset="1" stopColor={OR} stopOpacity="0" /></radialGradient>
  <linearGradient id="hotw" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#FF9A5C" /><stop offset="1" stopColor="#FF5A24" /></linearGradient>
  <linearGradient id="met"><stop offset="0" stopColor="#8E887C" /><stop offset="0.35" stopColor="#E4DECF" /><stop offset="1" stopColor="#7C766B" /></linearGradient>
</defs>;

export const NuclearP1 = (p) => {
  const f = useCurrentFrame(), t = f / 30, S = p.lines, G = Object.fromEntries(S.map((x) => [x.id, x]));
  const c = (l, w, n = 0) => { let k = 0; for (const x of G[l].words) if (tok(x[0]).startsWith(w)) { if (k === n) return x[1]; k++; } throw new Error(`no word ${l} ${w} ${n}`); };
  const t0 = (l) => G[l].words[0][1] - 0.12;
  const art = [], over = [], add = (a, b, fn) => { if (t >= a && t < b + 0.35) art.push(<g key={a} opacity={(a < 0.1 ? 1 : L(t, a, a + 0.3, 0, 1)) * L(t, b, b + 0.35, 1, 0)}>{fn()}</g>); };

  // B fire -> hot water -> steam -> turbine, and round again
  add(t0('B'), t0('C'), () => {
    const fi = c('B', 'combustion') - 0.1, he = c('B', 'heat') - 0.1, wa = c('B', 'pressurized') - 0.1, st = c('B', 'pressurized', 1) - 0.1, tu = c('B', 'turns') - 0.1, cy = c('B', 'simple') - 0.2, pop = (on) => back(cl((t - on) / 0.35)), spin = t > tu ? (t - tu) * 200 : 0;
    const fl = (k, h, w) => { const q = 1 + 0.05 * Math.sin(t * 11 + k); return `M0 0 C${-w} 0 ${-w * 1.15} ${-h * 0.42} ${-w * 0.35} ${-h * 0.62} C${-w * 0.3} ${-h * 0.45} ${-w * 0.1} ${-h * 0.5} ${w * 0.05 * k} ${-h * q} C${w * 0.35} ${-h * 0.7} ${w * 1.15} ${-h * 0.45} ${w} ${-h * 0.2} C${w * 0.85} ${-h * 0.02} ${w * 0.4} 0 0 0 Z`; };
    const arrow = (x, on, col) => t < on ? null : <g transform={`translate(${x} 430)`} opacity={L(t, on, on + 0.3, 0, 1)}><path d={`M-60 -14 H${L(t, on, on + 0.35, -40, 22)} V-40 L70 0 L22 40 V14 H-60 Z`} fill={col} stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>;
    const loop = [[1640, 590], [1640, 790], [740, 790], [740, 590]];
    return <g>{t > cy ? <g opacity={L(t, cy, cy + 0.4, 0, 1)}><Pipe pts={loop} f={BL} w={34} /><Flow pts={loop} t={t} v={260} f="#fff" /></g> : null}
      <g transform={`translate(290 560) scale(${pop(fi)})`}><Burst x={0} y={-120} r={t > he ? L(t, he, he + 0.5, 150, 260, out) : 150} o={t > he ? 0.95 : 0.4} /><path d={fl(1, 290, 118)} fill={OR} stroke={INK} strokeWidth={7} strokeLinejoin="round" /><path d={fl(2, 165, 66)} fill="#FFC24A" /></g>
      {arrow(515, wa - 0.2, OR)}<g transform={`translate(740 430) scale(${pop(wa)})`}><rect x={-125} y={-150} width={250} height={310} rx={56} fill="url(#met)" stroke={INK} strokeWidth={8} /><rect x={-92} y={-112} width={184} height={236} rx={34} fill="#CFE1F0" stroke={INK} strokeWidth={4} /><path d={`M-92 -40 Q-46 ${-52 + 8 * Math.sin(t * 5)} 0 -40 T92 -40 V90 Q92 124 58 124 H-58 Q-92 124 -92 90 Z`} fill="#FF7A45" />{Array.from({length: 9}, (_, i) => { const u = (t * (0.5 + rnd(i) * 0.4) + rnd(i + 30)) % 1; return <circle key={i} cx={-70 + i * 17.5} cy={112 - u * 145} r={5 + rnd(i + 9) * 7} fill="#FFD9C4" opacity={Math.sin(u * Math.PI)} />; })}</g>
      {arrow(965, st - 0.2, PAPER)}<g transform={`translate(1190 430) scale(${pop(st)})`}>{[[-62, 30, 62], [60, 34, 66], [0, 46, 74], [-34, -34, 66], [42, -30, 60], [4, -78, 48]].map(([x, y, q], i) => <circle key={i} cx={x + 5 * Math.sin(t * 3 + i)} cy={y + 5 * Math.cos(t * 2.6 + i)} r={q + 7} fill={INK} />)}{[[-62, 30, 62], [60, 34, 66], [0, 46, 74], [-34, -34, 66], [42, -30, 60], [4, -78, 48]].map(([x, y, q], i) => <circle key={i} cx={x + 5 * Math.sin(t * 3 + i)} cy={y + 5 * Math.cos(t * 2.6 + i)} r={q} fill={i % 2 ? '#FFFFFF' : '#F1F5F7'} />)}</g>
      {arrow(1415, tu - 0.2, PAPER)}<g transform={`translate(1640 430) scale(${pop(tu)})`}><circle r={150} fill="url(#met)" stroke={INK} strokeWidth={8} /><g>{Array.from({length: 10}, (_, i) => <path key={i} d="M0 0 L22 -128 L-22 -128 Z" transform={`rotate(${i * 36 + spin})`} fill={i % 2 ? OR : INK} />)}</g><circle r={28} fill={PAPER} stroke={INK} strokeWidth={6} /></g>
      <Chip x={290} y={640} text="COMBUSTION" t={t} on={fi} off={he} s={60} bg={INK} fg="#fff" /><Chip x={290} y={640} text="HEAT" t={t} on={he} s={72} bg={OR} fg="#fff" /><Chip x={740} y={210} text="HOT WATER" t={t} on={wa} s={60} bg={INK} fg="#fff" /><Chip x={1190} y={210} text="STEAM" t={t} on={st} s={60} bg={INK} fg="#fff" /><Chip x={1640} y={210} text="TURBINE" t={t} on={tu} s={60} bg={INK} fg="#fff" /><Chip x={1190} y={790} text="SUCH A SIMPLE CYCLE" t={t} on={cy} s={72} /></g>;
  });
  // 0 the pellet and the ton of coal
  add(t0(0), t0(1), () => {
    const e = c(0, 'holds'), w = c(0, 'as') - 0.1, px = L(t, e - 0.4, e + 0.4, 960, 520);
    return <g><g transform={`translate(${px} 0)`}><path d="M-170 925 V560 C-170 395 -110 330 0 330 C110 330 170 395 170 560 V925 Z" fill="url(#skin)" stroke={INK} strokeWidth={7} /><path d="M-104 520 V440 C-104 366 -58 352 0 352 C58 352 104 366 104 440 V520 C104 566 60 580 0 580 C-60 580 -104 566 -104 520 Z" fill="#F9DDCB" stroke="#B87650" strokeWidth={5} /><path d="M-98 526 C-70 498 70 498 98 526 C84 560 50 572 0 572 C-50 572 -84 560 -98 526 Z" fill="#FFF3EA" opacity={0.75} /><path d="M-110 770 Q0 808 110 770 M-124 796 Q0 838 124 796 M-104 824 Q0 860 104 824" stroke="#B87650" strokeWidth={5} fill="none" opacity={0.8} /><Pellet x={0} y={L(t, c(0, 'little') - 0.35, c(0, 'little') + 0.1, -260, 262, inn)} k={1.02} /></g>
      <Chip x={px} y={76} text="URANIUM FUEL PELLET" t={t} on={c(0, 'little') + 0.1} s={62} bg={OR} fg="#fff" />
      <Txt x={920} y={590} s={260} f={OR} o={L(t, c(0, 'energy'), c(0, 'energy') + 0.3, 0, 1)}>=</Txt>
      {t > w ? lumps.slice().reverse().map((u, i) => { const n = 10, x = 1400 + (u.q - u.row / 2) * 70, y = 865 - (n - u.row) * 58, d = w + (n - u.row) * 0.16 + rnd(i) * 0.2; return t < d ? null : <Lump key={i} {...u} x={x} y={L(t, d, d + 0.4, y - 900, y, inn)} />; }) : null}
      <Chip x={1400} y={150} text="1 TON OF COAL" t={t} on={c(0, 'ton')} s={74} bg={INK} fg="#fff" /></g>;
  });
  // 1-2 the share of the world's electricity: now, and thirty years ago
  const PIE = c(1, 'today') - 0.25;
  add(PIE, t0(3), () => {
    const th = c(1, 'which') - 0.15, mv = L(t, th, th + 0.8, 0, 1);
    const pie = (x, y, R, v, on, title, lab) => { const a = (v * 3.6 * L(t, on, on + 0.9, 0, 1)) * Math.PI / 180, ex = x + R * Math.sin(a), ey = y - R * Math.cos(a);
      return <g><circle cx={x} cy={y} r={R} fill={PAPER} stroke={INK} strokeWidth={8} /><path d={`M${x} ${y} L${x} ${y - R} A${R} ${R} 0 0 1 ${ex} ${ey} Z`} fill={OR} stroke={INK} strokeWidth={6} strokeLinejoin="round" /><Chip x={x} y={y + R * 0.45} text={title} t={t} on={on - 0.3} s={56} bg={INK} fg="#fff" /><Txt x={x + R * 0.86} y={y - R * 0.72} s={150} f={OR} a="start" o={L(t, on, on + 0.4, 0, 1)}>{lab(L(t, on, on + 0.9, 0, 1))}</Txt></g>; };
    return <g>{pie(960 + 420 * mv, 510, 330, 8.8, c(1, 'nine') - 0.2, 'TODAY', (u) => `${Math.round(9 * u)}%`)}{mv > 0.5 ? <g opacity={L(t, th + 0.4, th + 0.8, 0, 1)}>{pie(480, 510, 330, 17.4, c(1, 'half') + 0.1, 'MID 1990s', (u) => `${Math.round(17 * u)}%`)}</g> : null}
      <Txt x={960} y={92} s={62} o={L(t, PIE, PIE + 0.4, 0, 1)}>NUCLEAR'S SHARE OF THE WORLD'S ELECTRICITY</Txt></g>;
  });

  // 9 one atom splits, then the chain
  const BOMB = c(9, 'thats') - 0.1, ROD = c(10, 'in', 3) - 0.15;
  add(t0(9), BOMB, () => {
    const hit = c(9, 'splits') - 0.05, fly = c(9, 'hit') - 0.1, big = c(9, 'big'), hot = c(9, 'heat'), ne = c(9, 'throws'), go = c(9, 'which') - 0.1, z = L(t, go, go + 1.1, 1, 0.34), ox = L(t, go, go + 1.1, 960, 330), oy = L(t, go, go + 1.1, 460, 460);
    const wob = t < hit ? 1 + 0.05 * Math.sin(t * 9) * L(t, c(9, 'unstable') - 0.2, c(9, 'unstable') + 0.3, 0.2, 1) : 1, sq = t < hit ? L(t, hit - 0.5, hit, 1, 1.32) : 1, d = L(t, hit, hit + 0.9, 0, 250, out), nd = L(t, hit, ne + 0.8, 0, 480, out);
    const g2 = c(9, 'split', 1), g3 = c(9, 'then') - 0.1, dirs = [-32, 0, 32];
    return <g><g transform={`translate(${ox} ${oy}) scale(${z})`}>{t < hit ? <Nuc x={0} y={0} k={L(t, t0(9), t0(9) + 0.6, 0.4, 1, back) * L(t, big, big + 0.4, 1, 1.35)} sx={wob / sq} sy={(2 - wob) * sq} /> : <g><Burst x={0} y={0} r={L(t, hit, hit + 0.5, 60, 420, out)} o={L(t, hit + 0.3, hot + 2.4, 1, 0.35)} /><Nuc x={-30} y={-d} set={N22} k={1.25} /><Nuc x={-30} y={d} set={N22} k={1.25} /></g>}
        {t > fly && t < hit ? <Ball x={L(t, fly, hit, -960, -150, lin)} y={0} r={34} n /> : null}
        {t >= hit && t < go + 0.5 ? dirs.map((q) => <Ball key={q} x={Math.cos(q / 57.3) * nd + 40} y={Math.sin(q / 57.3) * nd * 1.1} r={34} n />) : null}</g>
      {t > go ? dirs.map((q, i) => {
        const x = 960, y = 460 + (i - 1) * 285, sp = g2 + i * 0.12, dd = L(t, sp, sp + 0.6, 0, 62, out), nx = L(t, go + 0.5, sp, 510, x - 60, lin), ny = L(t, go + 0.5, sp, 460 + (i - 1) * 95, y, lin);
        return <g key={q} opacity={L(t, go + 0.5, go + 0.9, 0, 1)}>{t < sp ? <g><Nuc x={x} y={y} k={0.5} /><Ball x={nx} y={ny} r={12} n /></g> : <g><Burst x={x} y={y} r={L(t, sp, sp + 0.4, 30, 150, out)} o={L(t, sp + 0.4, sp + 1.6, 1, 0.3)} /><Nuc x={x} y={y - dd} set={N22} k={0.5} /><Nuc x={x} y={y + dd} set={N22} k={0.5} />
          {[-1, 0, 1].map((w) => { const X = 1540, Y = y + w * 95, s3 = g3 + (i * 3 + w + 1) * 0.07, d3 = L(t, s3, s3 + 0.5, 0, 24, out);
            return <g key={w}>{t < s3 ? <g><g opacity={L(t, sp, sp + 0.4, 0, 1)}><Nuc x={X} y={Y} k={0.27} /></g><Ball x={L(t, sp, s3, x + 40, X - 34, lin)} y={L(t, sp, s3, y + w * 20, Y, lin)} r={10} n /></g>
              : <g><Burst x={X} y={Y} r={L(t, s3, s3 + 0.4, 15, 80, out)} o={L(t, s3 + 0.4, s3 + 1.6, 1, 0.3)} /><Nuc x={X} y={Y - d3} set={N22} k={0.24} /><Nuc x={X} y={Y + d3} set={N22} k={0.24} />{[-1, 0, 1].map((h) => <Ball key={h} x={X + 40 + L(t, s3, s3 + 2.4, 0, 420, out)} y={Y + h * L(t, s3, s3 + 2.4, 4, 60, out)} r={9} n />)}</g>}</g>; })}</g>}</g>;
      }) : null}
      <Chip x={960} y={800} text="URANIUM ATOM" t={t} on={c(9, 'uranium')} off={fly} s={66} bg={INK} fg="#fff" /><Chip x={420} y={640} text="NEUTRON" t={t} on={c(9, 'neutron') - 0.2} off={hit + 0.9} s={62} /><Chip x={560} y={460} text="HEAT" t={t} on={hot} off={go} s={92} bg={OR} fg="#fff" /><Chip x={1610} y={250} text="NEW NEUTRONS" t={t} on={ne} off={go} s={62} />
      </g>;
  });
  // 10 the bomb, then the reactor with its control rods
  add(BOMB, ROD, () => {
    const b = c(10, 'runs') - 0.1;
    return <g clipPath="url(#top)">{Array.from({length: 40}, (_, i) => { const u = i * 2.39996, r = 52 * Math.sqrt(i), x = 960 + Math.cos(u) * r * 2.4, y = 450 + Math.sin(u) * r * 1.15, s = b + Math.sqrt(i) * 0.12, d = L(t, s, s + 0.3, 0, 30, out); return t < s ? <Nuc key={i} x={x} y={y} k={0.3} /> : <g key={i}><Burst x={x} y={y} r={L(t, s, s + 0.4, 20, 170, out)} o={1} /><Nuc x={x} y={y - d} set={N22} k={0.24} /><Nuc x={x} y={y + d} set={N22} k={0.24} /></g>; })}
      <Burst x={960} y={450} r={L(t, b + 0.5, b + 1.9, 10, 1300, inn)} o={0.95} /><Chip x={960} y={450} text="CHAIN REACTION" t={t} on={c(9, 'chain')} off={c(10, 'bomb') - 0.1} s={96} bg={INK} fg="#fff" /><Chip x={960} y={450} text="A BOMB: ALL AT ONCE" t={t} on={c(10, 'instant') - 0.1} s={96} bg={INK} fg="#fff" /></g>;
  });
  add(ROD, t0(11), () => {
    const dn = c(10, 'control') - 0.1, dep = L(t, dn, dn + 1.6, 40, 430), st = c(10, 'steady') - 0.1, calm = L(t, dn + 0.8, dn + 2.2, 1, 0.42);
    return <g><rect x={460} y={130} width={1000} height={740} rx={90} fill="url(#met)" stroke={INK} strokeWidth={8} /><rect x={510} y={180} width={900} height={640} rx={50} fill="#BFD9EE" stroke={INK} strokeWidth={5} /><g opacity={0.35 + calm * 0.6}><ellipse cx={960} cy={540} rx={470} ry={320} fill="url(#heat)" /></g>
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={582 + i * 166} y={330} width={64} height={420} rx={10} fill="url(#hotw)" stroke={INK} strokeWidth={5} />)}
      {Array.from({length: 26}, (_, i) => { const lane = i % 4, x0 = 680 + lane * 166, v = 0.55 + rnd(i) * 0.5, u = (t * v + rnd(i + 40)) % 1, y = 360 + rnd(i + 9) * 360, x = x0 - 32 + 64 * u, blocked = y < 220 + dep && t > dn; return blocked ? (u < 0.4 ? <Ball key={i} x={x} y={y} r={13 * (1 - u / 0.4)} n /> : null) : <Ball key={i} x={x} y={y} r={13} n />; })}
      {[0, 1, 2, 3].map((i) => <g key={i}><rect x={667 + i * 166} y={60} width={26} height={170 + dep} rx={6} fill={INK} /><rect x={652 + i * 166} y={44} width={56} height={26} rx={6} fill={INK} /></g>)}
      <Chip x={440} y={90} text="CONTROL RODS" t={t} on={dn} s={64} bg={INK} fg="#fff" /><Chip x={1500} y={540} a="start" text="FUEL" t={t} on={ROD + 0.5} s={64} bg={OR} fg="#fff" /><Chip x={1500} y={680} a="start" text="STEADY HEAT" t={t} on={st} s={64} /></g>;
  });

  // 11 the plant: two loops of water
  add(t0(11), t0(12), () => {
    const w1 = c(11, 'water') - 0.3, pr = c(11, 'pressure') - 0.2, deg = c(11, '325') - 0.1, l2 = c(11, 'second') - 0.3, stm = c(11, 'steam') - 0.2, spin = c(11, 'spins') - 0.1, el = c(11, 'electricity') - 0.2, o2 = L(t, l2, l2 + 0.5, 0.13, 1), o3 = L(t, spin - 0.6, spin, 0.13, 1), ang = t > spin ? ((t - spin) ** 1.3) * 260 : 0, hw = t > w1 ? '#FF6A33' : SAND;
    const A = [[330, 330], [330, 230], [700, 230], [700, 400], [775, 400], [775, 590], [700, 590], [700, 740], [330, 740], [330, 640]], B = [[850, 460], [850, 260], [1210, 260], [1210, 430]], C = [[1210, 590], [1210, 740], [850, 740], [850, 600]];
    return <g><g opacity={o2}><Pipe pts={C} f={BL} /><Pipe pts={B} f={t > stm ? '#EAF1F6' : '#A9C6DF'} />{t > l2 ? <Flow pts={C} t={t} f="#fff" /> : null}{t > stm ? <Flow pts={B} t={t} v={260} f={BL} /> : null}
        <rect x={640} y={330} width={270} height={330} rx={50} fill="#CFE1F0" stroke={INK} strokeWidth={8} /><rect x={664} y={470} width={222} height={166} rx={26} fill={BL} opacity={0.85} /></g>
      <Pipe pts={A} f={hw} w={36} />{t > w1 ? <Flow pts={A} t={t} f="#fff" s={14} /> : null}
      <path d="M190 400 A140 150 0 0 1 470 400 V640 A140 90 0 0 1 190 640 Z" fill="url(#met)" stroke={INK} strokeWidth={8} /><path d="M222 420 A108 108 0 0 1 438 420 V630 A108 62 0 0 1 222 630 Z" fill="#FFB27F" stroke={INK} strokeWidth={4} />{[0, 1, 2, 3].map((i) => <rect key={i} x={250 + i * 44} y={440} width={26} height={200} rx={5} fill={OR} stroke={INK} strokeWidth={3} />)}<Burst x={330} y={540} r={190} o={0.4 + 0.12 * Math.sin(t * 3)} />
      <Chip x={330} y={850} text="REACTOR" t={t} on={t0(11) + 0.2} s={56} bg={INK} fg="#fff" />
      {t > stm ? [0, 1, 2].map((i) => { const u = (t * 0.7 + i / 3) % 1; return <path key={i} d={`M${822 + i * 26} ${470 - u * 100} q14 -18 0 -36 q-14 -18 0 -36`} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={Math.sin(u * Math.PI)} />; }) : null}
      <g opacity={o3}><path d="M1110 440 L1310 380 V640 L1110 580 Z" fill="url(#met)" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><rect x={1300} y={496} width={130} height={28} fill={INK} /><g transform="translate(1210 510)">{Array.from({length: 8}, (_, i) => <path key={i} d="M0 0 L14 -78 L-14 -78 Z" transform={`rotate(${i * 45 + ang})`} fill={i % 2 ? OR : INK} />)}<circle r={18} fill={PAPER} stroke={INK} strokeWidth={5} /></g><rect x={1420} y={425} width={170} height={170} rx={20} fill={PAPER} stroke={INK} strokeWidth={8} /><path d="M1518 445 L1476 518 H1504 L1490 578 L1536 500 H1508 Z" fill={OR} /></g>
      <g opacity={L(t, el - 0.5, el, 0.13, 1)}><path d="M1590 510 C1660 510 1650 640 1735 640 V560" fill="none" stroke={INK} strokeWidth={9} />{t > el ? <Burst x={1735} y={440} r={L(t, el, el + 0.4, 30, 180, out)} o={0.95} /> : null}<circle cx={1735} cy={440} r={86} fill={t > el ? '#FFE07A' : PAPER} stroke={INK} strokeWidth={8} /><path d="M1700 520 H1770 V572 H1700 Z" fill={INK} /><path d="M1712 455 L1724 420 L1735 455 L1746 420 L1758 455" fill="none" stroke={INK} strokeWidth={6} /></g>
      <Chip x={515} y={120} text="UNDER HUGE PRESSURE" t={t} on={pr} off={deg} s={64} /><Chip x={515} y={120} text="325 °C, AND STILL WATER" t={t} on={deg} off={l2 + 0.8} s={72} bg={OR} fg="#fff" /><Chip x={1030} y={130} text="STEAM" t={t} on={stm} s={66} /><Chip x={1210} y={850} text="TURBINE" t={t} on={spin} s={56} bg={INK} fg="#fff" /><Chip x={1690} y={850} text="ELECTRICITY" t={t} on={el} s={56} bg={OR} fg="#fff" /></g>;
  });

  // 13 the oil shock
  const Y73 = c(13, 'then') - 0.1;
  add(Y73, t0(14), () => {
    const war = c(13, 'war') - 0.1, ar = c(13, 'arab') - 0.1, cut = c(13, 'cut') - 0.05, pz = c(13, 'price') - 0.2, k = L(t, pz + 0.9, c(13, 'twelve'), 0, 1), q = (a) => ME.proj(a), pan = L(t, pz - 0.2, pz + 0.5, 900, 0, out), bar = 110 + 330 * k;
    return <g><Land m={ME} fill={(a) => (ARAB.includes(a) && t > ar ? (t > cut ? '#8A8276' : OR) : (a === 'EGY' || a === 'SYR' || a === 'ISR') && t > war && t < ar ? '#F3B08F' : PAPER)} />
      <Chip x={260} y={120} text="1973" t={t} on={c(13, '1973') - 0.1} s={140} bg={INK} fg="#fff" /><Chip x={q([35.2, 31.4])[0]} y={q([35.2, 31.4])[1] - 70} text="WAR" t={t} on={war} off={ar} s={96} bg={OR} fg="#fff" /><Chip x={q([26, 25])[0]} y={q([26, 25])[1]} text="OIL CUT OFF" t={t} on={cut} s={96} bg={INK} fg="#fff" />
      <g transform={`translate(${pan} 0)`}><rect x={1290} y={60} width={570} height={800} fill={PAPER} stroke={INK} strokeWidth={7} /><Txt x={1575} y={150} s={64}>ONE BARREL OF OIL</Txt><line x1={1340} x2={1810} y1={790} y2={790} stroke={INK} strokeWidth={7} /><rect x={1370} y={680} width={160} height={110} fill={SAND} stroke={INK} strokeWidth={6} /><Txt x={1450} y={660} s={90}>$3</Txt><rect x={1620} y={790 - bar} width={160} height={bar} fill={OR} stroke={INK} strokeWidth={6} /><Txt x={1700} y={770 - bar} s={110} f={OR}>{`$${Math.round(3 + 9 * k)}`}</Txt></g></g>;
  });
  // 14 France
  const FRA = c(14, 'made') - 0.1;
  const NEWR = c('D', 'preparing') - 0.45;
  add(FRA, NEWR, () => {
    const go = c(14, 'go') - 0.1, b = c(14, 'over') - 0.1, e = c(14, 'reactors') + 0.1, n = L(t, b, e, 0, 1, lin), dy = t0('D'), pc = L(t, c('D', 'around') - 0.1, c('D', 'percent'), 0, 70);
    return <g><Land m={FR} sw={4} fill={(a) => (a === 'FRA' ? '#F9C3A8' : PAPER)} />
      {SITES.map((s, i) => { const [x, y] = FR.proj(s), on = b + (e - b) * (i / SITES.length); return t < on ? null : <Tower key={i} x={x} y={y + 22} k={0.34 * back(cl((t - on) / 0.3))} f={OR} st={INK} />; })}
      <Chip x={1210} y={130} a="start" text="FRANCE" t={t} on={FRA + 0.15} s={120} bg={INK} fg="#fff" /><Chip x={1210} y={280} a="start" text="GO NUCLEAR. GO FAST." t={t} on={go} off={dy} s={66} />
      <g opacity={L(t, b, b + 0.3, 0, 1)}><rect x={1210} y={390} width={600} height={430} fill={PAPER} stroke={INK} strokeWidth={7} />{t < dy ? <g><Txt x={1510} y={650} s={280} f={OR}>{Math.round(56 * n)}</Txt><Txt x={1510} y={765} s={72}>REACTORS IN 15 YEARS</Txt></g> : <g><Txt x={1510} y={615} s={240} f={OR}>{`${Math.round(pc)}%`}</Txt><rect x={1250} y={650} width={520} height={46} fill={SAND} stroke={INK} strokeWidth={5} /><rect x={1250} y={650} width={5.2 * pc} height={46} fill={OR} stroke={INK} strokeWidth={5} /><Txt x={1510} y={780} s={62}>OF FRANCE'S ELECTRICITY</Txt></g>}</g>
      <Chip x={1210} y={280} a="start" text="TODAY" t={t} on={dy + 0.1} s={72} bg={OR} fg="#fff" /></g>;
  });
  // 15 three names, still hidden
  add(t0(15), t0(16), () => <g>{[['1979', 'last', 'three'], ['1986', 'most', 'names'], ['2011', 'all', 'changed']].map(([y, w, w2], i) => { const on = c(15, w) - 0.1, q = back(cl((t - c(15, w2) + 0.1) / 0.4)), k = back(cl((t - on) / 0.4)), x = 400 + i * 560; return t < on ? <g key={y}><rect x={x - 220} y={200} width={440} height={520} fill="none" stroke={SAND} strokeWidth={8} /></g> : <g key={y} transform={`translate(${x} 460) scale(${k})`}><rect x={-220} y={-260} width={440} height={520} fill={INK} /><g transform={`translate(0 -30) scale(${q})`}><Txt x={0} y={125} s={330} f={OR}>?</Txt></g><Txt x={0} y={L(q, 0, 1, 50, 215)} s={L(q, 0, 1, 150, 96)} f="#fff">{y}</Txt></g>; })}</g>);
  // 17 the dust over Europe
  const BOOM = c(17, 'running') - 0.1, HOME = c(17, 'followed') + 0.35;
  add(BOOM, HOME, () => {
    const ex = c(17, 'explosion') - 0.05, sp = c(17, 'spread') - 0.1, P = EU.proj([30.1, 51.39]), u = L(t, sp, sp + 4.2, 0, 1, out), bl = [[26, 56, 330], [18, 61, 330], [20, 51, 300], [11, 48, 270], [25, 45, 280], [1, 53.5, 190], [36, 54, 260]];
    return <g><Land m={EU} /><g clipPath="url(#top)">{t > ex ? bl.map(([lo, la, r], i) => { const q = EU.proj([lo, la]); return <circle key={i} cx={P[0] + (q[0] - P[0]) * u} cy={P[1] + (q[1] - P[1]) * u} r={Math.max(2, r * (0.15 + 0.85 * u))} fill="url(#dust)" opacity={0.6 * L(t, sp, sp + 0.5, 0, 1)} />; }) : null}{t > ex ? <Burst x={P[0]} y={P[1]} r={L(t, ex, ex + 0.4, 20, 210, out)} o={L(t, ex + 0.4, ex + 1.6, 1, 0.4)} /> : null}</g>
      <Pin x={P[0]} y={P[1]} t={t} on={BOOM + 0.2} text="CHERNOBYL" /><Chip x={80} y={120} a="start" text="RADIOACTIVE DUST ACROSS EUROPE" t={t} on={c(17, 'radioactive')} off={c(17, 'two') - 0.1} s={62} bg={INK} fg="#fff" /><Chip x={80} y={120} a="start" text="2 DIED THAT NIGHT" t={t} on={c(17, 'two')} s={70} bg={INK} fg="#fff" /><Chip x={80} y={225} a="start" text="28 IN THE WEEKS AFTER" t={t} on={c(17, 'twenty')} s={70} bg={INK} fg="#fff" /></g>;
  });
  // 18 the earthquake
  add(t0(18), c(18, 'and') - 0.15, () => {
    const E = JP.proj([142.37, 38.3]), F = JP.proj([141.03, 37.42]), q = c(18, 'huge') - 0.3;
    return <g><Land m={JP} sw={4} fill={(a) => (a === 'JPN' ? '#F9C3A8' : PAPER)} /><g clipPath="url(#top)">{t > q ? [0, 1, 2].map((i) => { const u = ((t - q) * 0.55 + i / 3) % 1; return (t - q) * 0.55 < 1 - i / 3 && i ? null : <circle key={i} cx={E[0]} cy={E[1]} r={30 + 420 * u} fill="none" stroke={OR} strokeWidth={16 * (1 - u) + 2} opacity={1 - u} />; }) : null}</g>
      <Pin x={F[0]} y={F[1]} t={t} on={c(18, 'fukushima') - 0.2} text="FUKUSHIMA" side="end" s={76} />{t > q ? <circle cx={E[0]} cy={E[1]} r={22} fill={INK} /> : null}<Chip x={E[0] + 60} y={E[1] - 10} a="start" text="MAGNITUDE 9 EARTHQUAKE" t={t} on={q} s={66} bg={OR} fg="#fff" /><Chip x={80} y={130} a="start" text="MARCH 2011" t={t} on={c(18, '2011') - 0.2} s={100} bg={INK} fg="#fff" /></g>;
  });
  // 19 three places on one map
  add(t0(19), t0(20), () => {
    const d = [[-76.7, 40.15, 'THREE MILE ISLAND', 'start'], [30.1, 51.39, 'CHERNOBYL', 'start'], [141, 37.4, 'FUKUSHIMA', 'end']];
    return <g><Land m={WO} sw={2} fill={(a) => (['USA', 'UKR', 'JPN'].includes(a) ? '#F9B497' : PAPER)} />{d.map(([lo, la, n, s], i) => { const [x, y] = WO.proj([lo, la]); return <Pin key={n} x={x} y={y} t={t} on={t0(19) + 0.25 + i * 0.5} text={n} side={s} s={52} />; })}
      <Chip x={960} y={800} text="NUCLEAR MEANS DANGER" t={t} on={c(19, 'nuclear') - 0.1} off={c(19, 'but', 1) - 0.05} s={120} bg={OR} fg="#fff" /><Chip x={960} y={800} text="BUT IS IT TRUE?" t={t} on={c(19, 'but', 1)} s={120} bg={INK} fg="#fff" /></g>;
  });
  // the end: the question of part 2
  const END = c(21, 'asked') - 0.5;
  add(END, 1e9, () => { const u = L(t, END, END + 0.6, 0, 1, out), alt = c(21, 'maybe') - 0.3, v = L(t, alt, alt + 0.5, 0, 1, out); if (t > alt) return <g><g transform={`translate(0 ${(1 - v) * 60})`} opacity={v}><Txt x={960} y={300} s={150}>OR IS IT</Txt><Txt x={960} y={530} s={250} f={OR}>SOMETHING ELSE?</Txt></g><Chip x={960} y={730} text="PART 2" t={t} on={c(21, 'part') - 0.35} s={130} bg={INK} fg="#fff" /></g>; return <g><g transform={`translate(0 ${(1 - u) * 60})`}><Txt x={960} y={300} s={150}>IS IT REALLY</Txt><Txt x={960} y={530} s={250} f={OR}>THAT DANGEROUS?</Txt></g><Chip x={960} y={730} text="PART 2" t={t} on={c(21, 'part') - 0.35} s={130} bg={INK} fg="#fff" /></g>; });

  const SHUT = c(18, 'and') - 0.15, WAVE = c(18, 'then') + 0.4, CORE3 = c(18, 'three') - 0.15, ZDF = 'RECONSTRUCTION: ZDF/TERRA X (CC BY 4.0)';
  const HIR = c(3, 'destroyed') - 0.1, CREW = c(7, 'just') - 1.15, AFT = c(7, 'but') - 0.2, KET = c(8, 'very') - 0.7, SUN = c(20, 'but') - 0.12, MELT = c(16, 'very') - 0.1, COAL = c(21, 'how') - 0.1, still = {z: [1, 1]};
  // words over the film
  const ch = (k, x, y, text, on, off, s = 78, bg = OR, fg = '#fff', a) => over.push(<Chip key={k} x={x} y={y} text={text} t={t} on={on} off={off} s={s} bg={bg} fg={fg} {...(a ? {a} : {})} />);
  ch('a', 570, 130, 'ATOMS FOR PEACE', c(4, 'atoms') - 0.1, t0(5), 96); ch('b', 960, 130, '"TOO CHEAP TO METER"', c(5, 'too') - 0.1, c(5, 'well') - 0.1, 92); ch('b2', 960, 130, 'TOO GOOD TO BE TRUE', c(5, 'too', 1) - 0.1, t0(6), 92, INK);
  ch('o1', 960, 130, 'JUST BOILED WATER?', c('A', 'boiled') - 0.1, c('A', 'this') - 0.1, 92, INK); ch('o2', 960, 130, 'THE MAIN SOURCE OF ELECTRICITY', c('A', 'main') - 0.1, t0('B'), 88); ch('o3', 960, 130, 'NOT LIKE THAT!', c('C', 'like') - 0.1, t0(0), 88);
  ch('k1', 480, 130, 'FANCY', c(8, 'fancy') - 0.1, t0(9), 100); ch('k2', 1420, 130, 'EXPENSIVE', c(8, 'expensive') - 0.1, t0(9), 100, INK); ch('k3', 1240, 790, 'NATURE DOES IT FOR FREE', c(8, 'way') - 0.1, t0(9), 92);
  ch('r0', 240, 130, 'MORE ON THE WAY', c('D', 'build') - 0.1, c('D', 'advanced') - 0.5, 80, INK, '#fff', 'start'); ch('r1', 240, 130, 'MORE ADVANCED', c('D', 'advanced') - 0.25, t0(15), 80, OR, '#fff', 'start'); ch('r2', 240, 245, 'MORE EFFICIENT', c('D', 'efficient') - 0.1, t0(15), 80, INK, '#fff', 'start'); ch('r3', 240, 360, 'SAFER', c('D', 'safer') - 0.1, t0(15), 80, OR, '#fff', 'start');
  ch('c4', 650, 130, 'THE WORST NUCLEAR DISASTER', c(17, 'worst') - 0.1, c(17, 'april') - 0.1, 70, INK);
  ch('d', 1450, 130, '47 FLIGHTS', c(7, 'forty') - 0.1, AFT, 92); ch('e2', 1310, 130, 'NEVER LEFT TESTING', c(7, 'stayed') - 0.2, t0(8), 92, INK);
  ch('f', 960, 130, "IT'S JUST WATER VAPOR", c(12, 'just') - 0.2, t0(13), 92); ch('g1', 460, 130, 'MARCH 1979', c(16, '1979') - 0.2, c(16, 'very') - 0.1, 84); ch('g2', 460, 130, 'APRIL 1986', c(17, '1986') - 0.2, BOOM, 84); 
  ch('g4', 580, 130, 'REACTORS SHUT DOWN', c(18, 'shut') - 0.1, c(18, 'then'), 78);
  ch('h', 760, 130, 'HUNDREDS OF THOUSANDS LEFT HOME', c(17, 'hundreds') - 0.1, t0(18), 66, INK); ch('h2', 1420, 130, '15-METER WAVE', c(18, 'fifteen') - 0.1, c(18, 'knocked') - 0.2, 88); ch('h3', 1270, 130, 'OVER 100,000 PEOPLE EVACUATED', c(18, 'hundred') - 0.3, t0(19), 66, INK);
  ch('i1', 520, 130, '445 REACTORS', c(20, '445') - 0.1, SUN, 92); ch('i2', 520, 262, '32 COUNTRIES', c(20, '32') - 0.1, SUN, 92, INK); ch('i3', 1335, 130, 'NEAR-ZERO EMISSIONS', c(20, 'near') - 0.1, SUN, 82);
  ch('i4', 960, 130, 'STILL 9% OF ELECTRICITY', c(20, 'nine') - 0.3, t0(21), 88); ch('i5', 960, 130, 'FEAR?', c(21, 'fear') - 0.2, c(21, 'how') - 0.15, 110, INK);

  const T = (a, b, src, label, x = {}) => ({a, b, src, label, ...x});
  const film = [T(-0.5, t0('B'), 'boil.mp4', ''), T(t0('C'), t0(0), 'witch.mp4', ''), T(NEWR, t0(15), 'epr.jpg', 'NEW-GENERATION REACTOR BEING BUILT, FINLAND'), T(t0(1), PIE, 'wattsbar.mp4', 'NUCLEAR POWER PLANT, TENNESSEE'), T(t0(3), HIR, 'cloud.jpg', 'HIROSHIMA, AUGUST 6, 1945', {pos: '50% 35%'}), T(HIR, t0(4), 'aerial.jpg', 'HIROSHIMA AFTER THE BOMB, 1945'),
    T(t0(4), t0(5), 'ike.mp4', 'UNITED NATIONS, DECEMBER 8, 1953', still), T(t0(5), t0(6), 'atom.mp4', 'CARTOON FILM "A IS FOR ATOM", 1953', still), T(t0(6), t0(7), 'nucleon.jpg', 'FORD NUCLEON, SCALE MODEL, 1950s'), T(t0(7), CREW, 'nb1.jpg', 'NB-36H TEST PLANE, US AIR FORCE'), T(CREW, AFT, 'nb3.jpg', "THE CREW'S LEAD-LINED CABIN"), T(AFT, t0(8), 'nb2.jpg', 'NB-36H WITH ITS ESCORT, 1955'),
    T(t0(8), KET, 'core.mp4', 'SHIPPINGPORT REACTOR, PENNSYLVANIA, 1950s', still), T(KET, t0(9), 'geyser.mp4', 'CASTLE GEYSER, YELLOWSTONE'), T(t0(12), t0(13), 'steam.mp4', 'WATER VAPOR OVER A NUCLEAR PLANT'), T(t0(13), Y73, 'pump.mp4', ''), T(t0(14), FRA, 'gas1.jpg', 'OREGON, USA, 1973', {pos: '40% 85%'}),
    T(t0(16), MELT, 'tmi3.jpg', 'THREE MILE ISLAND, APRIL 1979', {pos: '50% 40%'}), T(MELT, t0(17), 'tmi2.jpg', 'THREE MILE ISLAND, SEEN FROM A FARM, APRIL 1979', {pos: '60% 45%', z: [1.05, 1.22]}), T(t0(17), BOOM, 'cher4.jpg', 'REACTOR 4, INSIDE ITS CONCRETE COVER'), T(HOME, t0(18), 'pripyat.jpg', 'PRIPYAT, THE EMPTY CITY'),
    T(SHUT, WAVE, 'f_shut.mp4', ZDF, still), T(WAVE, CORE3, 'f_wave.mp4', ZDF, still), T(CORE3, t0(19), 'f_melt.mp4', ZDF, still), T(t0(20), SUN, 'today.mp4', ''), T(SUN, COAL, 'sunset.mp4', ''), T(COAL, END, 'coal.mp4', 'COAL POWER PLANT')];
  if (p.check && f === 0) console.log('SHOTS ' + JSON.stringify([...film.map((x) => [x.a, x.b, x.src]), [t0(0), t0(1), 'pellet'], [PIE, t0(3), 'pie'], [t0(9), BOMB, 'fission'], [BOMB, ROD, 'bomb'], [ROD, t0(11), 'rods'], [t0(11), t0(12), 'plant'], [Y73, t0(14), 'oil'], [FRA, t0(15), 'france'], [BOOM, HOME, 'europe'], [t0(18), SHUT, 'japan'], [t0(19), t0(20), 'world'], [END, p.seconds, 'end']].sort((q, w) => q[0] - w[0]).map((x) => [+x[0].toFixed(1), +(x[1] - x[0]).toFixed(1), x[2]])));
  let cap = null;
  for (const l of S) {
    if (t < l.words[0][1] - 0.1 || t > l.t1 + 0.3) continue;
    const cs = []; let cur = [];
    for (const w of l.words) { cur.push(w); if (cur.length === 6 || /[.,?!]$/.test(w[0]) || cur.map((x) => x[0]).join(' ').length > 30) { cs.push(cur); cur = []; } }
    if (cur.length) cs.push(cur);
    for (let i = 0; i < cs.length; i++) if (t >= cs[i][0][1] - 0.08 && (i + 1 >= cs.length || t < cs[i + 1][0][1] - 0.08)) cap = cs[i];
  }
  return <AbsoluteFill style={{background: BG}}><svg width={1920} height={1080} style={{position: 'absolute'}}><Defs />{art}</svg>
    {film.map((x) => <Sequence key={x.src} from={Math.round(x.a * 30)} durationInFrames={Math.max(1, Math.round(x.b * 30) - Math.round(x.a * 30) + 10)} layout="none"><Film {...x} keep={film.some((q) => Math.abs(q.a - x.b) < 0.02)} /></Sequence>)}
    <svg width={1920} height={1080} style={{position: 'absolute'}}>{over}</svg>
    {cap ? <div style={{position: 'absolute', top: 946, width: 1920, display: 'flex', justifyContent: 'center'}}><div style={{background: PAPER, border: `4px solid ${INK}`, padding: '10px 30px 2px', display: 'flex', gap: 18, fontFamily: F1, fontSize: 66, letterSpacing: 1}}>{cap.map((w, i) => { const on = t >= w[1] - 0.05, now = on && (i + 1 >= cap.length || t < cap[i + 1][1] - 0.05); return <span key={i} style={{color: on ? INK : '#A79F90', borderBottom: `7px solid ${now ? OR : 'transparent'}`, lineHeight: 1}}>{w[0].toUpperCase()}</span>; })}</div></div> : null}
  </AbsoluteFill>;
};

// nuclear kit exports (parts 2 and 3 draw with the same parts)
export {OR, INK, PAPER, BG, BL, SAND, SEA, F1, cl, io, out, inn, back, lin, L, rnd, tok, Txt, Chip, Film, Flow, Pipe, Lump, Tower, Ball, Nuc, N22, Burst, mapOf, cen, Land, Pin, Defs, EU, WO, JP};
