// Bassel 2026-12-23: the Starship catch Short. Reference (his): instagram DhQ2iysziPS: paper grid, halftone cut-outs, one orange accent, a small
// caption chip. Our own drawings (art from star_art.py), our own words. Every frame is a pure function of the frame number; every
// move hangs on a spoken word: c(line, 'word').
//   props: {seconds, lines: [{t0, t1, text, words: [[w, a, b]]}], dots: [lon, lat, ...]}
import React from 'react';
import {AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {geoGraticule10, geoOrthographic, geoPath} from 'd3-geo';

const FH = delayRender('font');
new FontFace('Bebas Neue', `url(${staticFile('star/bebas.ttf')})`).load().then((x) => { document.fonts.add(x); continueRender(FH); });
const OR = '#FF4A12', INK = '#1A1918', PAPER = '#F6F2E7', BL = '#2A3BD6', F1 = 'Bebas Neue';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const io = Easing.inOut(Easing.cubic), out = Easing.out(Easing.cubic), inn = Easing.in(Easing.quad);
const L = (t, a, b, x, y, e = io) => x + (y - x) * e(cl((t - a) / Math.max(0.001, b - a)));
const back = Easing.out(Easing.back(1.6));
const tok = (w) => w.toLowerCase().replace(/[^a-z0-9]/g, '');
const SIZE = {booster: [324, 1182], ship: [404, 858], ship_tiles: [404, 858], tower: [230, 1480], arm: [430, 120], mount: [300, 150], jet: [760, 300], diver: [420, 190]};
// each drawing becomes an inline data URL before the first frame, so no frame can miss one
const DATA = {}, DH = delayRender('drawings');
const toData = (u) => fetch(u).then((x) => x.blob()).then((q) => new Promise((k) => { const z = new FileReader(); z.onload = () => k(z.result); z.readAsDataURL(q); }));
Promise.all(Object.keys(SIZE).map(async (n) => { DATA[n] = await toData(staticFile(`star/${n}.png`)); const im = new window.Image(); im.src = DATA[n]; await im.decode(); })).then(() => continueRender(DH));
const Defs = () => <defs>{Object.entries(SIZE).map(([n, [w, h]]) => <image key={n} id={`i-${n}`} href={DATA[n]} width={w} height={h} />)}</defs>;
const Im = ({n, x = 0, y = 0, k = 1, r = 0, o = 1, flip}) => {
  const [w, h] = SIZE[n];
  return <g transform={`translate(${x} ${y}) rotate(${r}) scale(${flip ? -k : k} ${k})`} opacity={o}><use href={`#i-${n}`} x={-w / 2} y={-h / 2} /></g>;
};
const Txt = ({x, y, s = 60, a = 'middle', f = INK, o = 1, children, ls = 1}) => <text x={x} y={y} fontFamily={F1} fontSize={s} textAnchor={a} fill={f} opacity={o} letterSpacing={ls}>{children}</text>;
// a label chip that pops on its moment
function Chip({x, y, text, t, on, s = 44, bg = PAPER, fg = INK, off = 1e9}) {
  if (t < on || t > off) return null;
  const w = text.length * s * 0.415 + s * 0.7, h = s * 1.22, k = back(cl((t - on) / 0.28));
  return <g transform={`translate(${x} ${y}) scale(${k})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} fill={bg} stroke={INK} strokeWidth={bg === PAPER ? 3 : 0} /><Txt x={0} y={s * 0.36} s={s} f={fg}>{text}</Txt></g>;
}
// engine fire in the local space of a part (y = the engine end, pointing down), sizes in art pixels
function Fire({y, w, len, t, o = 1}) {
  if (len <= 1) return null;
  const n = 5, wob = 1 + 0.07 * Math.sin(t * 47) + 0.05 * Math.sin(t * 83);
  const l = len * wob;
  return <g opacity={o}><path d={`M${-w / 2} ${y} C${-w * 0.62} ${y + l * 0.45} ${-w * 0.2} ${y + l * 0.8} 0 ${y + l} C${w * 0.2} ${y + l * 0.8} ${w * 0.62} ${y + l * 0.45} ${w / 2} ${y} Z`} fill={OR} />
    {Array.from({length: n}, (_, i) => { const u = ((i + t * 3.2) % n) / n, ww = w * 0.34 * (1 - u); return <path key={i} d={`M${-ww} ${y + l * u * 0.85} L0 ${y + l * (u * 0.85 + 0.09)} L${ww} ${y + l * u * 0.85}`} stroke={PAPER} strokeWidth={9} fill="none" opacity={(1 - u) * 0.95} />; })}</g>;
}
// (x, y) = the middle of the part; s = pixels per metre
const Part = ({n, x, y, s, r = 0, fire = 0, fw = 100, t = 0, o = 1}) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s / 16})`} opacity={o}><Fire y={n === 'booster' ? 585 : 424} w={fw} len={fire} t={t} /><use href={`#i-${n}`} x={-SIZE[n][0] / 2} y={-SIZE[n][1] / 2} /></g>;
// the whole rocket; y = its foot
const Stack = ({x, y, s, gap = 0, fire = 0, t = 0}) => <g><Part n="booster" x={x} y={y - 36.9 * s} s={s} fire={fire} fw={130} t={t} /><Part n="ship" x={x} y={y - (73.2 + 26.4) * s - gap} s={s} /></g>;
const Ground = ({y, x0 = 0, x1 = 1080}) => <g><line x1={x0} x2={x1} y1={y} y2={y} stroke={INK} strokeWidth={5} />{Array.from({length: 34}, (_, i) => <line key={i} x1={x0 + i * 34} y1={y + 4} x2={x0 + i * 34 - 16} y2={y + 22} stroke={INK} strokeWidth={2} opacity={0.5} />)}</g>;
// launch tower on the right; arms: 0 = open, 1 = closed round the rocket at x
const Tower = ({x, y, k = 0.72, armY, open}) => <g><Im n="tower" x={x} y={y - 740 * k} k={k} />
  <g transform={`translate(${x - 52 * k} ${armY}) scale(${0.42 + 0.58 * open} 1)`}><use href="#i-arm" transform={`scale(${k})`} x={-430} y={-60} /></g></g>;
const globePath = (l0, p0, R) => geoPath(geoOrthographic().rotate([-l0, -p0]).scale(R).translate([0, 0]).clipAngle(90).precision(0.6));
// land one piece at a time: at some angles d3's clipping turns a piece inside out (the whole sea goes dark for a frame); then try a hair to the side, else leave it out
const landPath = (land, l0, p0, R) => land.map((c) => { const g = {type: 'Polygon', coordinates: c}; for (const e of [0, 0.02, -0.03, 0.05]) { const q = globePath(l0 + e, p0, R); if (q.area(g) < 0.7 * Math.PI * R * R) return q(g) || ''; } return ''; }).join('');
const Speed = ({t, n = 26, v = 900, up, o = 1}) => <g opacity={o}>{Array.from({length: Math.round(n * 0.5)}, (_, i) => { const x = (i * 379) % 1080, l = 190 + (i * 53) % 190, y = ((i * 733 + (up ? -1 : 1) * t * v * (0.7 + (i % 5) * 0.12)) % 1900 + 1900) % 1900 - 300; return Math.abs(x - 540) < 130 ? null : <rect key={i} x={x} y={y} width={5} height={l} rx={2.5} fill={INK} opacity={0.13} />; })}</g>;
const RAD = Math.PI / 180;
const orth = (lon, lat, l0, p0) => { const a = (lon - l0) * RAD, p = lat * RAD, q = p0 * RAD; return [Math.cos(p) * Math.sin(a), -(Math.cos(q) * Math.sin(p) - Math.sin(q) * Math.cos(p) * Math.cos(a)), Math.sin(q) * Math.sin(p) + Math.cos(q) * Math.cos(p) * Math.cos(a)]; };
function Globe({x, y, R, l0, p0 = 18, dots, tx, ghost}) {
  const gp = globePath(l0, p0, R), d = landPath(dots, l0, p0, R), gr = gp(geoGraticule10());
  const T = orth(-97.2, 26, l0, p0);
  return <g transform={`translate(${x} ${y})`}><circle r={R} fill="#EFE9D9" stroke={INK} strokeWidth={5} /><path d={gr} fill="none" stroke={INK} strokeWidth={1.2} opacity={0.14} /><path d={d} fill="#3a3733" />
    {ghost ? <circle cx={ghost[0] * R} cy={ghost[1] * R} r={R * 0.05} fill="none" stroke={OR} strokeWidth={4} /> : null}
    {tx && T[2] > 0 ? <g transform={`translate(${T[0] * R} ${T[1] * R})`}><circle r={R * 0.05} fill={OR} /><circle r={R * 0.085} fill="none" stroke={OR} strokeWidth={5} /><rect x={-68} y={R * 0.12} width={136} height={50} fill={OR} /><Txt x={0} y={R * 0.12 + 39} s={42} f="#fff">TEXAS</Txt></g> : null}</g>;
}
const Tick = ({x, y, t, on, k = 1}) => t < on ? null : <g transform={`translate(${x} ${y}) scale(${back(cl((t - on) / 0.25)) * k})`}><rect x={-36} y={-36} width={72} height={72} fill={OR} /><path d="M-19 1 L-5 16 L21 -15" stroke="#fff" strokeWidth={11} fill="none" /></g>;

function Film({fr, src, a, b, z = [1.02, 1.1], pos = '50% 50%', label}) {
  const f = useCurrentFrame(), t = f / 30, d = b - a, k = z[0] + (z[1] - z[0]) * (t / d), v = src.endsWith('.mp4'), i = out(cl(t / 0.22));
  const st = {width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${k})`, transformOrigin: pos};
  return <div style={{position: 'absolute', left: 60, top: 180, width: 960, height: 1130, overflow: 'hidden', border: `6px solid ${PAPER}`, outline: `3px solid ${INK}`, transform: `translateY(${(1 - i) * 60}px) scale(${0.94 + 0.06 * i})`, background: INK, boxSizing: 'border-box'}}>{v ? <OffthreadVideo src={staticFile(`star/${src}`)} muted startFrom={fr || 0} style={st} /> : <Img src={staticFile(`star/${src}`)} style={st} />}
    <div style={{position: 'absolute', left: 0, bottom: 0, background: PAPER, color: INK, fontFamily: F1, fontSize: 36, padding: '6px 18px 0', letterSpacing: 1}}>{label}</div></div>;
}
const CARDX = 90, CARDW = 900, CARDH = 330;
function Cards({t, start, on, ticks, split, line, date}) {
  const names = ['REACH ORBIT', 'CATCH THE BOOSTER', 'CATCH THE SHIP'];
  return <g>{names.map((n, i) => { const y = 250 + i * (CARDH + 26), th = start + 0.1 + i * 0.35; if (t < on[i]) return t < th ? null : <g key={n} opacity={cl((t - th) / 0.15)}><rect x={CARDX} y={y} width={CARDW} height={CARDH} fill="none" stroke={INK} strokeWidth={5} /><Txt x={540} y={y + 235} s={220} f={OR}>{i + 1}</Txt></g>; const NN = 0, dx = L(t, on[i], on[i] + 0.35, i % 2 ? 500 : -500, 0, out) + (i % 2 ? 1 : -1) * 90 * split; const a = L(t, on[i], on[i] + 0.7, 0, 1, out), m = t - on[i];
    return <g key={n} transform={`translate(${CARDX + dx} ${y})`}><rect width={CARDW} height={CARDH} fill={PAPER} stroke={INK} strokeWidth={4} /><clipPath id={`cc${i}`}><rect width={CARDW} height={CARDH} /></clipPath><g clipPath={`url(#cc${i})`}>
      {i === 0 ? <g><circle cx={470} cy={990} r={780} fill={INK} /><path d="M-20 250 Q470 -20 960 250" fill="none" stroke={OR} strokeWidth={7} strokeDasharray="1200" strokeDashoffset={1200 * (1 - a)} /><Part n="ship" x={200 + 260 * a + m * 9} y={128 - 12 * a} s={3.1} r={84} /></g>
        : <g><Im n="tower" x={690} y={300} k={0.42} /><Part n={i === 1 ? 'booster' : 'ship'} x={520} y={L(t, on[i], on[i] + 1.1, -160, i === 1 ? 190 : 150, out)} s={3.1} fire={(1 - L(t, on[i] + 0.9, on[i] + 1.3, 0, 1)) * 330} t={t} /><g transform={`translate(668 ${i === 1 ? 110 : 125}) scale(${0.45 + 0.55 * L(t, on[i] + 0.7, on[i] + 1.15, 0, 1)} 1)`}><use href="#i-arm" transform="scale(0.442)" x={-430} y={-60} /></g></g>}</g>
      <rect x={0} y={0} width={n.length * 21 + 44} height={62} fill={INK} /><Txt x={22} y={47} s={48} a="start" f="#fff">{n}</Txt><Tick x={CARDW - 72} y={CARDH - 72} t={t} on={ticks[i]} /></g>; })}
    {line > 0 ? <g><line x1={540} x2={540} y1={130} y2={130 + 1210 * line} stroke={OR} strokeWidth={16} /></g> : null}<Chip x={540} y={190} text="21 DECEMBER 2026" t={t} on={date} s={62} bg={OR} fg="#fff" /></g>;
}

