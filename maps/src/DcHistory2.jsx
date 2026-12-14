// DcHistory2.jsx: "The Hidden Factories Behind AI", Chapter 2: Inside a Data Center (Bassel approved chapter 1 on 2026-12-02 14:43 and
// said to start chapter 2). Joins chapter 1 with no opening and no fade (his 11:40 rule: one continuous film). Written by Ocean (Opus).
// Same look and rules as DcHistory1: a new picture at most every ~2.5 s, labels shown not spoken, everything above y 900 (captions).
// Photos (content/project-6/long/footage/dc2/credits.json): NOIRLab/NSF/AURA (CC BY 4.0), NERSC and CERN data centres (CC0), Jemimus
// (CC BY 2.0), Legrand rack (CC0), ChrisDag GPU cluster (CC BY 2.0), heat sinks (Mike Babcock, walknboston, CC BY 2.0), fans (PD, CC0),
// Cisco switch (PD), lab cables (Kbh3rd, CC BY 4.0), Superman cluster (Patrick Finnegan, CC BY 2.0), cooling tower and roof (Rsparks3,
// CC0), air handlers (Alf van Beem, CC0), substations (David Ratledge; Novoklimov, CC BY 4.0), backup batteries (Jelson25, CC BY 3.0),
// a data center generator (Mikael Haggstrom, CC0), aerial photos of French data centres (IGN, public domain).
// Facts: content/project-6/long/dc-ch2/script.json "sources". Pure function of the frame.
import React from 'react';
import {V} from './dcvCredits';
import {AbsoluteFill, Easing, useCurrentFrame, useVideoConfig} from 'remotion';
import {G2Power} from './DcFix';
import {FloorPlan, Nv1, Nv2, NvUsers, NvData, NvRace, NvBan, NvEra} from './DcV3';
import {Grid, Film, Slides, Tag, Chip, Scene, Rack, makeAt, ease, pop, clamp01, lerp, rnd, CC, W, H, BG, BLUE, CYAN, AMBER, WHITE, GREY, RED, BIG, SMALL, XF} from './DcHistory1';

const D = 'fs/dc2/';
const PD = 'Photo: Wikimedia Commons, public domain', Z0 = (who) => `Photo: ${who} / Wikimedia Commons, CC0`;
const NOIR = CC('NOIRLab/NSF/AURA/T. Slovinsky', 'CC BY 4.0'), JEM = CC('Jemimus');
const IGN = 'Aerial photo: IGN (France) / Wikimedia Commons, public domain';

// ---------- drawn pieces ----------
function Server({x, y, w = 520, h = 56, lit = 1, t, seed = 0}) {   // one server seen from the front, like a drawer
  return (
    <g transform={`translate(${x},${y})`}>
      <rect width={w} height={h} rx={6} fill="#182334" stroke="#3A4E68" strokeWidth={3} />
      {Array.from({length: 12}, (_, i) => <rect key={i} x={14 + i * 16} y={12} width={9} height={h - 24} rx={2} fill="#0B121C" />)}
      <rect x={w - 160} y={14} width={90} height={h - 28} rx={4} fill="#0B121C" />
      <circle cx={w - 46} cy={h / 2} r={6} fill={rnd(seed + Math.floor(t * 5)) < 0.6 * lit ? CYAN : '#1B2A3A'} />
      <circle cx={w - 26} cy={h / 2} r={6} fill={rnd(seed * 7 + Math.floor(t * 3)) < 0.4 * lit ? AMBER : '#1B2A3A'} />
    </g>
  );
}
function Label({x, y, tx, ty, text, k, color = CYAN}) {   // a part's name with a line to it, drawn on its word
  if (k <= 0) return null;
  const p = clamp01(k * 1.4), bw = text.length * 21 + 28, left = tx < x;
  const ex = left ? tx + bw - 12 : tx - 12;
  return (
    <g opacity={p}>
      <line x1={x} y1={y} x2={lerp(x, ex, p)} y2={lerp(y, ty - 10, p)} stroke={color} strokeWidth={4} />
      <circle cx={x} cy={y} r={9} fill={color} />
      <rect x={tx - 12} y={ty - 36} width={bw} height={52} rx={10} fill={BG} stroke={color} strokeWidth={3} />
      <text x={tx + 2} y={ty} fill={color} fontFamily={BIG} fontSize={30}>{text}</text>
    </g>
  );
}
function House({x, y, s = 1, on}) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M -40 0 L 0 -36 L 40 0 L 40 44 L -40 44 Z" fill={on ? '#2A3A50' : '#141E2C'} stroke={on ? AMBER : '#33445A'} strokeWidth={4} />
      <rect x={-12} y={14} width={24} height={30} fill={on ? AMBER : '#1B2A3A'} />
    </g>
  );
}

