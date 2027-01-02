// Bassel 2026-12-31 (v2 2027-01-02): Short "The dam that works like a battery" (vertical). The look of his nuclear series; no dots, grids or dashes; every shot at least 4 s;
// every move hangs on a spoken word: c(line index, 'word start', nth).
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {OR, INK, PAPER, BG, BL, SEA, F1, cl, out, back, L, tok, Txt, Chip, Flow, Pipe, Defs} from './NuclearP1';

const W = '#fff', WAT = '#3E8FD6', ROCK = '#8D8577', ROCK2 = '#A39A89';
const mix = (a, b, u) => { const h = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)), p = h(a), q = h(b); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * u)).join(',')})`; };
const Vid = ({src, a, b, z = [1.0, 1.06], pos = '50% 50%', label}) => { const t = useCurrentFrame() / 30, k = z[0] + (z[1] - z[0]) * (t / (b - a)); return <div style={{position: 'absolute', width: 1080, height: 1920, overflow: 'hidden', background: INK, opacity: a < 0.1 ? 1 : out(cl(t / 0.3))}}><OffthreadVideo src={staticFile(`nuc/${src}`)} muted style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${k})`}} />{label ? <div style={{position: 'absolute', left: 40, top: 130, background: PAPER, color: INK, fontFamily: F1, fontSize: 34, padding: '6px 16px 0', letterSpacing: 1}}>{label}</div> : null}</div>; };
const Wheel = ({x, y, r, a, f = PAPER}) => <g transform={`translate(${x} ${y}) rotate(${a})`}><circle r={r} fill={f} stroke={INK} strokeWidth={9} />{[0, 60, 120, 180, 240, 300].map((q) => <path key={q} d={`M0 0 Q${r * 0.5} ${-r * 0.5} ${r * 0.18} ${-r * 0.9} L0 ${-r * 0.92} Z`} transform={`rotate(${q})`} fill={INK} />)}<circle r={r * 0.2} fill={OR} stroke={INK} strokeWidth={5} /></g>;
const Bolt = ({x, y, k = 1, f = OR}) => <path d="M14 -70 L-44 14 H-6 L-18 70 L44 -18 H6 Z" transform={`translate(${x} ${y}) scale(${k})`} fill={f} stroke={INK} strokeWidth={7} strokeLinejoin="round" />;
const PIPE = [[770, 700], [560, 1040], [330, 1200]];
// the mountain with its two lakes; hi = how full the high lake is (0..1), dir = 1 up, -1 down, 0 still
function Mountain({t, hi, dir, day, sp}) {
  const up = 640 + 90 * (1 - hi), lo = 1170 + 70 * hi, pts = dir > 0 ? [...PIPE].reverse() : PIPE;
  return <g><rect width={1080} height={1920} fill={mix('#1D2742', SEA, day)} /><g transform={`translate(250 ${600 + 200 * day})`} opacity={1 - day}><circle r={70} fill="#F3ECD2" /><circle cx={30} cy={-16} r={60} fill={mix('#1D2742', SEA, day)} /></g><circle cx={220} cy={760 - 300 * day} r={82} fill="#F6B82A" stroke={INK} strokeWidth={7} opacity={day} />
    <path d="M0 1330 L0 1100 L330 1010 L520 720 L620 560 L700 590 L720 740 H1000 L1020 520 L1080 470 V1330 Z" fill={ROCK} stroke={INK} strokeWidth={10} strokeLinejoin="round" /><path d="M620 560 L700 590 L716 705 L640 690 L590 740 Z M1020 520 L1080 470 V640 L1020 690 Z" fill={ROCK2} />
    <path d={`M${706 + (up - 640) * 0.14} ${up} H${1007 - (up - 640) * 0.09} L1000 736 H722 Z`} fill={WAT} /><path d={`M706 640 L722 740 H1000 L1008 640`} fill="none" stroke={INK} strokeWidth={10} />
    <rect x={0} y={1100} width={300} height={160} fill={mix('#1D2742', SEA, day)} /><rect x={0} y={lo} width={300} height={1262 - lo} fill={WAT} /><path d="M0 1262 H300 V1090" fill="none" stroke={INK} strokeWidth={10} />
    <Pipe pts={PIPE} f={dir ? '#9CC8EC' : '#CFC7B6'} w={50} />{dir ? <Flow pts={pts} t={t} v={260} gap={130} f={dir > 0 ? OR : BL} s={19} /> : null}
    <rect x={300} y={1120} width={190} height={170} fill={PAPER} stroke={INK} strokeWidth={9} /><Wheel x={395} y={1205} r={62} a={sp} /><rect x={0} y={1330} width={1080} height={590} fill={BG} /><rect x={0} y={1326} width={1080} height={10} fill={INK} /></g>;
}

