// DcFix.jsx: drawn scenes for Bassel's notes on the whole Data Centers film (2026-12-11 19:54, his go 20:10):
// no pool photos (water as a graphic), no photos of power plants (the mix as figures; one nuclear plant photo at most: Three Mile Island),
// construction only as an animated plan of a data center (no other buildings). Same look as DcHistory1-4. Written by Ocean (Opus).
import React from 'react';
import {AbsoluteFill, Easing} from 'remotion';
import {Grid, Tag, Chip, Scene, ease, clamp01, lerp, W, H, BG, BLUE, CYAN, AMBER, WHITE, GREY, RED, BIG, SMALL} from './DcHistory1';

const GREEN = '#7BD86A', GAS = '#5FA8FF', NUC = '#C58BFF', COAL = '#8A8F98';

export function Plate({x, y, k, big, small, color = AMBER, size = 84}) {
  if (k <= 0.01) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 20}px)`, background: 'rgba(6,11,20,0.86)',
      border: `3px solid ${color}`, borderRadius: 16, padding: '14px 30px'}}>
      <div style={{fontFamily: BIG, fontSize: size, color: WHITE, lineHeight: 1}}>{big}</div>
      {small ? <div style={{fontFamily: SMALL, fontWeight: 800, fontSize: 26, color, letterSpacing: 2}}>{small}</div> : null}
    </div>
  );
}
// the drawn data center (as at the end of chapter 3), lights blinking
export function Dc({x, y, s = 1, o = 1, t = 0, glow = CYAN}) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
      <rect x={-300} y={-150} width={600} height={300} rx={12} fill="#162232" stroke={glow} strokeWidth={5} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-260 + i * 140} y={-100} width={100} height={200} rx={6} fill="#0B1522" stroke="#2D4560" />)}
      {[0, 1, 2, 3].map((i) => [0, 1, 2, 3, 4].map((j) => {
        const on = Math.sin(t * 3 + i * 1.7 + j * 2.3) > -0.3;
        return <circle key={i + '-' + j} cx={-238 + i * 140} cy={-70 + j * 36} r={5} fill={j % 2 ? CYAN : GREEN} opacity={on ? 1 : 0.25} />;
      }))}
    </g>
  );
}
function Bolt({x, y, s = 1, col = AMBER, o = 1}) {
  return <path transform={`translate(${x},${y}) scale(${s})`} d="M 8 -40 L -18 6 L 2 6 L -8 40 L 20 -8 L 0 -8 Z" fill={col} opacity={o} />;
}
function Drop({x, y, s = 1, col = BLUE, o = 1}) {
  return <path transform={`translate(${x},${y}) scale(${s})`} d="M 0 -40 C 18 -14 28 2 28 14 A 28 28 0 0 1 -28 14 C -28 2 -18 -14 0 -40 Z" fill={col} opacity={o} />;
}
function Turbine({x, y, s = 1, t, o = 1}) {
  const r = t * 90;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
      <path d="M -6 0 L -12 160 L 12 160 L 6 0 Z" fill="#C9D6E3" />
      <g transform={`rotate(${r})`}>{[0, 120, 240].map((a) => <path key={a} transform={`rotate(${a})`} d="M 0 0 L -8 -10 L -4 -110 L 4 -110 L 8 -10 Z" fill="#E8F0F8" />)}</g>
      <circle r={10} fill="#E8F0F8" />
    </g>
  );
}
function Sun({x, y, s = 1, t, o = 1}) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
      <g transform={`rotate(${t * 20})`}>{Array.from({length: 10}, (_, i) => <rect key={i} transform={`rotate(${i * 36})`} x={-5} y={-92} width={10} height={26} rx={5} fill={AMBER} />)}</g>
      <circle r={56} fill={AMBER} />
    </g>
  );
}
function Atom({x, y, s = 1, t, o = 1, col = NUC}) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={o} fill="none" stroke={col} strokeWidth={8}>
      {[0, 60, 120].map((a) => <ellipse key={a} rx={70} ry={26} transform={`rotate(${a + t * 15})`} />)}
      <circle r={14} fill={col} stroke="none" />
    </g>
  );
}
function Smoke({x, y, t, s = 1, o = 1}) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
      {[0, 1, 2, 3, 4].map((i) => {
        const q = (t * 0.35 + i / 5) % 1;
        return <circle key={i} cx={q * 90} cy={-q * 180} r={24 + q * 46} fill={COAL} opacity={0.55 * (1 - q)} />;
      })}
    </g>
  );
}

// ---- chapter 2, line 7: power from the grid, through its own substation (was photos of a dam's substation)
export function G2Power({t, at, a, b}) {
  const kg = ease(t, at(7, 'grid') - 0.3, 1.0), ks = ease(t, at(7, 'substation') - 0.3, 0.6);
  const pyl = (x) => <g key={x} transform={`translate(${x},560)`} stroke="#C9D6E3" strokeWidth={6} fill="none"><path d="M -40 200 L 0 -40 L 40 200 M -50 20 L 50 20 M -40 70 L 40 70" /></g>;
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g opacity={ease(t, a, 0.5)}>{[140, 420].map(pyl)}</g>
        <path d={`M 60 590 Q 280 640 420 580 Q 560 640 ${lerp(420, 900, kg)} 600`} fill="none" stroke={AMBER} strokeWidth={6} opacity={kg > 0 ? 1 : 0} />
        <text x={280} y={850} textAnchor="middle" fill={AMBER} fontFamily={BIG} fontSize={40} opacity={kg}>THE GRID</text>
        <g opacity={ks} transform={`translate(1000,560) scale(${0.8 + 0.2 * ks})`}>
          <rect x={-110} y={-90} width={220} height={180} rx={10} fill="#1B2838" stroke={AMBER} strokeWidth={5} />
          {[-60, 0, 60].map((x) => <g key={x}><rect x={x - 18} y={-60} width={36} height={90} rx={6} fill="#2A3A50" /><path d={`M ${x} -60 L ${x} -100`} stroke="#C9D6E3" strokeWidth={6} /></g>)}
          <text y={140} textAnchor="middle" fill={AMBER} fontFamily={BIG} fontSize={36}>ITS OWN SUBSTATION</text>
        </g>
        <path d={`M 1110 560 L ${lerp(1110, 1310, ks)} 560`} stroke={AMBER} strokeWidth={6} />
        <Dc x={1560} y={560} s={0.75} t={t} />
        <text x={1560} y={720} textAnchor="middle" fill={CYAN} fontFamily={BIG} fontSize={36}>DATA CENTER</text>
      </svg>
    </Scene>
  );
}

// ---- chapter 3
export function E4q({t, a, b}) {   // So where does all that power come from? (was pylons)
  const k = ease(t, a, 0.9);
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Dc x={1300} y={520} s={0.9} t={t} />
        <path d={`M 1030 520 L ${lerp(1030, 520, k)} 520`} stroke={AMBER} strokeWidth={8} strokeDasharray="30 16" strokeDashoffset={-t * 60} />
        <Bolt x={lerp(1000, 560, k)} y={520} s={1.4} />
        <text x={420} y={570} textAnchor="middle" fill={AMBER} fontFamily={BIG} fontSize={220} opacity={ease(t, a + 0.6, 0.5)}>?</text>
      </svg>
    </Scene>
  );
}
const MIX = [['27', 27, GREEN, 'RENEWABLES'], ['26', 26, GAS, 'NATURAL GAS'], ['15', 15, NUC, 'NUCLEAR'], ['rest', 32, COAL, 'COAL & OTHER']];   // each slice on its spoken number
export function E5mix({t, at, a, b}) {   // the world mix as figures, next to a drawn data center (no plant photos)
  const R = 230, C = 2 * Math.PI * R;
  let acc = 0;
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform="translate(560,500) rotate(-90)">
          <circle r={R} fill="none" stroke="#1E2C3E" strokeWidth={76} />
          {MIX.map(([w, v, col]) => {
            const k = ease(t, at(5, w) - 0.1, 0.7);
            const len = C * v / 100 * k, off = acc;
            acc += C * v / 100;
            return <circle key={w} r={R} fill="none" stroke={col} strokeWidth={76} strokeDasharray={`${len} ${C}`} strokeDashoffset={-off} />;
          })}
        </g>
        <Dc x={560} y={500} s={0.42} t={t} />
        {MIX.map(([w, v, col, lab], i) => {
          const k = ease(t, at(5, w) - 0.1, 0.4);
          return <g key={w} opacity={k} transform={`translate(${940 + (1 - k) * 30},${330 + i * 120})`}>
            <rect width={36} height={36} rx={6} fill={col} y={-30} />
            <text x={56} fill={WHITE} fontFamily={BIG} fontSize={56}>{w === 'rest' ? '~32%' : `${v}%`}</text>
            <text x={270} fill={col} fontFamily={BIG} fontSize={38}>{lab}</text>
          </g>;
        })}
      </svg>
      <Tag t={t} a={a + 0.2}>WHERE DATA CENTERS' POWER COMES FROM · WORLD · 2024 · IEA</Tag>
    </Scene>
  );
}
export function E7giants({t, a, b, fps}) {   // the tech giants chase power of their own (was a pylon and a dam)
  const names = [['MICROSOFT', CYAN], ['GOOGLE', GREEN], ['AMAZON', AMBER]];
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {names.map(([n, col], i) => {
          const k = ease(t, a + 0.3 + i * 0.5, 0.5), x = 420 + i * 540;
          return <g key={n} opacity={k}>
            <Dc x={x} y={560} s={0.6} t={t + i} glow={col} />
            <path d={`M ${x} 300 L ${x} ${lerp(300, 450, k)}`} stroke={col} strokeWidth={8} strokeDasharray="22 12" strokeDashoffset={-t * 50} />
            <Bolt x={x} y={260} s={1.3} col={col} />
            <text x={x} y={720} textAnchor="middle" fill={col} fontFamily={BIG} fontSize={44}>{n}</text>
          </g>;
        })}
      </svg>
      <Tag t={t} a={a + 0.2}>POWER OF THEIR OWN</Tag>
    </Scene>
  );
}
export function E9deals({t, at, a, b, fps}) {   // Google: small reactors; all of them: wind and solar (figures, no plant photos)
  const ws = at(9, 'wind') - 0.3;
  const kn = ease(t, at(9, 'small') - 0.2, 0.6);
  if (t < ws) return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Dc x={1400} y={520} s={0.7} t={t} glow={GREEN} />
        <text x={1400} y={680} textAnchor="middle" fill={GREEN} fontFamily={BIG} fontSize={42}>GOOGLE</text>
        {Array.from({length: 7}, (_, i) => {
          const k = clamp01((kn * 7 - i) * 1.2);
          return <Atom key={i} x={260 + (i % 4) * 190} y={400 + Math.floor(i / 4) * 220} s={0.9 * k} t={t} o={k} />;
        })}
        <path d={`M 1000 520 L 1180 520`} stroke={NUC} strokeWidth={8} strokeDasharray="22 12" strokeDashoffset={-t * 50} opacity={kn} />
      </svg>
      <Tag t={t} a={at(9, 'Google') - 0.1}>GOOGLE · SMALL NUCLEAR REACTORS (KAIROS POWER, 2024)</Tag>
    </Scene>
  );
  const kw = ease(t, ws, 0.6), ks = ease(t, at(9, 'solar') - 0.2, 0.6);
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {[0, 1, 2].map((i) => <Turbine key={i} x={240 + i * 190} y={420 + (i % 2) * 40} s={1.2} t={t + i * 0.3} o={kw} />)}
        <Sun x={1000} y={420} s={1.1} t={t} o={ks} />
        {[0, 1, 2].map((i) => <rect key={i} x={860 + i * 100} y={620} width={86} height={50} fill="#1F3D66" stroke={CYAN} strokeWidth={3} opacity={ks} transform={`skewX(-20)`} />)}
        <Dc x={1520} y={560} s={0.6} t={t} />
        <path d="M 1150 560 L 1330 560" stroke={GREEN} strokeWidth={8} strokeDasharray="22 12" strokeDashoffset={-t * 50} opacity={kw} />
      </svg>
      <Tag t={t} a={ws + 0.2}>WIND AND SOLAR</Tag>
    </Scene>
  );
}
// a data center seen from above, drawn as a plan: halls, cooling yard, generators, substation
function Plan({t, k = 1, halls = 1, yard = 0, gens = 0, sub = 0, racks = 0, x = 960, y = 520, s = 1}) {
  const line = (d, kk, col = CYAN) => <path d={d} fill="none" stroke={col} strokeWidth={4} strokeDasharray="3000" strokeDashoffset={3000 * (1 - kk)} />;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {line('M -620 -330 L 620 -330 L 620 330 L -620 330 Z', k, GREEN)}
      {[0, 1, 2].map((i) => {
        const kk = clamp01(halls * 3 - i);
        return <g key={i}>
          <rect x={-520} y={-250 + i * 170} width={760} height={140} fill="#13243A" opacity={kk * 0.8} />
          {line(`M -520 ${-250 + i * 170} l 760 0 l 0 140 l -760 0 Z`, kk)}
          {Array.from({length: 12}, (_, j) => <rect key={j} x={-500 + j * 62} y={-232 + i * 170} width={40} height={104} rx={3}
            fill={racks > (i * 12 + j) / 36 ? '#0B1522' : 'none'} stroke={racks > (i * 12 + j) / 36 ? '#3C6A90' : 'none'} />)}
          {Array.from({length: 12}, (_, j) => racks > (i * 12 + j) / 36 ? <circle key={'l' + j} cx={-480 + j * 62} cy={-180 + i * 170} r={5}
            fill={Math.sin(t * 4 + i * 5 + j) > 0 ? CYAN : GREEN} /> : null)}
        </g>;
      })}
      {Array.from({length: 6}, (_, i) => {
        const kk = clamp01(yard * 6 - i);
        return <g key={i} opacity={kk} transform={`translate(${330 + (i % 2) * 130},${-230 + Math.floor(i / 2) * 150})`}>
          <rect x={-50} y={-50} width={100} height={100} rx={8} fill="#1B2838" stroke={BLUE} strokeWidth={3} />
          <g transform={`rotate(${t * 200 + i * 30})`}>{[0, 90].map((r) => <rect key={r} transform={`rotate(${r})`} x={-36} y={-6} width={72} height={12} rx={6} fill={BLUE} />)}</g>
        </g>;
      })}
      {Array.from({length: 4}, (_, i) => <rect key={i} x={-560 + i * 150} y={270} width={110} height={44} rx={6} fill="#2A2418" stroke={AMBER} strokeWidth={3} opacity={clamp01(gens * 4 - i)} />)}
      <g opacity={sub}><rect x={460} y={230} width={130} height={80} rx={6} fill="#2A2418" stroke={AMBER} strokeWidth={3} /><Bolt x={525} y={270} s={0.8} /></g>
    </g>
  );
}
export function E10plan({t, a, b}) {   // building the data center itself: the plan is drawn (was photos of other buildings)
  const k = ease(t, a + 0.1, 1.4, Easing.inOut(Easing.cubic)), h = ease(t, a + 1.0, 1.6);
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.45} />
      <svg width={W} height={H} style={{position: 'absolute'}}><Plan t={t} k={k} halls={h} s={0.95} /></svg>
      <Tag t={t} a={a + 0.2}>THE PLAN OF A DATA CENTER</Tag>
    </Scene>
  );
}
export function E12build({t, at, a, b}) {   // the materials, built on their words into the plan
  const w = (word) => ease(t, at(12, word) - 0.2, 0.9);
  const steel = w('steel'), conc = w('concrete'), cu = w('copper'), cool = w('cooling'), gen = w('generators'), chips = w('chips');
  const lab = [['STEEL', steel, 'steel'], ['CONCRETE', conc, 'concrete'], ['COPPER CABLES', cu, 'copper'], ['COOLING MACHINES', cool, 'cooling'], ['GENERATORS', gen, 'generators'], ['THE CHIPS', chips, 'chips']];
  let cur = 0; lab.forEach((l, i) => { if (l[1] > 0.05) cur = i; });
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.45} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Plan t={t} k={1} halls={Math.max(1, 0)} yard={cool} gens={gen} sub={cu} racks={chips} s={0.95} />
        {/* concrete: the slab fills in; steel: the frame grid over the halls; copper: cable runs drawn on */}
        <rect x={960 - 589} y={520 - 314} width={1178} height={628} fill="#9AA6B2" opacity={0.12 * conc} />
        {Array.from({length: 13}, (_, i) => <line key={i} x1={960 - 494 + i * 60} y1={520 - 240} x2={960 - 494 + i * 60} y2={520 + 160} stroke="#C9D6E3" strokeWidth={3} opacity={0.7 * clamp01(steel * 13 - i)} />)}
        <path d="M 1460 780 L 1460 520 L 1220 520 L 1220 280 L 450 280" fill="none" stroke="#E0894A" strokeWidth={8} strokeDasharray="2400" strokeDashoffset={2400 * (1 - cu)} />
        <path d="M 1460 780 L 1500 780 L 1500 420 L 1250 420" fill="none" stroke="#E0894A" strokeWidth={6} strokeDasharray="1200" strokeDashoffset={1200 * (1 - cu)} />
      </svg>
      <Plate x={60} y={830} k={ease(t, a + 0.1, 0.3)} big={lab[cur][0]} size={56} color={[GREY, GREY, '#E0894A', BLUE, AMBER, CYAN][cur]} />
    </Scene>
  );
}
export function E14cost({t, at, a, b}) {   // but all that power, water and building has a cost (was coal and dam photos)
  const kp = ease(t, at(14, 'power') - 0.2, 0.5), kw = ease(t, at(14, 'water') - 0.2, 0.5), kb = ease(t, at(14, 'building') - 0.2, 0.5), kc = ease(t, at(14, 'cost') - 0.2, 0.5);
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Dc x={960} y={600} s={0.8} t={t} />
        <Bolt x={560} y={330} s={2.2 * kp} o={kp} />
        <Drop x={960} y={300} s={2.0 * kw} o={kw} />
        <g opacity={kb} transform={`translate(1360,330) scale(${1.6 * kb})`}><path d="M -40 40 L -40 -50 L 50 -50 M -40 -50 L 40 -10" stroke={AMBER} strokeWidth={8} fill="none" /><rect x={-56} y={36} width={32} height={14} fill={AMBER} /></g>
        <text x={960} y={900} textAnchor="middle" fill={RED} fontFamily={BIG} fontSize={90} opacity={kc}>A COST</text>
      </svg>
    </Scene>
  );
}

// ---- chapter 4
export function F2mix({t, at, a, b, fps}) {   // coal or gas behind every search: the mix as figures (was smoke-stack photos)
  const kc = ease(t, at(2, 'coal') - 0.2, 0.8), kg = ease(t, at(2, 'gas') - 0.2, 0.8), kcl = ease(t, at(2, 'gas') + 0.6, 0.8);
  const bars = [['COAL & OTHER', 32, COAL, kc], ['GAS', 26, GAS, kg], ['CLEAN (RENEWABLES + NUCLEAR)', 42, GREEN, kcl]];
  const ksm = ease(t, at(2, 'smoke') - 0.4, 0.6);
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {bars.map(([lab, v, col, k], i) => <g key={lab} transform={`translate(110,${300 + i * 150})`} opacity={k > 0 ? 1 : 0.15}>
          <rect width={900} height={90} rx={10} fill="#16222F" />
          <rect width={900 * v / 100 * k} height={90} rx={10} fill={col} />
          <text x={24} y={62} fill={BG} fontFamily={BIG} fontSize={44} opacity={k}>{v}%</text>
          <text x={0} y={-16} fill={col} fontFamily={BIG} fontSize={32}>{lab}</text>
        </g>)}
        <Dc x={1450} y={560} s={0.7} t={t} />
        <rect x={1560} y={360} width={50} height={90} fill="#2A3A50" opacity={ksm} />
        <Smoke x={1585} y={350} t={t} s={1.1} o={ksm} />
      </svg>
      <Tag t={t} a={a + 0.2}>DATA CENTERS' POWER · WORLD · IEA</Tag>
      <Chip t={t} a={at(2, 'search') - 0.05} x={1250} y={840} fps={fps} size={34}>SEARCH</Chip>
      <Chip t={t} a={at(2, 'video') - 0.05} x={1460} y={840} fps={fps} size={34}>VIDEO</Chip>
      <Chip t={t} a={at(2, 'answer') - 0.05} x={1690} y={840} fps={fps} size={34}>AI ANSWER</Chip>
    </Scene>
  );
}
export function F3co2({t, at, a, b}) {   // 180 million tonnes of CO2 a year (on a drawn cloud, not a photo)
  const k0 = at(3, '180') - 0.3;
  const n = Math.round(180 * Easing.out(Easing.cubic)(clamp01((t - k0) / 1.6)));
  const grow = ease(t, k0, 2.2);
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Dc x={1450} y={680} s={0.55} t={t} />
        {Array.from({length: 26}, (_, i) => {
          const ang = i * 2.4, r = 40 + (i % 9) * 34;
          const q = clamp01(grow * 26 - i);
          return <circle key={i} cx={1400 + Math.cos(ang) * r * 1.6} cy={380 + Math.sin(ang) * r * 0.7 - (t - a) * 6} r={60 + (i % 5) * 18} fill={COAL} opacity={0.35 * q} />;
        })}
        <text x={1400} y={400} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={80} opacity={grow}>CO₂</text>
      </svg>
      <Plate x={80} y={360} k={ease(t, k0, 0.4)} big={`${n} MILLION TONNES`} small="OF CO₂ A YEAR · DATA CENTERS · IEA" />
    </Scene>
  );
}
export function F6water({t, at, a, b}) {   // 24 billion litres -> ~10,000 Olympic pools, as graphics (no pool photos)
  const k24 = at(6, '24') - 0.3, kp = at(6, '10,000') - 0.3;
  const k0 = at(6, 'used') - 0.2, fill = ease(t, k0, Math.max(0.8, at(6, 'billion') - k0), Easing.out(Easing.cubic));
  const n = Math.round(24 * fill);
  const show = ease(t, kp - 0.2, 0.4);
  const pools = clamp01((t - kp) / 2.2);
  const COLS = 125, ROWS = 80, cw = 8.8, ch = 6.2;   // 10,000 little pools
  const rowsOn = Math.ceil(ROWS * Easing.out(Easing.cubic)(pools));
  if (t < kp - 0.2) {
    return (
      <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect x={700} y={200} width={520} height={600} rx={20} fill="#0E1A28" stroke={BLUE} strokeWidth={6} />
          <rect x={706} y={794 - 588 * fill} width={508} height={588 * fill} rx={14} fill={BLUE} opacity={0.8 * (1 - show)} />
          {Array.from({length: 4}, (_, i) => <path key={i} d={`M ${706} ${794 - 588 * fill + 10 + i * 4} q 64 ${-14 + Math.sin(t * 3 + i) * 8} 127 0 t 127 0 t 127 0 t 127 0`} fill="none" stroke="#9FD3FF" strokeWidth={4} opacity={0.5 * fill * (1 - show)} />)}
          <Drop x={960} y={140} s={0.8} o={1 - show} />
        </svg>
        <Plate x={80} y={360} k={ease(t, k0, 0.4) * (1 - show)} big={`${n} BILLION LITRES`} small="OF WATER IN 2023 · GOOGLE DATA CENTERS & OFFICES" color={BLUE} />
        <Tag t={t} a={a + 0.2} color={BLUE}>WATER · GOOGLE · 2023</Tag>
      </Scene>
    );
  }
  const gx = (W - COLS * cw) / 2, gy = 230;
  return (
    <Scene t={t} a={a} b={b} fadeIn={false}><Grid t={t} o={0.3} /><AbsoluteFill style={{opacity: show}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <pattern id="dcpool" width={cw} height={ch} patternUnits="userSpaceOnUse" x={gx} y={gy}>
            <rect x={0.8} y={0.8} width={cw - 1.6} height={ch - 1.6} rx={1} fill="#3BA4FF" />
          </pattern>
        </defs>
        <rect x={gx} y={gy} width={COLS * cw} height={rowsOn * ch} fill="url(#dcpool)" />
        {/* one pool, big, so the little ones read as pools */}
        <g transform="translate(1500,140)" opacity={show}>
          <rect x={-150} y={-60} width={300} height={120} rx={8} fill="#3BA4FF" stroke={WHITE} strokeWidth={5} />
          {[1, 2, 3, 4, 5, 6, 7].map((i) => <line key={i} x1={-150} y1={-60 + i * 15} x2={150} y2={-60 + i * 15} stroke="#BFE3FF" strokeWidth={2} strokeDasharray="8 8" />)}
          <text y={100} textAnchor="middle" fill={WHITE} fontFamily={SMALL} fontWeight={800} fontSize={24} letterSpacing={2}>1 OLYMPIC POOL · 50 M</text>
        </g>
      </svg>
      </AbsoluteFill><Plate x={80} y={50} k={show} big={`≈ ${Math.round(10000 * clamp01(pools * 1.05)).toLocaleString('en-US')}`} small="OLYMPIC SWIMMING POOLS" color={BLUE} />
    </Scene>
  );
}
export function F10side({t, a, b}) {   // But there is another side. (was a wind-farm photo)
  const k = ease(t, a + 0.2, 1.0, Easing.inOut(Easing.cubic));
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} tint={k > 0.5 ? GREEN : BLUE} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(960,520) scale(${Math.abs(Math.cos(k * Math.PI)) * 0.9 + 0.02},0.9)`}>
          <Dc x={0} y={0} s={1} t={t} glow={k > 0.5 ? GREEN : COAL} />
        </g>
      </svg>
    </Scene>
  );
}
export function F13buyers({t, at, a, b, fps}) {   // the biggest buyers of clean energy; Amazon No. 1 since 2020 (BloombergNEF) - figures, no farm photos
  const kam = ease(t, at(13, 'Amazon') - 0.2, 0.8), kw = ease(t, at(13, 'wind') - 0.2, 0.6), ks = ease(t, at(13, 'solar') - 0.2, 0.6);
  const others = [['MICROSOFT', CYAN], ['META', BLUE], ['GOOGLE', GREEN]];
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} tint={GREEN} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(560,${560 + (1 - kam) * 40})`} opacity={kam}>
          <rect x={-200} y={-120} width={400} height={360} rx={14} fill="#2A2418" stroke={AMBER} strokeWidth={6} />
          <text y={-10} textAnchor="middle" fill={AMBER} fontFamily={BIG} fontSize={140}>1</text>
          <text y={110} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={64}>AMAZON</text>
          <text y={180} textAnchor="middle" fill={AMBER} fontFamily={SMALL} fontWeight={800} fontSize={26} letterSpacing={2}>EVERY YEAR SINCE 2020</text>
        </g>
        {others.map(([n, col], i) => {
          const k = ease(t, a + 0.4 + i * 0.35, 0.5) * (1 - 0.4 * kam);
          return <text key={n} x={1060} y={380 + i * 90} fill={col} fontFamily={BIG} fontSize={52} opacity={k}>{n}</text>;
        })}
        {[0, 1].map((i) => <Turbine key={i} x={1180 + i * 160} y={680} s={0.8} t={t + i} o={kw} />)}
        <Sun x={1640} y={740} s={0.75} t={t} o={ks} />
      </svg>
      <Tag t={t} a={a + 0.2} color={GREEN}>THE BIGGEST BUYERS OF CLEAN ENERGY · BLOOMBERGNEF</Tag>
    </Scene>
  );
}
export function F16fork({t, at, a, b}) {   // more smoke, or more wind, sun and nuclear (drawn, no plant photos)
  const ksm = ease(t, at(16, 'smoke') - 0.3, 0.6), kw = ease(t, at(16, 'wind') - 0.2, 0.5), ks = ease(t, at(16, 'sun') - 0.2, 0.5), kn = ease(t, at(16, 'nuclear') - 0.2, 0.5);
  const kch = ease(t, at(16, 'choices') - 0.2, 0.6);
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Dc x={960} y={760} s={0.55} t={t} />
        <path d="M 960 670 C 960 520 600 520 480 400" fill="none" stroke={COAL} strokeWidth={10} strokeDasharray="1000" strokeDashoffset={1000 * (1 - ksm)} />
        <path d="M 960 670 C 960 520 1320 520 1440 400" fill="none" stroke={GREEN} strokeWidth={10} strokeDasharray="1000" strokeDashoffset={1000 * (1 - kw)} />
        <Smoke x={440} y={330} t={t} s={1.6} o={ksm} />
        <text x={380} y={580} textAnchor="middle" fill={COAL} fontFamily={BIG} fontSize={52} opacity={ksm}>MORE SMOKE?</text>
        <Turbine x={1300} y={170} s={0.9} t={t} o={kw} />
        <Sun x={1480} y={230} s={0.6} t={t} o={ks} />
        <Atom x={1660} y={240} s={0.8} t={t} o={kn} />
        <text x={1560} y={580} textAnchor="middle" fill={GREEN} fontFamily={BIG} fontSize={44} opacity={kw}>WIND · SUN · NUCLEAR?</text>
      </svg>
    </Scene>
  );
}

// ---- the whole film: the four chapters on one clock (Bassel 12-11: "work on the video as a whole")
export const XFADE = 0.4;