const Paint = (p) => {
  const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps, S = p.lines, dots = p.dots;
  const c = (i, w, n = 0) => { let k = 0; for (const x of S[i].words) if (tok(x[0]).startsWith(w) && k++ === n) return x[1]; throw new Error(`cue ${w} not in line ${i}: ${S[i].text}`); };
  const t0 = (i) => S[i].t0 - 0.12, end = (i) => (i + 1 < S.length ? t0(i + 1) : p.seconds);
  const scene = [], over = [], FALL = c(9, 'falls') - 0.1, HELD = c(20, 'you', 1) - 0.1;
  const add = (a, b, fn) => { if (t >= a && t < b) scene.push(fn(t - a, cl((t - a) / (b - a)))); };

  // 0 the catch, then both halves
  const half = c(0, 'on'), Q = c(4, 'have') - 0.05;
  const RR = (key, a, gap, extra) => <g key={key}><circle cx={540} cy={800} r={L(t, a, a + 0.4, 0, 420, back)} fill={OR} /><Stack x={540} y={1300 + gap / 2 - 20} s={8} gap={gap} />{extra}</g>;
  add(half - 0.1, end(1), () => RR('1', half - 0.1, L(t, half, half + 0.5, 0, 90) - L(t, c(0, 'same'), c(0, 'same') + 0.4, 0, 90), <g><Chip x={830} y={470} text="THE SHIP" t={t} on={half + 0.15} s={58} /><Chip x={835} y={1020} text="THE BOOSTER" t={t} on={half + 0.4} s={58} /><Chip x={540} y={235} text="FIRST TIME IN HISTORY" t={t} on={c(1, 'never')} off={c(1, 'holy') - 0.1} s={84} bg={INK} fg="#fff" /><Chip x={540} y={235} text="THE HOLY GRAIL OF SPACEFLIGHT" t={t} on={c(1, 'holy') - 0.1} s={78} bg={INK} fg="#fff" /></g>));
  // 2 every rocket lost parts
  add(t0(2), end(2), () => { const a = c(2, 'every'), b1 = c(2, 'lost'), b2 = c(2, 'burned'), b3 = c(2, 'fell'), T0 = t0(2), up = L(t, T0, end(2), 0, 1, (u) => u);
    const seg = (n, on, x1, r1) => { const q = cl((t - on) / 2.6); return t < on ? [540, 0] : [540 + x1 * q, 900 * inn(q), r1 * q]; }; const [ax, ay, ar] = seg(0, b1, -250, -110), [bx, by, br] = seg(1, b2, 230, 130);
    return <g key="2" clipPath="url(#sky)"><Speed t={t} v={520} n={18} /><path d="M0 1230 Q90 1200 180 1230 T360 1230 T540 1230 T720 1230 T900 1230 T1080 1230 V1330 H0Z" fill="none" />
      <Txt x={90} y={300} s={150} a="start" o={L(t, c(2, '1957'), c(2, '1957') + 0.2, 0, 1)}>{Math.round(L(t, c(2, '1957') + 0.5, b2, 1957, 2026, (u) => u))}</Txt><rect x={90} y={325} height={12} width={L(t, c(2, '1957') + 0.5, b2, 0, 900, (u) => u)} fill={OR} />
      <g transform={`translate(${ax} ${860 + ay}) rotate(${ar || 0})`}><rect x={-48} y={0} width={96} height={230} fill="url(#ht)" stroke={PAPER} strokeWidth={6} /><path d="M-48 230 L-62 264 H62 L48 230Z" fill={INK} />{t < b1 ? <Fire y={262} w={86} len={190} t={t} /> : null}</g>
      <g transform={`translate(${bx} ${690 + by}) rotate(${br || 0})`}><rect x={-40} y={0} width={80} height={168} fill="url(#ht)" stroke={PAPER} strokeWidth={6} /><path d="M-30 168 L-40 190 H40 L30 168Z" fill={INK} />{t >= b2 ? <Fire y={-150} w={70} len={150} t={t} /> : t > b1 ? <Fire y={190} w={64} len={150} t={t} /> : null}</g>
      <g transform={`translate(540 ${690 - 260 * L(t, b2, b2 + 2, 0, 1, inn)})`}><path d="M-34 0 V-110 Q-30 -185 0 -215 Q30 -185 34 -110 V0Z" fill="url(#ht)" stroke={PAPER} strokeWidth={6} />{t >= b2 ? <Fire y={0} w={50} len={110} t={t} /> : null}</g>
      <path d="M-40 1230 Q50 1200 140 1230 T320 1230 T500 1230 T680 1230 T860 1230 T1040 1230 T1220 1230 V1332 H-40Z" fill={INK} transform={`translate(${Math.sin(t) * 12} 0)`} /><Chip x={270} y={1000} text="LOST" t={t} on={b1 + 0.15} s={62} bg={OR} fg="#fff" off={b2 + 0.9} /><Chip x={820} y={760} text="BURNED UP" t={t} on={b2 + 0.15} s={62} bg={OR} fg="#fff" /><Chip x={310} y={1150} text="IN THE SEA" t={t} on={b3 + 0.15} s={62} bg={OR} fg="#fff" /></g>; });
  // 3 planes thrown away
  add(t0(3), Q, () => { const T0 = t0(3), D = Q - T0; return <g key="3" clipPath="url(#sky)"><Ground y={760} x1={620} /><path d="M620 760 V1330" stroke={INK} strokeWidth={5} />{[0, 1, 2, 3].map((i) => { const a = T0 + i * D * 0.21, q = t - a; if (q < 0) return null; const x = Math.min(q, 0.65) / 0.65 * 720 - 180, fall = Math.max(0, q - 0.65); return <g key={i}><Im n="jet" x={x + fall * 190} y={672 + 1250 * fall * fall} r={fall * 95} k={0.62} /></g>; })}
    <Txt x={90} y={330} s={130} a="start">{`TRIP ${Math.min(4, 1 + Math.floor((t - T0) / (D * 0.21)))}`}</Txt><Chip x={300} y={430} text="NEW PLANE EVERY TIME" t={t} on={c(3, 'after')} s={56} bg={OR} fg="#fff" /><Chip x={300} y={515} text="QUITE COSTLY" t={t} on={c(3, 'costly') - 0.1} s={56} bg={INK} fg="#fff" /></g>; });
  // 4-5 three things
  add(Q, end(5), () => <Cards key="4" t={t} start={Q} on={[c(4, 'reach'), c(4, 'catch'), c(4, 'catch', 1)].map((x) => x - 0.1)} ticks={[0, 0.28, 0.56].map((x) => c(5, 'managed') + x)} split={L(t, c(5, 'separate') - 0.1, c(5, 'separate') + 0.35, 0, 1) - L(t, c(5, 'until'), c(5, 'until') + 0.3, 0, 1)} line={L(t, c(5, 'until'), c(5, 'until') + 0.45, 0, 1)} date={c(5, 'december')} />);
  add(t0(7), end(7), () => { const a = c(7, 'stacked') - 0.5, gap = L(t, t0(7), t0(7) + 0.5, 0, 150); return <g key="7"><Stack x={420} y={1330} s={7.6} gap={gap - L(t, end(7) - 0.4, end(7), 0, 150)} /><line x1={520} x2={640} y1={1040} y2={1040} stroke={INK} strokeWidth={4} opacity={t > c(7, 'booster') ? 1 : 0} /><Chip x={800} y={1040} text="THE BOOSTER" t={t} on={c(7, 'booster')} s={52} /><line x1={520} x2={640} y1={430} y2={430} stroke={INK} strokeWidth={4} opacity={t > c(7, 'ship') ? 1 : 0} /><Chip x={800} y={430} text="THE SHIP" t={t} on={c(7, 'ship')} s={52} /></g>; });
  // 8 engines, power
  const eng = [...Array.from({length: 3}, (_, i) => [52, i * 120 - 90]), ...Array.from({length: 10}, (_, i) => [165, i * 36]), ...Array.from({length: 20}, (_, i) => [300, i * 18])].map(([r, a]) => [r * Math.cos(a * RAD), r * Math.sin(a * RAD)]);
  const Eng = ({x, y, k, lit}) => <g transform={`translate(${x} ${y}) scale(${k})`}><circle r={368} fill={INK} stroke={PAPER} strokeWidth={8} />{eng.map(([a, b], i) => { const l = lit(i); return <g key={i} transform={`translate(${a} ${b})`}><circle r={39} fill="#3a3834" stroke={PAPER} strokeWidth={3} /><circle r={30 * l} fill={OR} /><circle r={(14 + 2 * Math.sin(t * 40 + i)) * l} fill={PAPER} /></g>; })}</g>;
  add(t0(8), end(8), () => { const n = L(t, t0(8), c(8, 'engines') + 0.3, 0, 33, (u) => u), pu = c(8, 'push') - 0.1, h = L(t, pu, pu + 0.5, 0, 1); return <g key="8"><circle cx={540} cy={790} r={405 + 34 * h + 9 * h * Math.sin(t * 9)} fill={OR} opacity={h} /><Eng x={540} y={790} k={1.08} lit={(i) => cl(n - i) * (1 + 0.12 * h * Math.sin(t * 11 - Math.floor(i < 3 ? 0 : i < 13 ? 1 : 2) * 1.6))} /><Txt x={540} y={300} s={170} f={OR}>{`${Math.floor(n)} ENGINES`}</Txt><Chip x={540} y={1300} text="TWICE THE MOON ROCKET'S POWER" t={t} on={c(8, 'twice') - 0.1} s={66} bg={INK} fg="#fff" /></g>; });
  // 9 separation, flip, fall
  add(t0(9), FALL, () => { const a = c(9, 'ship') - 0.15, k = c(9, 'turns') - 0.1, d = c(9, 'falls') - 0.1, s = 6.4; const sy = 560 - 1250 * L(t, a + 0.4, a + 2.4, 0, 1, inn) + L(t, t0(9), a, 60, 0), by = 1020 + 40 * L(t, a, k, 0, 1) + 20 * L(t, k, d, 0, 1), rot = L(t, k, d + 0.2, 0, 180);
    const cam = L(t, d, end(9), 0, 1); return <g key="9"><Speed t={t} v={t < a ? 1100 : 380} up={t > d} o={0.8} />{t > a && t < a + 0.7 ? <circle cx={540} cy={800} r={L(t, a, a + 0.7, 40, 520, out)} fill="none" stroke={OR} strokeWidth={L(t, a, a + 0.7, 60, 0)} /> : null}
      <Part n="booster" x={540} y={by} s={s} r={rot > 90 ? rot : rot} fire={t < a ? 620 : t > k && t < d + 0.3 ? 240 : 0} fw={130} t={t} /><Part n="ship" x={540} y={sy + (t < a ? 0 : 0) - 0} s={s} fire={t > a ? 420 : 0} t={t} />
      <Chip x={820} y={Math.max(300, sy)} text="SHIP: KEEPS CLIMBING" t={t} on={c(9, 'climbing') - 0.3} off={k - 0.25} s={50} /><Chip x={250} y={980} text="FLIPS AROUND" t={t} on={k + 0.1} s={54} off={d + 0.3} /><Chip x={250} y={980} text="HEADS HOME" t={t} on={d + 0.35} s={54} bg={OR} fg="#fff" />{t > d ? <path d={`M540 1300 v${70 + 18 * Math.sin(t * 9)} m-34 -36 l34 38 l34 -38`} stroke={OR} strokeWidth={14} fill="none" /> : null}</g>; });
  // 13 in orbit
  const orbit = (x, y, R, ang) => [x + R * Math.cos(ang), y + R * Math.sin(ang)];
  const dep = c(13, 'drops') - 0.15;
  add(t0(13), dep, () => { const T0 = t0(13), a = -2.4 + (t - T0) * 0.62, [x, y] = orbit(540, 850, 440, a), sp = L(t, c(13, 'twenty') - 0.2, c(13, 'kilometers') + 0.3, 0, 28000); return <g key="13"><circle cx={540} cy={850} r={440} fill="none" stroke={INK} strokeWidth={2} opacity={0.4} /><path d={`M${orbit(540, 850, 440, -2.4).join(' ')} A440 440 0 ${a + 2.4 > Math.PI ? 1 : 0} 1 ${x} ${y}`} fill="none" stroke={OR} strokeWidth={14} /><Globe x={540} y={850} R={345} l0={-95 + (t - T0) * 3} dots={dots} /><Part n="ship" x={x} y={y} s={2.7} r={a / RAD + 180} /><Txt x={540} y={330} s={130} f={OR} o={cl(sp / 2000)}>{`${(Math.round(sp / 100) * 100).toLocaleString('en-US')} KM/H`}</Txt></g>; });
  add(dep, end(13), () => { const n = Math.floor(L(t, dep + 0.2, c(13, 'satellites') + 0.3, 0, 24, (u) => u)), w = c(13, 'waits'); return <g key="13b"><Part n="ship" x={540} y={470} s={13} r={-90} />{Array.from({length: n}, (_, i) => { const on = dep + 0.2 + (i / 24) * (c(13, 'satellites') + 0.1 - dep), q = t - on, x = 170 + (i % 6) * 148, y = 640 + Math.floor(i / 6) * 150; const e = out(cl(q / 0.8)); return <g key={i} transform={`translate(${540 + (x - 540) * e} ${540 + (y - 540) * e + Math.sin(t * 1.6 + i) * 6}) rotate(${-18 + (i % 3) * 5})`}><rect x={-58} y={-7} width={116} height={14} fill={INK} stroke={PAPER} strokeWidth={3} /><rect x={-13} y={-14} width={26} height={28} fill={OR} /></g>; })}<Txt x={540} y={300} s={130} f={OR}>{`${n} SATELLITES`}</Txt><Chip x={540} y={1310} text="NOW IT WAITS" t={t} on={w - 0.1} s={62} bg={INK} fg="#fff" /></g>; });
  // 14-15 Texas moves on
  add(t0(14), end(15), () => { const T0 = t0(14), E = c(15, 'lines') + 0.15, n1 = c(15, 'circles') - 0.1, laps = t < n1 ? L(t, T0, n1, 0, 2, (u) => u) : L(t, n1, E, 2, 14, Easing.inOut(Easing.quad)); const l0 = -97 - laps / 14 * 360 , X = 540, Y = 830, R = 390, a = laps * 2 * Math.PI, u = [Math.sin(a) * 1.13, -0.30 + 0.19 * Math.cos(a)], front = Math.cos(a) > 0; const G = orth(-97.2, 26, -97, 18);
    const ship = <Part n="ship" x={X + u[0] * R} y={Y + u[1] * R} s={2.7} r={90 + Math.sin(a) * 14} />; const ring = (h) => <path d={`M${X - R * 1.13} ${Y - 0.3 * R} A${R * 1.13} ${R * 0.19} 0 0 ${h} ${X + R * 1.13} ${Y - 0.3 * R}`} fill="none" stroke={h ? INK : OR} strokeWidth={h ? 4 : 8} />;
    return <g key="14">{ring(1)}{front ? null : ship}<Globe x={X} y={Y} R={R} l0={l0} dots={dots} tx ghost={laps > 0.35 && t < E ? G : null} />{ring(0)}{front ? ship : null}<Txt x={X} y={330} s={130} f={OR}>{t < n1 ? 'EARTH KEEPS TURNING' : `LAP ${Math.max(1, Math.min(14, Math.ceil(laps)))} OF 14`}</Txt><Chip x={X} y={1310} text="TEXAS LINES UP" t={t} on={E} s={66} bg={INK} fg="#fff" /></g>; });
  // 16-17 one long fall: the belly brake, the tiles, still flat near the ground
  const tile = c(16, 'thousands') - 0.1, l3 = c(17, 'three') - 0.1;
  add(t0(16), l3, () => { const T0 = t0(16), like = c(16, 'like') - 0.1, br = c(16, 'as') - 0.1, near = t0(17), r = L(t, T0, T0 + 0.7, -20, 90, out), z = 13 + 2.6 * L(t, tile - 0.2, tile + 0.8, 0, 1) - 2.6 * L(t, near - 0.2, near + 0.8, 0, 1), y = L(t, T0, T0 + 0.7, 300, 560, out) + 10 * Math.sin(t * 3), heat = L(t, T0 + 0.5, T0 + 1, 0, 1) * L(t, near, near + 0.8, 1, 0), k = z / 13;
    const show = L(t, tile, tile + 0.2, 0, 1) * L(t, near, near + 0.6, 1, 0);
    return <g key="16" clipPath="url(#sky)"><Speed t={t} v={1700} up n={34} />{Array.from({length: 9}, (_, i) => { const w = (330 + i * 26) * k, h = 46 + i * 17, ph = (t * 5 + i / 3) % 3; return <path key={i} d={`M${540 - w} ${y + 24 - i * 4} Q540 ${y + 80 * k + h * 2.1} ${540 + w} ${y + 24 - i * 4}`} fill="none" stroke={OR} strokeWidth={11 - i * 0.8} opacity={heat * (0.55 + 0.45 * Math.sin(ph * 2.1)) * (1 - i * 0.07)} />; })}<Part n="ship" x={540} y={y} s={z} r={r} />
      {show > 0 ? <g opacity={show}>{(() => { const w = 455 * k, h = 66 * k, x = 540 - w / 2, y1 = y + 2 * k, W = w * L(t, tile, tile + 0.9, 0, 1), rh = h / 4, bw = w / 18; let q = ''; for (let a = 1; a < 4; a++) q += `M${x} ${y1 + a * rh}H${x + w}`; for (let a = 0; a < 4; a++) for (let b = 1; b < 19; b++) q += `M${x + (b - (a % 2) * 0.5) * bw} ${y1 + a * rh}v${rh}`;
        return <g><defs><linearGradient id="hot" x1="0" y1="0" x2="0" y2="1"><stop offset="0.15" stopColor={OR} stopOpacity="0" /><stop offset="1" stopColor={OR} stopOpacity={0.85 + 0.1 * Math.sin(t * 5)} /></linearGradient><clipPath id="tw"><rect x={x} y={y1} width={Math.max(1, W)} height={h} /></clipPath></defs><g clipPath="url(#tw)"><rect x={x} y={y1} width={w} height={h} rx={8} fill={INK} /><rect x={x} y={y1} width={w} height={h} rx={8} fill="url(#hot)" /><path d={q} stroke={PAPER} strokeWidth={2} opacity={0.4} fill="none" /></g></g>; })()}</g> : null}
      {t > like ? <Im n="diver" x={540 + L(t, like, like + 0.4, 700, 0, out) - 1000 * L(t, tile - 0.3, tile + 0.1, 0, 1, inn)} y={1010 + 12 * Math.sin(t * 4)} k={1.35} r={3 * Math.sin(t * 5)} /> : null}
      <Ground y={1300 + 420 * L(t, near, l3, 1, 0, out)} /><Chip x={540} y={1200} text="THE BELLY IS THE BRAKE" t={t} on={br} off={tile} s={66} bg={INK} fg="#fff" /><Chip x={540} y={1080} text="THOUSANDS OF HEAT TILES" t={t} on={tile + 0.1} off={near} s={66} bg={OR} fg="#fff" /><Chip x={540} y={1080} text="STILL FALLING FLAT" t={t} on={c(17, 'still') - 0.1} s={66} bg={INK} fg="#fff" /></g>; });
  // 17-18 one shot: engines, upright, caught
  add(l3, end(18), () => { const u = c(17, 'swings') - 0.1, hit = c(18, 'close'), in1 = L(t, l3, l3 + 0.7, 0, 1), s = 13 - 5.8 * in1, r = L(t, u, u + 1.3, 90, 0), y = 560 - 190 * in1 + 270 * L(t, u + 0.5, hit, 0, 1), x = 540 - 110 * in1 + 67 * L(t, u, hit - 0.2, 0, 1); return <g key="17"><Speed t={t} v={500} up n={16} o={L(t, l3, u + 1, 0.8, 0)} /><Ground y={1300 - 10 * in1} /><g transform={`translate(${430 * (1 - in1)} 0)`}><Tower x={760} y={1290} armY={560} open={L(t, hit - 0.7, hit, 0.1, 1)} /></g><Im n="mount" x={250} y={1236} k={0.72} o={in1} /><Part n="ship" x={x} y={y} s={s} r={r} fire={L(t, l3, l3 + 0.3, 0, 480) * L(t, hit - 0.1, hit + 0.45, 1, 0)} fw={90} t={t} />
    {t > hit ? <circle cx={497} cy={550} r={L(t, hit, hit + 0.5, 60, 430, out)} fill="none" stroke={OR} strokeWidth={L(t, hit, hit + 0.5, 26, 0)} /> : null}<Chip x={270} y={960} text="3 ENGINES ON" t={t} on={l3 + 0.05} off={u + 0.1} s={62} bg={OR} fg="#fff" /><Chip x={270} y={960} text="UPRIGHT" t={t} on={u + 0.4} off={hit} s={66} bg={INK} fg="#fff" /><Chip x={250} y={500} text="CAUGHT" t={t} on={hit} s={76} bg={OR} fg="#fff" /></g>; });
  // 19 the whole rocket was home
  add(t0(19), end(19), () => { const T0 = t0(19), e = c(19, 'left') + 0.2, g = L(t, T0, e, 0, 22.5), hm = c(19, 'whole') - 0.1; const bar = (g / 22.5) * 860; return <g key="19"><Txt x={90} y={310} s={170} a="start" f={OR}>{`${g.toFixed(1)} HOURS`}</Txt><rect x={110} y={420} width={860} height={26} fill={PAPER} stroke={INK} strokeWidth={4} /><rect x={110} y={420} width={bar} height={26} fill={OR} /><Chip x={175} y={500} text="LAUNCH" t={t} on={T0 + 0.05} s={42} /><Chip x={360} y={500} text="BOOSTER HOME" t={t} on={T0 + 0.35} s={42} /><Chip x={885} y={500} text="SHIP HOME" t={t} on={e} s={42} bg={OR} fg="#fff" />
    <Ground y={1300} /><Part n="booster" x={L(t, hm, hm + 0.4, 360, 440)} y={1300 - 36.9 * 8.6} s={8.6} /><Part n="ship" x={L(t, hm, hm + 0.4, 760, 670)} y={1300 - 26.6 * 8.6} s={8.6} /><Tick x={440} y={625} t={t} on={hm + 0.1} /><Tick x={670} y={800} t={t} on={hm + 0.35} /></g>; });
  // the opening: the news itself, big, over one long real catch
  { const a1 = c(0, 'huge') - 0.1, a2 = c(0, 'spacex') - 0.1, a3 = c(0, 'both') - 0.1;
    if (t >= a1 && t < a2 + 0.1) over.push(<g key="hk" opacity={L(t, a2 - 0.1, a2 + 0.1, 1, 0)}><g transform={`translate(540 1010) scale(${L(t, a1, a1 + 0.3, 1.25, 1, out)})`}><rect x={-430} y={-190} width={860} height={400} fill={INK} opacity={0.82} /><Txt x={0} y={-30} s={186} f="#fff">HUGE</Txt><Txt x={0} y={140} s={164} f={OR}>BREAKTHROUGH</Txt></g></g>);
    over.push(<Chip key="hk2" x={540} y={262} text="CAUGHT OUT OF THE SKY" t={t} on={c(0, 'catch') - 0.1} off={half - 0.1} s={84} bg={OR} fg="#fff" />); }
  // words over the real film
  const big = L(t, c(6, 'hundred') - 0.4, c(6, 'meters') + 0.2, 0, 124), thr = c(20, 'throw') - 0.1, ca = c(20, 'catch') - 0.1, re = c(20, 'refuel') - 0.1, fl = c(20, 'fly', 1) - 0.1, on11 = c(11, 'catch');
  if (t >= c(6, 'hundred') - 0.4 && t < end(6)) over.push(<Chip key="h" x={250} y={290} text={`${Math.round(big)} M`} t={t} on={c(6, 'hundred') - 0.4} s={130} bg={OR} fg="#fff" />);
  over.push(<Chip key="l" x={540} y={1190} text="THE LARGEST EVER FLOWN" t={t} on={c(6, 'largest')} off={end(6)} s={62} />, <Chip key="e1" x={540} y={255} text="21 DEC: ONE LANDING ENGINE DIDN'T LIGHT" t={t} on={c(10, 'doesn')} off={c(10, 'others') - 0.1} s={52} bg={INK} fg="#fff" />, <Chip key="e2" x={540} y={255} text="THE OTHERS MADE UP FOR IT" t={t} on={c(10, 'others') - 0.1} off={end(10)} s={60} />, <Chip key="ct" x={540} y={255} text="CAUGHT" t={t} on={on11} off={end(12)} s={84} bg={OR} fg="#fff" />, <Chip key="ca" x={255} y={262} text="CATCH IT" t={t} on={ca} s={72} bg={INK} fg="#fff" />, <Chip key="re" x={255} y={368} text="REFUEL IT" t={t} on={re} s={72} bg={BL} fg="#fff" />, <Chip key="fl" x={280} y={474} text="FLY IT AGAIN" t={t} on={fl} s={72} bg={OR} fg="#fff" />);
  if (t > thr && t < HELD) over.push(<g key="th"><Chip x={540} y={262} text="THROW AWAY" t={t} on={thr} s={92} /><line x1={330} x2={330 + 420 * L(t, thr + 0.3, thr + 0.6, 0, 1)} y1={262} y2={262} stroke={OR} strokeWidth={16} /></g>);

  // real film (2026-12-23, Bassel: "actual footage for longer periods and videos of the actual catch"): US CBP film of Flight 5 (public domain), Anne Toal's (CC BY 3.0)
  const cbp = 'REAL FOOTAGE · FLIGHT 5, OCTOBER 2024', at = 'REAL FOOTAGE · FLIGHT 5 · VIDEO: ANNE TOAL (CC BY)', Z = [1, 1.03], film = [
    {src: 't_hook.mp4', a: 0, b: half - 0.1, label: 'REAL BOOSTER CATCH, 2024 · VIDEO: ANNE TOAL (CC BY)', z: Z}, {src: 'r_climb.mp4', a: t0(6), b: end(6), label: cbp, z: Z},
    {src: 'r_return.mp4', a: FALL, b: end(12), label: 'REAL BOOSTER RETURN AND CATCH · FLIGHT 5, OCTOBER 2024', z: Z}, {src: 'r_held.mp4', a: t0(20), b: HELD, label: cbp, z: Z}, {src: 't_launch.mp4', a: HELD, b: p.seconds + 0.1, label: at, z: Z}];
  // caption chip: up to 3 words, the spoken one underlined in orange, the coming ones grey
  let cap = null;
  for (const l of S) { if (t < l.t0 - 0.1 || t > l.t1 + 0.35) continue; const ch = []; let cur = []; for (const w of l.words) { cur.push(w); if (cur.length === 3 || /[.,?!]$/.test(w[0]) || cur.map((x) => x[0]).join(' ').length > 17) { ch.push(cur); cur = []; } } if (cur.length) ch.push(cur); for (let i = 0; i < ch.length; i++) if (t >= ch[i][0][1] - 0.08 && (i + 1 >= ch.length || t < ch[i + 1][0][1] - 0.08)) cap = ch[i]; }
  return <AbsoluteFill style={{background: '#D6CEBB'}}><Img src={staticFile('star/paper.png')} style={{position: 'absolute', width: 1080, height: 1920}} />
    <svg width={1080} height={1920} style={{position: 'absolute'}}><Defs /><defs><clipPath id="sky"><rect x={0} y={0} width={1080} height={1332} /></clipPath><linearGradient id="ht"><stop offset="0" stopColor="#55524c" /><stop offset="0.32" stopColor="#d9d5c9" /><stop offset="0.6" stopColor="#8d897f" /><stop offset="1" stopColor="#2a2826" /></linearGradient></defs>{film.some((x) => f >= Math.round(x.a * fps) && f < Math.round(x.b * fps)) ? null : scene}</svg>
    {film.map((x, i) => <Sequence key={i} from={Math.round(x.a * fps)} durationInFrames={Math.max(1, Math.round(x.b * fps) - Math.round(x.a * fps))} layout="none"><Film {...x} /></Sequence>)}<svg width={1080} height={1920} style={{position: 'absolute'}}>{over}</svg>{cap ? <div style={{position: 'absolute', top: 1425, width: 1080, display: 'flex', justifyContent: 'center'}}><div style={{background: PAPER, border: `4px solid ${INK}`, padding: '8px 26px 4px', fontFamily: F1, fontSize: 84, lineHeight: 1.1, display: 'flex', columnGap: 20, textTransform: 'uppercase'}}>{cap.map((w, i) => { const now = t >= w[1] - 0.04, act = now && (i + 1 >= cap.length || t < cap[i + 1][1] - 0.04); return <span key={i} style={{color: now ? INK : '#A8A193', boxShadow: act ? `inset 0 -10px 0 ${OR}` : 'none'}}>{w[0].replace(/[.,]$/, '')}</span>; })}</div></div> : null}</AbsoluteFill>;
};

// waits for the drawings, then two animation frames so the browser has painted them
export const StarshipShort = (p) => {
  const [ok, set] = React.useState(false), [h] = React.useState(() => delayRender('paint'));
  React.useEffect(() => { let on = true; const go = () => { if (!on) return; if (Object.keys(DATA).length === Object.keys(SIZE).length) { set(true); requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => continueRender(h), 120))); } else setTimeout(go, 20); }; go(); return () => { on = false; }; }, [h]);
  return ok ? <Paint {...p} /> : null;
};