export const WaterShort = (p) => {
  const f = useCurrentFrame(), t = f / 30, S = p.lines;
  const c = (l, w, n = 0) => { let k = 0; for (const x of S[l].words) if (tok(x[0]).startsWith(w)) { if (k === n) return x[1]; k++; } throw new Error(`no word ${l} ${w} ${n}`); };
  const t0 = (l) => S[l].words[0][1] - 0.12, fade = (a, d = 0.35) => L(t, a, a + d, 0, 1), pop = (a, d = 0.35) => back(cl((t - a) / d));
  const art = [], over = [];
  const add = (a, b, k, fn) => { if (t >= a && t < b + 0.35) art.push(<g key={k} opacity={fade(a, 0.3) * L(t, b, b + 0.35, 1, 0)}>{fn()}</g>); };
  const chip = (x, y, text, on, off = 1e9, s = 84, bg = OR, fg = W) => <Chip key={text + on} x={x} y={y} text={text} t={t} on={on} off={off} s={s} bg={bg} fg={fg} />;
  const ch = (...a) => over.push(chip(...a));

  // v2 (Bassel's script 2027-01-02): no football pitch, a demand graph instead; the last words "because..." loop into the first line
  const UP = c(3, 'cheap') - 0.3, DAY = c(3, 'then') - 0.35, DOWN = c(3, 'drops') - 0.15, CATCH = t0(4), WHY = t0(5), IN = t0(7), HIT = c(6, 'hit') - 0.1, JUMP = c(6, 'jumped') - 0.1;
  add(t0(3), CATCH, 'mountain', () => { const hi = L(t, UP, DAY, 0.08, 1, (u) => u) - L(t, DOWN, CATCH, 0, 0.8, (u) => u), dir = t < UP ? 0 : t < DAY ? 1 : t < DOWN ? 0 : -1, day = L(t, DAY, DAY + 0.9, 0, 1), sp = -260 * Math.max(0, Math.min(t, DAY) - UP) + 520 * Math.max(0, t - DOWN), g = c(3, 'turbines') - 0.1;
    return <g><Mountain t={t} hi={hi} dir={dir} day={day} sp={sp} />{chip(800, 860, 'HIGH LAKE', c(3, 'two') - 0.1, DAY, 66, INK)}{chip(205, 1010, 'LOW LAKE', c(3, 'lakes') - 0.05, DAY, 66, INK)}{t > g ? [[560, 1250, 0.9], [650, 1210, 1.05], [745, 1250, 0.9]].map(([x, y, k], i) => <Bolt key={i} x={x} y={y} k={k * pop(g + i * 0.14) * (1 + 0.05 * Math.sin(t * 9 + i))} f="#F6B82A" />) : null}</g>; });
  // the round trip: four in, three back
  add(CATCH, WHY, 'catch', () => { const a = CATCH + 0.05, b = CATCH + 0.45, q = c(4, 'quarter') - 0.15, u = L(t, q, q + 0.6, 0, 1); return <g><rect width={1080} height={1920} fill={BG} /><Txt x={540} y={560} s={110}>ELECTRICITY IN</Txt>{[0, 1, 2, 3].map((i) => <Bolt key={i} x={210 + i * 220} y={700} k={1.45 * pop(a + i * 0.08)} />)}
    <rect x={120} y={842} width={840} height={10} fill={INK} /><Txt x={540} y={980} s={110}>ELECTRICITY BACK</Txt>{[0, 1, 2, 3].map((i) => t < b + i * 0.08 ? null : <g key={i} opacity={i === 3 ? 1 - 0.75 * u : 1}><Bolt x={210 + i * 220} y={1130} k={1.45 * pop(b + i * 0.08)} f={i === 3 ? '#C9BFA9' : '#F6B82A'} />{i === 3 && u > 0 ? <path d={`M790 1050 L${790 + 160 * u} ${1050 + 160 * u}`} stroke={INK} strokeWidth={20} strokeLinecap="round" /> : null}</g>)}</g>; });
  // demand in Britain: a calm line, then the jump (the shape is a drawing, the 2,800 MW is the real record)
  add(WHY, IN, 'graph', () => {
    const X0 = 130, X1 = 960, base = 1010, top = 640, xJ = 640, yOf = (x) => base - 16 * Math.sin(x / 62) - 9 * Math.sin(x / 27) - (base - top) * out(cl((x - xJ) / 150)) + 34 * out(cl((x - xJ - 190) / 130));
    const head = t < JUMP ? L(t, WHY - 0.3, JUMP, X0 + 90, xJ, (u) => 1 - (1 - u) ** 1.5) : L(t, JUMP, JUMP + 1.5, xJ, X1 - 65, (u) => u), P = []; for (let x = X0; x < head; x += 5) P.push(`${x} ${yOf(x).toFixed(1)}`); P.push(`${head} ${yOf(head).toFixed(1)}`);
    const u = L(t, JUMP + 0.4, JUMP + 1.0, 0, 1), hot = t > JUMP, ev = c(6, 'penalty') - 0.1, kt = c(6, 'kettles') - 0.2;
    return <g><rect width={1080} height={1920} fill={BG} /><rect x={60} y={500} width={960} height={720} fill={PAPER} stroke={INK} strokeWidth={10} /><Txt x={100} y={574} s={62} a="start">ELECTRICITY DEMAND IN BRITAIN</Txt>
      <path d={`M${P.join(' L')} L${head} 1130 L${X0} 1130 Z`} fill={hot ? OR : WAT} opacity={0.22} /><path d={`M${X0} 620 V1130 H${X1 + 20}`} fill="none" stroke={INK} strokeWidth={10} strokeLinejoin="round" /><path d={`M${P.join(' L')}`} fill="none" stroke={hot ? OR : WAT} strokeWidth={16} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={head} cy={yOf(head)} r={(hot ? 20 : 16) + 3 * Math.sin(t * 8)} fill={hot ? OR : WAT} stroke={INK} strokeWidth={7} /><Txt x={X1 + 10} y={1190} s={46} a="end">TIME</Txt>
      {t > ev ? <g opacity={fade(ev)}><rect x={xJ - 4} y={740} width={8} height={390} fill={INK} /><Txt x={xJ - 22} y={790} s={54} a="end">SHOOTOUT ENDS</Txt></g> : null}
      {u > 0 ? <g opacity={u}><path d={`M${X1 + 8} ${base} V${base - (base - top - 34) * u}`} stroke={INK} strokeWidth={10} /><path d={`M${X1 - 14} ${base} H${X1 + 30} M${X1 - 14} ${top + 34} H${X1 + 30}`} stroke={INK} strokeWidth={10} opacity={u > 0.95 ? 1 : 0} /></g> : null}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => t < kt + i * 0.09 ? null : <g key={i} transform={`translate(${156 + i * 128} 1312) scale(${0.92 * pop(kt + i * 0.09)})`}><path d="M-34 38 L-26 -22 Q0 -40 26 -22 L34 38 Z" fill={t > HIT ? OR : PAPER} stroke={INK} strokeWidth={7} strokeLinejoin="round" /><path d="M32 -8 Q54 -4 50 24 M-29 2 L-50 -14" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" /><circle cy={-38} r={7} fill={INK} />{t > HIT ? <path d={`M-52 ${-28 - 6 * Math.sin(t * 5 + i)} q-8 -12 0 -22 q8 -10 0 -20`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.65} /> : null}</g>)}</g>; });
  // inside the mountain in Wales
  add(IN, p.seconds + 1, 'wales', () => { const s = c(7, 'surge') - 0.1, e = c(7, 'twelve') + 0.15, u = L(t, s, e, 0, 1, (v) => v), mw = Math.round(1300 * u), sec = Math.round(12 * u); return <g><rect width={1080} height={1920} fill={SEA} /><path d="M0 1330 V900 L250 640 L430 420 L560 520 L700 400 L900 700 L1080 860 V1330 Z" fill={ROCK} stroke={INK} strokeWidth={10} strokeLinejoin="round" /><path d="M430 420 L560 520 L500 640 L420 560 L330 640 Z M700 400 L900 700 L800 690 L720 560 Z" fill={ROCK2} />
    <path d="M110 1290 V1080 Q540 890 970 1080 V1290 Z" fill={INK} /><path d="M140 1262 V1098 Q540 926 940 1098 V1262 Z" fill="#3A3733" />{[0, 1, 2, 3, 4, 5].map((i) => <Wheel key={i} x={215 + i * 130} y={1180} r={52} a={60 * t + i * 20 + (t < s ? 0 : t < e ? 900 * (t - s) ** 2 / (e - s) : 900 * (e - s) + 1800 * (t - e))} f={u > 0.02 ? '#F6B82A' : PAPER} />)}<rect x={0} y={1330} width={1080} height={590} fill={BG} /><rect x={0} y={1326} width={1080} height={10} fill={INK} />
    {t > s - 0.2 ? <g transform={`translate(540 760) scale(${pop(s - 0.2)})`}><rect x={-370} y={-150} width={740} height={270} fill={PAPER} stroke={INK} strokeWidth={9} /><Txt x={0} y={20} s={190} f={OR}>{`${mw.toLocaleString('en-US')}${u >= 1 ? '+' : ''} MW`}</Txt><Txt x={0} y={100} s={76}>{`${sec} SECOND${sec === 1 ? '' : 'S'}`}</Txt></g> : null}</g>; });

  const film = [{src: 'final.mp4', a: 0, b: t0(1)}, {src: 'open.mp4', a: t0(1), b: t0(2)}, {src: 'city.mp4', a: t0(2), b: t0(3)}];
  ch(540, 300, "WORLD'S BIGGEST BATTERY", -1, c(0, 'made') - 0.1, 104, INK); ch(540, 300, 'NOT LITHIUM', c(0, 'made') - 0.05, c(0, 'water') - 0.1, 130, INK); ch(540, 320, 'WATER', c(0, 'water') - 0.05, t0(1), 230);
  ch(540, 300, 'EVERY NIGHT', c(1, 'every') - 0.05, c(1, 'pumps') - 0.15, 130, INK); ch(540, 300, 'IT PUMPS ITS WATER', c(1, 'pumps') - 0.1, t0(2), 118, INK); ch(540, 452, 'BACK UP', c(1, 'back') - 0.1, t0(2), 150);
  ch(540, 300, 'HARD TO STORE', c(2, 'tough') - 0.1, c(2, 'overnight') - 0.1, 120, INK); ch(540, 300, 'AT NIGHT: TOO MUCH', c(2, 'overnight') - 0.05, t0(3), 116);
  ch(540, 250, 'TWO LAKES', c(3, 'two') - 0.1, UP, 120, INK); ch(540, 250, 'CHEAP POWER: PUMP UP', UP + 0.05, DAY, 104); ch(540, 250, 'LET IT FALL', DAY + 0.05, c(3, 'turbines') - 0.1, 130, INK); ch(540, 250, 'ELECTRICITY AGAIN', c(3, 'turbines') - 0.05, CATCH, 116);
  ch(540, 300, 'THE ROUND TRIP', CATCH + 0.05, c(4, 'quarter') - 0.15, 120, INK); ch(540, 300, 'A QUARTER IS LOST', c(4, 'quarter') - 0.1, WHY, 120);
  ch(540, 300, 'SO WHY BOTHER?', WHY + 0.05, c(5, 'sudden') - 0.1, 126, INK); ch(540, 300, 'SUDDEN SPIKES', c(5, 'sudden') - 0.05, c(6, 'in') - 0.1, 126); ch(540, 300, 'WORLD CUP 1990', c(6, 'in') - 0.05, c(6, 'millions') - 0.1, 126, INK);
  ch(540, 300, 'MILLIONS OF KETTLES', c(6, 'millions') - 0.05, JUMP, 112, INK); ch(540, 300, '+2,800 MEGAWATTS', JUMP + 0.05, IN, 126);
  ch(540, 250, 'INSIDE A MOUNTAIN IN WALES', c(7, 'mountain') - 0.1, c(7, 'surge') - 0.1, 84, INK); ch(540, 250, 'FROM STANDBY', c(7, 'surge') - 0.05, c(7, 'about') - 0.1, 116, INK); ch(540, 250, 'IN ABOUT 12 SECONDS', c(7, 'about') - 0.05, 1e9, 112);
  let cap = null;
  for (const l of S) { if (t < l.words[0][1] - 0.1 || t > l.t1 + 0.3) continue; const cs = []; let cur = [];
    for (const w of l.words) { cur.push(w); if (cur.length === 3 || /[.,?!]$/.test(w[0]) || cur.map((x) => x[0]).join(' ').length > 17) { cs.push(cur); cur = []; } } if (cur.length) cs.push(cur);
    for (let i = 0; i < cs.length; i++) if (t >= cs[i][0][1] - 0.08 && (i + 1 >= cs.length || t < cs[i + 1][0][1] - 0.08)) cap = cs[i]; }
  return <AbsoluteFill style={{background: BG}}>
    {film.map((x) => <Sequence key={x.src} from={Math.round(x.a * 30)} durationInFrames={Math.max(1, Math.round(x.b * 30) - Math.round(x.a * 30) + 10)} layout="none"><Vid {...x} /></Sequence>)}
    <svg width={1080} height={1920} style={{position: 'absolute'}}><Defs />{art}{over}</svg>
    {cap ? <div style={{position: 'absolute', top: 1410, width: 1080, display: 'flex', justifyContent: 'center'}}><div style={{background: PAPER, border: `4px solid ${INK}`, padding: '10px 30px 4px', display: 'flex', gap: 20, fontFamily: F1, fontSize: 88, letterSpacing: 1}}>{cap.map((w, i) => { const on = t >= w[1] - 0.05, now = on && (i + 1 >= cap.length || t < cap[i + 1][1] - 0.05); return <span key={i} style={{color: on ? INK : '#A79F90', borderBottom: `9px solid ${now ? OR : 'transparent'}`, lineHeight: 1}}>{w[0].toUpperCase()}</span>; })}</div></div> : null}
  </AbsoluteFill>;
};