// ---------- scenes, one per line ----------
function C0({t, a, b}) {   // the noise: thousands of fans
  const ring = (k) => ((t - a) * 0.6 + k / 3) % 1;
  return (
    <Scene t={t} a={a} b={b} fadeIn={false}>
      <Slides t={t} a={a} b={b} pics={[V('hall-walk-1', 0), V('technician-racks-1', 3)]} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {[0, 1, 2].map((k) => <circle key={k} cx={960} cy={440} r={80 + ring(k) * 520} fill="none" stroke={WHITE} strokeWidth={4} opacity={0.35 * (1 - ring(k))} />)}
      </svg>
    </Scene>
  );
}
function C1({t, at, a, b}) {   // halls and racks
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={b} pics={[{src: D + 'noirlab-0402.jpg', credit: NOIR}, {src: D + 'cern-dc-2.jpg', credit: Z0('Mramoeba')}, {src: D + 'racks-jemimus.jpg', credit: JEM, pos: '50% 40%'}]} />
      <Tag t={t} a={at(1, 'racks') - 0.2}>RACKS</Tag>
    </Scene>
  );
}
function C2({t, at, a, b}) {   // servers stacked like drawers
  const pics = at(2, 'computer') - 0.2;
  const hold = ease(t, pics, 0.5);   // Bassel 12-14: stays drawn: the drawer comes out and stays out, 'A SERVER'
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <rect x={680} y={80} width={560} height={800} rx={10} fill="#101824" stroke="#3A4E68" strokeWidth={5} />
        {Array.from({length: 12}, (_, i) => {
          const k = ease(t, a + 0.15 + i * 0.22, 0.4, Easing.out(Easing.back(1.4)));
          const out = i === 5 ? Math.max(ease(t, at(2, 'drawers') - 0.1, 0.5) * (1 - ease(t, at(2, 'drawers') + 1.2, 0.5)), hold) * 220 : 0;
          return <g key={i} opacity={Math.min(1, k * 2)} transform={`translate(${(1 - k) * 600 + out},0)`}><Server x={700} y={100 + i * 64} t={t} seed={i} /></g>;
        })}
      </svg>
      <Tag t={t} a={a + 0.3} until={pics}>ONE RACK</Tag>
      <Tag t={t} a={pics + 0.2} color={CYAN}>A SERVER</Tag>
    </Scene>
  );
}
function C3({t, at, a, b}) {   // inside a server: processors, memory, storage, network cards (labels on their words)
  const k0 = ease(t, a, 0.5);
  const kp = ease(t, at(3, 'processors') - 0.1, 0.5), km = ease(t, at(3, 'memory') - 0.1, 0.5),
        ks = ease(t, at(3, 'storage') - 0.1, 0.5), kn = ease(t, at(3, 'network') - 0.1, 0.5);
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g opacity={k0} transform={`translate(960,470) scale(${0.92 + 0.08 * k0}) translate(-960,-470)`}>
          {/* a server seen from above, its lid off */}
          <rect x={560} y={130} width={800} height={680} rx={14} fill="#121B28" stroke="#4A5A70" strokeWidth={6} />
          {[0, 1, 2, 3, 4, 5].map((i) => <g key={i}><circle cx={640 + i * 128} cy={180} r={30} fill="#0B0E12" stroke="#4A525C" strokeWidth={3} />
            <g transform={`translate(${640 + i * 128},180) rotate(${t * 900 + i * 40})`}>{[0, 1, 2, 3].map((q) => <rect key={q} x={-4} y={-26} width={8} height={22} fill={BLUE} transform={`rotate(${q * 90})`} />)}</g></g>)}
          {[0, 1].map((i) => <g key={i}><rect x={640 + i * 300} y={300} width={170} height={170} rx={10} fill="#22303F" stroke={kp > 0 ? CYAN : '#3A4A60'} strokeWidth={4} />
            {Array.from({length: 7}, (_, j) => <rect key={j} x={655 + i * 300 + j * 22} y={315} width={14} height={140} rx={3} fill="#33465E" />)}</g>)}
          {Array.from({length: 8}, (_, i) => <rect key={i} x={i < 4 ? 822 + i * 28 : 1122 + (i - 4) * 28} y={290} width={12} height={190} rx={3} fill={km > 0 ? '#1E3A12' : '#1A2633'} stroke={km > 0 ? GREEN2 : '#2E3E52'} strokeWidth={2} />)}
          {[0, 1, 2, 3].map((i) => <rect key={i} x={650 + i * 120} y={600} width={100} height={150} rx={8} fill="#1A2633" stroke={ks > 0 ? AMBER : '#2E3E52'} strokeWidth={4} />)}
          {[0, 1].map((i) => <rect key={i} x={1180} y={560 + i * 110} width={150} height={80} rx={6} fill="#1A1020" stroke={kn > 0 ? RED : '#2E3E52'} strokeWidth={4} />)}
        </g>
        <Label k={kp} x={725} y={385} tx={60} ty={300} text="PROCESSORS" />
        <Label k={km} x={1150} y={300} tx={1410} ty={200} text="MEMORY" color={GREEN2} />
        <Label k={ks} x={700} y={675} tx={60} ty={760} text="STORAGE" color={AMBER} />
        <Label k={kn} x={1330} y={640} tx={1410} ty={560} text="NETWORK CARDS" color={RED} />
      </svg>
    </Scene>
  );
}
const GREEN2 = '#8BE06A';
function C4({t, at, a, b}) {   // cables and fiber, drawn (Bassel 12-14): racks tied together, light pulses along the lines
  const k = ease(t, a + 0.1, 1.6, Easing.inOut(Easing.cubic));
  const xs = [330, 650, 970, 1290, 1610];
  const lines = [];
  xs.forEach((x, i) => xs.forEach((y, j) => { if (j > i) lines.push([x, j - i, i]); }));
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {xs.map((x, i) => <Rack key={i} x={x - 60} y={470} w={120} h={330} t={t} seed={i + 4} />)}
        {lines.map(([x, d, i], q) => {
          const x2 = x + d * 320, h = 70 + d * 55, p = `M ${x} 470 C ${x} ${470 - h} ${x2} ${470 - h} ${x2} 470`, len = d * 320 + h * 1.4;
          const kk = clamp01(k * 1.6 - q * 0.06), col = q % 2 ? CYAN : AMBER;
          const pu = ((t - a) * 0.7 + q * 0.17) % 1;
          return <g key={q}><path d={p} fill="none" stroke={col} strokeOpacity={0.55} strokeWidth={5} strokeDasharray={`${len * kk} ${len * 2}`} />
            {kk >= 1 ? <path d={p} fill="none" stroke={WHITE} strokeWidth={7} strokeDasharray={`26 ${len * 3}`} strokeDashoffset={-pu * len} strokeLinecap="round" /> : null}</g>;
        })}
      </svg>
      <Tag t={t} a={a + 0.3}>CABLES · FIBER OPTICS</Tag>
    </Scene>
  );
}
function C5({t, at, a, b}) {   // heat, then the cold aisle and the hot aisle
  const rows = at(5, 'rows') - 0.3;
  if (t < rows) {   // Bassel 12-14: cooling = animations: the racks glow and the heat rises
    const g = ease(t, a + 0.2, Math.max(1, rows - a - 0.6));
    return (
      <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><radialGradient id="c5h"><stop offset="0" stopColor={RED} stopOpacity={0.55} /><stop offset="1" stopColor={RED} stopOpacity={0} /></radialGradient></defs>
          {[0, 1, 2, 3].map((i) => <g key={i}><ellipse cx={510 + i * 300} cy={560} rx={190} ry={260} fill="url(#c5h)" opacity={g} /><Rack x={450 + i * 300} y={380} w={120} h={360} t={t} seed={i} /></g>)}
          {Array.from({length: 14}, (_, i) => { const q = ((t - a) * 0.45 + i / 14) % 1, x = 470 + (i % 4) * 300 + 40 * Math.sin(i * 2.1 + q * 6);
            return <path key={i} d={`M ${x} ${380 - q * 300} q 18 -20 0 -40 q -18 -20 0 -40`} stroke={RED} strokeWidth={6} fill="none" strokeLinecap="round" opacity={g * 0.8 * Math.sin(q * Math.PI)} />; })}
        </svg>
        <Tag t={t} a={a + 0.3} color={RED}>HEAT</Tag>
      </Scene>
    );
  }
  const flow = (t - rows) * 1.2;
  const cold = ease(t, at(5, 'cold') - 0.2, 0.4), hot = ease(t, at(5, 'hot') - 0.2, 0.4);
  // two rows of racks seen from the side: cold air in at the fronts (the middle aisle), hot air out at the backs
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute', transform: 'scale(1.3)', transformOrigin: '960px 500px'}}>
        <rect x={260} y={700} width={1400} height={14} fill="#2A3A50" />
        {[0, 1].map((r) => <Rack key={r} x={r ? 1060 : 670} y={300} w={190} h={400} t={t} seed={r * 3} />)}
        {/* cold aisle in the middle: blue arrows going into the fronts */}
        {cold > 0 ? Array.from({length: 6}, (_, i) => {
          const q = (flow + i / 6) % 1;
          const dirR = i % 2;
          const x = 860 + (dirR ? 1 : -1) * q * 180;
          return <g key={i} opacity={cold * (1 - Math.abs(q - 0.5))}><path d={`M ${x} ${360 + (i % 3) * 110} l ${dirR ? 34 : -34} 0`} stroke={CYAN} strokeWidth={10} strokeLinecap="round" />
            <path d={`M ${x + (dirR ? 34 : -34)} ${360 + (i % 3) * 110} l ${dirR ? -16 : 16} -12 m 0 24 l ${dirR ? 16 : -16} -12`} stroke={CYAN} strokeWidth={8} fill="none" /></g>;
        }) : null}
        {/* hot air out of the backs, rising */}
        {hot > 0 ? Array.from({length: 8}, (_, i) => {
          const q = (flow * 0.8 + i / 8) % 1;
          const side = i % 2 ? 1 : -1;
          const x = side > 0 ? 1270 + q * 160 : 410 - q * 160;
          return <circle key={i} cx={x} cy={640 - q * 380 - (i % 4) * 30} r={14 + q * 16} fill={RED} opacity={hot * 0.55 * (1 - q)} />;
        }) : null}
        <text x={960} y={250} textAnchor="middle" fill={CYAN} fontFamily={BIG} fontSize={44} opacity={cold}>COLD AISLE</text>
        <text x={300} y={250} textAnchor="middle" fill={RED} fontFamily={BIG} fontSize={44} opacity={hot}>HOT</text>
        <text x={1620} y={250} textAnchor="middle" fill={RED} fontFamily={BIG} fontSize={44} opacity={hot}>HOT</text>
      </svg>
    </Scene>
  );
}
function C6({t, at, a, b}) {   // chillers and cooling towers, drawn; the one real cooling clip in the last seconds (Bassel 12-14)
  const real = b - 1.9, k = ease(t, a, 0.6), flow = (t - a) * 1.1;
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <rect x={260} y={420} width={760} height={380} rx={12} fill="#0E1B2C" stroke={BLUE} strokeWidth={4} opacity={k} />
        {[0, 1, 2].map((i) => <Rack key={i} x={330 + i * 230} y={470} w={120} h={300} t={t} seed={i + 2} />)}
        <path d="M 1020 520 L 1240 520 L 1240 300 L 1400 300" stroke={RED} strokeWidth={22} fill="none" opacity={k} strokeLinejoin="round" />
        <path d="M 1400 360 L 1300 360 L 1300 600 L 1020 600" stroke={CYAN} strokeWidth={22} fill="none" opacity={k} strokeLinejoin="round" />
        <path d="M 1020 520 L 1240 520 L 1240 300 L 1400 300" stroke={WHITE} strokeWidth={8} fill="none" strokeDasharray="20 40" strokeDashoffset={-flow * 120} opacity={0.7 * k} />
        <path d="M 1400 360 L 1300 360 L 1300 600 L 1020 600" stroke={WHITE} strokeWidth={8} fill="none" strokeDasharray="20 40" strokeDashoffset={-flow * 120} opacity={0.7 * k} />
        {/* the cooling tower on the right */}
        <path d="M 1430 640 C 1470 470 1470 380 1440 240 L 1700 240 C 1670 380 1670 470 1710 640 Z" fill="#1A2738" stroke={GREY} strokeWidth={5} opacity={k} />
        {Array.from({length: 7}, (_, i) => { const q = ((t - a) * 0.35 + i / 7) % 1;
          return <circle key={i} cx={1570 + 50 * Math.sin(i * 1.7) + q * 60} cy={230 - q * 200} r={40 + q * 70} fill="#C8D3DE" opacity={0.35 * (1 - q) * k} />; })}
        <text x={1570} y={700} textAnchor="middle" fill={GREY} fontFamily={BIG} fontSize={34} opacity={k}>COOLING TOWER</text>
        <text x={640} y={850} textAnchor="middle" fill={BLUE} fontFamily={BIG} fontSize={34} opacity={k}>THE HALL</text>
        <text x={1130} y={490} textAnchor="middle" fill={RED} fontFamily={BIG} fontSize={28} opacity={k}>HOT OUT</text>
        <text x={1130} y={650} textAnchor="middle" fill={CYAN} fontFamily={BIG} fontSize={28} opacity={k}>COLD IN</text>
      </svg>
      {t >= real - 0.3 ? <AbsoluteFill style={{opacity: ease(t, real - 0.3, 0.3, Easing.linear)}}><Film t={t} a={real - 0.3} src={V('cooling-towers-steam-1', 0).src} from={0} credit={V('cooling-towers-steam-1', 0).credit} zoom={[1.03, 1.1]} /></AbsoluteFill> : null}
    </Scene>
  );
}
function C7({t, at, a, b}) {   // power from the grid, through its own substation
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={b} pics={[{src: D + 'switchyard-750kv.png', credit: CC('Novoklimov', 'CC BY 4.0')}, {src: D + 'substation-norris.jpg', credit: CC('David Ratledge', 'CC BY 4.0')}, {src: D + 'air-handler-2.jpg', credit: Z0('Alf van Beem'), zoom: [1.3, 1.15]}]} />
      <Tag t={t} a={at(7, 'substation') - 0.2}>A SUBSTATION</Tag>
    </Scene>
  );
}
function C8({t, at, a, b, fps}) {   // grid fails: batteries at once, generators within seconds
  const pics = at(8, 'diesel') + 0.9;
  const fail = ease(t, at(8, 'fails') - 0.1, 0.3), bat = ease(t, at(8, 'batteries') - 0.1, 0.4), gen = ease(t, at(8, 'generators') - 0.1, 0.4);
  if (t >= pics) return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={pics} b={b} pics={[V('battery-room-1', 0), V('generator-engine-1', 0)]} />
    </Scene>
  );
  const node = (x, label, k, col, sub) => (
    <g transform={`translate(${x},430)`} opacity={0.25 + 0.75 * k}>
      <rect x={-150} y={-110} width={300} height={220} rx={18} fill="#121B28" stroke={col} strokeWidth={5} />
      <text y={-20} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={38}>{label}</text>
      <text y={40} textAnchor="middle" fill={col} fontFamily={SMALL} fontWeight={800} fontSize={28}>{sub}</text>
    </g>
  );
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute', transform: 'scale(1.15)', transformOrigin: '960px 430px'}}>
        {node(360, 'THE GRID', 1, fail > 0.5 ? RED : CYAN, fail > 0.5 ? 'OFF' : 'ON')}
        {node(960, 'BATTERIES', bat, AMBER, 'AT ONCE')}
        {node(1560, 'GENERATORS', gen, AMBER, 'IN SECONDS')}
        {fail > 0 ? <path d="M 300 330 L 420 530 M 420 330 L 300 530" stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={fail} /> : null}
        <line x1={510} y1={430} x2={810} y2={430} stroke={bat > 0 ? AMBER : '#2A3A50'} strokeWidth={8} strokeDasharray="18 14" strokeDashoffset={-t * 80} />
        <line x1={1110} y1={430} x2={1410} y2={430} stroke={gen > 0 ? AMBER : '#2A3A50'} strokeWidth={8} strokeDasharray="18 14" strokeDashoffset={-t * 80} />
      </svg>
    </Scene>
  );
}
function C9({t, at, a, b}) {   // locked doors, guards, few people inside
  const lock = ease(t, at(9, 'locked') - 0.2, 0.4), fence = ease(t, at(9, 'guards') - 0.3, 1.2), few = ease(t, at(9, 'few') - 0.2, 0.4);
  const sweep = Math.sin((t - a) * 1.6) * 30;
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute', transform: 'scale(1.22)', transformOrigin: '960px 480px'}}>
        {/* the building, a fence drawn round it, a camera sweeping, a door that locks */}
        <rect x={560} y={300} width={800} height={420} rx={10} fill="#162232" stroke="#3A4E68" strokeWidth={5} />
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={610 + i * 150} y={350} width={100} height={60} rx={6} fill="#0E1724" />)}
        <rect x={900} y={560} width={120} height={160} rx={6} fill="#0B121C" stroke={lock > 0.5 ? RED : '#3A4E68'} strokeWidth={5} />
        <g transform="translate(960,620)" opacity={lock}>
          <rect x={-26} y={0} width={52} height={40} rx={6} fill={RED} />
          <path d={`M -16 0 L -16 ${-16 + (1 - lock) * -14} A 16 16 0 0 1 16 ${-16 + (1 - lock) * -14} L 16 0`} fill="none" stroke={RED} strokeWidth={8} />
        </g>
        <rect x={420} y={180} width={1080} height={600} fill="none" stroke={GREY} strokeWidth={4} strokeDasharray={`${3400 * fence} 3400`} />
        {Array.from({length: 28}, (_, i) => i / 28 < fence ? <line key={i} x1={420 + (i % 14) * 83} y1={i < 14 ? 170 : 770} x2={420 + (i % 14) * 83} y2={i < 14 ? 200 : 800} stroke={GREY} strokeWidth={4} /> : null)}
        <g transform={`translate(1400,300) rotate(${sweep})`} opacity={fence}>
          <rect x={-30} y={-16} width={70} height={32} rx={6} fill="#2A3A50" stroke={WHITE} strokeWidth={3} />
          <path d="M 40 -10 L 260 -80 L 260 80 L 40 10 Z" fill={AMBER} opacity={0.12} />
        </g>
        {few > 0 ? [0, 1].map((i) => <g key={i} opacity={few} transform={`translate(${780 + i * 360},${760 + Math.sin(t * 3 + i) * 2})`}>
          <circle cy={-60} r={18} fill={CYAN} /><rect x={-16} y={-40} width={32} height={50} rx={10} fill={CYAN} /></g>) : null}
      </svg>
      <Tag t={t} a={a + 0.3}>SECURITY</Tag>
    </Scene>
  );
}
function C10({t, at, a, b, fps}) {   // about 1,300 hyperscale data centers
  const n = Math.round(1300 * Easing.out(Easing.cubic)(clamp01((t - at(10, 'thirteen') + 0.3) / 1.4)));
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={b} pics={[V('dc-aerial-2', 4), {src: D + 'aerial-data4.png', credit: IGN}, V('dc-aerial-1', 3), {src: D + 'aerial-equinix.png', credit: IGN}]} />
      {t > at(10, 'thirteen') - 0.3 ? (
        <div style={{position: 'absolute', left: 60, top: 640, background: 'rgba(6,11,20,0.85)', border: `3px solid ${AMBER}`, borderRadius: 16, padding: '14px 30px',
          opacity: ease(t, at(10, 'thirteen') - 0.3, 0.3)}}>
          <div style={{fontFamily: BIG, fontSize: 84, color: WHITE, lineHeight: 1}}>~{n.toLocaleString('en-US')}</div>
          <div style={{fontFamily: SMALL, fontWeight: 800, fontSize: 26, color: AMBER, letterSpacing: 2}}>HYPERSCALE DATA CENTERS</div>
        </div>
      ) : null}
      <Tag t={t} a={a + 0.3}>DATA CENTERS SEEN FROM ABOVE</Tag>
    </Scene>
  );
}
function C11({t, a, b}) {   // then AI changed it
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={b} each={1.7} pics={[V('liquid-cooling-board-1', 0), V('liquid-cooling-board-3', 0)]} />
      <Tag t={t} a={a + 0.2} color={CYAN}>AI</Tag>
    </Scene>
  );
}
// the two racks compared (C12 then C13 on the same picture)
function Power({t, at, a}) {
  const k8 = ease(t, at(12, 'eight') - 0.1, 0.8), homes = at(12, 'half') - 0.2;
  const ai = ease(t, at(13, 'hundred') - 0.4, 1.6, Easing.out(Easing.cubic));
  const air = ease(t, at(13, 'Air') - 0.1, 0.4);
  const maxH = 620, per = maxH / 110;   // 110 kW at the top
  return (
    <svg width={W} height={H} style={{position: 'absolute', transform: 'scale(1.12)', transformOrigin: '960px 560px'}}>
      <line x1={200} y1={820} x2={1720} y2={820} stroke="#2A3A50" strokeWidth={4} />
      {/* an ordinary rack */}
      <Rack x={300} y={460} w={150} h={360} t={t} seed={3} />
      <rect x={490} y={820 - 8 * per * k8} width={90} height={8 * per * k8} fill={CYAN} />
      <text x={535} y={800 - 8 * per * k8} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={44} opacity={k8}>~8 kW</text>
      {Array.from({length: 6}, (_, i) => <g key={i} opacity={ease(t, homes + i * 0.15, 0.3)}><House x={330 + (i % 3) * 100} y={300 + Math.floor(i / 3) * 100} s={0.9} on /></g>)}
      {/* an AI rack */}
      {ai > 0 || t > at(13, 'rack') - 0.3 ? <g opacity={ease(t, at(13, 'rack') - 0.3, 0.4)}>
        <Rack x={1100} y={460} w={150} h={360} t={t} seed={9} />
        <rect x={1100} y={460} width={150} height={360} rx={6} fill={RED} opacity={0.15 + 0.1 * Math.sin(t * 6) * air} />
        <rect x={1290} y={820 - 100 * per * ai} width={90} height={100 * per * ai} fill={RED} />
        <text x={1335} y={800 - 100 * per * ai} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={44} opacity={ai}>100+ kW</text>
        <text x={1175} y={870} textAnchor="middle" fill={RED} fontFamily={BIG} fontSize={30}>AI RACK</text>
      </g> : null}
      <text x={375} y={870} textAnchor="middle" fill={CYAN} fontFamily={BIG} fontSize={30}>ORDINARY RACK</text>
    </svg>
  );
}
function C12({t, at, a, b}) {
  return <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} /><Power t={t} at={at} a={a} /></Scene>;
}
function C13({t, at, a, b}) {
  return <Scene t={t} a={a} b={b} fadeIn={false}><Grid t={t} o={0.3} /><Power t={t} at={at} a={a} /></Scene>;
}
function C14({t, at, a, b}) {   // liquid straight onto the chips
  const k = ease(t, a, 0.5), flow = (t - a) * 0.8;
  const path = 'M 260 260 L 760 260 L 760 470 L 1160 470 L 1160 260 L 1660 260';
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute', transform: 'scale(1.15)', transformOrigin: '960px 490px'}}>
        {/* two chips on a board, a cold plate on each, a pipe running through them */}
        <rect x={500} y={400} width={920} height={360} rx={16} fill="#0E1A12" stroke="#2E5A3A" strokeWidth={4} opacity={k} />
        {[0, 1].map((i) => <g key={i} opacity={k}><rect x={640 + i * 400} y={500} width={240} height={200} rx={10} fill="#22303F" stroke={GREY} strokeWidth={4} />
          <rect x={660 + i * 400} y={520} width={200} height={160} rx={8} fill="#5A6A80" /><text x={760 + i * 400} y={612} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={34}>CHIP</text></g>)}
        <path d={path} fill="none" stroke="#2A3A50" strokeWidth={34} strokeLinejoin="round" opacity={k} />
        <path d={path} fill="none" stroke="url(#lq)" strokeWidth={22} strokeLinejoin="round" strokeDasharray="40 26" strokeDashoffset={-flow * 300} opacity={k} />
        <defs><linearGradient id="lq" x1="0" x2="1"><stop offset="0" stopColor={CYAN} /><stop offset="0.45" stopColor={CYAN} /><stop offset="0.6" stopColor={RED} /><stop offset="1" stopColor={RED} /></linearGradient></defs>
        <text x={260} y={220} fill={CYAN} fontFamily={BIG} fontSize={36} opacity={k}>COLD LIQUID IN</text>
        <text x={1660} y={220} textAnchor="end" fill={RED} fontFamily={BIG} fontSize={36} opacity={k}>HOT LIQUID OUT</text>
      </svg>
      <Tag t={t} a={a + 0.3}>LIQUID COOLING</Tag>
    </Scene>
  );
}
function C15({t, a, b}) {   // more power, more cooling, bigger buildings
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={b} each={1.8} pics={[V('construction-frame-1', 0), V('cooling-chillers-roof-1', 2), V('concrete-pour-1', 0)]} />
    </Scene>
  );
}
function C16({t, a, b}) {   // So where does all that power come from? (into chapter 3: no fade)
  const k = ease(t, a, 0.5), flow = (t - a) * 1.1;
  const pts = [[160, 520], [560, 420], [960, 520], [1360, 420]];
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute', transform: 'scale(1.12)', transformOrigin: '960px 480px'}}>
        {pts.map(([x, y], i) => <g key={i} opacity={ease(t, a + i * 0.2, 0.4)}>
          <path d={`M ${x - 50} ${y + 300} L ${x} ${y} L ${x + 50} ${y + 300} M ${x - 70} ${y + 40} L ${x + 70} ${y + 40} M ${x - 36} ${y + 150} L ${x + 36} ${y + 150}`} stroke={GREY} strokeWidth={6} fill="none" /></g>)}
        <path d="M 160 560 Q 360 620 560 460 Q 760 620 960 560 Q 1160 620 1360 460 Q 1500 560 1600 600" fill="none" stroke="#3A4E68" strokeWidth={5} opacity={k} />
        {Array.from({length: 10}, (_, i) => {
          const q = (flow * 0.5 + i / 10) % 1;
          return <circle key={i} cx={lerp(160, 1600, q)} cy={560 + Math.sin(q * Math.PI * 3.3) * -40} r={10} fill={AMBER} opacity={k} />;
        })}
        <g transform="translate(1600,600)" opacity={k}>
          <rect x={-10} y={-120} width={260} height={220} rx={10} fill="#162232" stroke={CYAN} strokeWidth={5} />
          {[0, 1, 2].map((i) => <rect key={i} x={20 + i * 76} y={-90} width={56} height={160} rx={6} fill="#0B1522" stroke="#2D4560" />)}
        </g>
        <text x={960} y={260} textAnchor="middle" fill={AMBER} fontFamily={BIG} fontSize={120} opacity={ease(t, a + 0.6, 0.5)}>?</text>
      </svg>
    </Scene>
  );
}

const SCENES = [C0, FloorPlan, C2, C3, C4, C5, C6, G2Power, C8, C9, C10, C11, C12, C13, C14, Nv1, Nv2, C15, NvUsers, NvData, NvRace, NvBan, NvEra];   // v3 (Bassel 12-13): floor plan, Nvidia   // Bassel's notes 12-11: drawn scenes from DcFix.jsx
export const DcHistory2 = ({lines = [], words = [], seconds = 120}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const at = makeAt(lines);
  const T = (i) => (lines[i] ? lines[i].t0 - 0.25 : seconds);
  return (
    <AbsoluteFill style={{background: BG}}>
      {SCENES.map((C, i) => {
        const a = i ? T(i) : 0, b = i < SCENES.length - 1 ? T(i + 1) : seconds + 1;
        return t >= a - XF && t < b + XF ? <C key={i} t={t} at={at} fps={fps} a={a} b={b} /> : null;
      })}
    </AbsoluteFill>
  );
};
