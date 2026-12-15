// DcHistory3.jsx: "The Hidden Factories Behind AI", Chapter 3: Power, and Building One (Bassel 2026-12-02 19:05: "i need chapter 3").
// Joins chapter 2 with no opening and no fade (one continuous film). Written by Ocean (Opus). Same look and rules as DcHistory1/2.
// Numbers: IEA Energy and AI (2025); Microsoft-Constellation (Sept 2024); build times from trade press: see dc-ch3/script.json sources.
// Photos: content/project-6/long/footage/dc3/credits.json (public domain, CC0 or CC BY; credited on screen).
import React from 'react';
import {V} from './dcvCredits';
import {AbsoluteFill, Easing, useCurrentFrame, useVideoConfig} from 'remotion';
import {E10plan, E12build, E14cost, E4q, E5mix, E7giants, E9deals} from './DcFix';
import {Grid, Slides, Tag, Chip, Scene, makeAt, ease, clamp01, lerp, CC, W, H, BG, BLUE, CYAN, AMBER, WHITE, GREY, RED, BIG, SMALL, XF} from './DcHistory1';

const D = 'fs/dc3/';
const PD = (who) => `Photo: ${who} / Wikimedia Commons, public domain`, Z0 = (who) => `Photo: ${who} / Wikimedia Commons, CC0`;
const GREEN = '#7BD86A', GAS = '#5FA8FF', NUC = '#C58BFF', COAL = '#8A8F98';

function Plate({x, y, k, big, small, color = AMBER}) {   // a number on a dark plate
  if (k <= 0.01) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 20}px)`, background: 'rgba(6,11,20,0.86)',
      border: `3px solid ${color}`, borderRadius: 16, padding: '14px 30px'}}>
      <div style={{fontFamily: BIG, fontSize: 84, color: WHITE, lineHeight: 1}}>{big}</div>
      <div style={{fontFamily: SMALL, fontWeight: 800, fontSize: 26, color, letterSpacing: 2}}>{small}</div>
    </div>
  );
}
function House({x, y, s = 1, on = true}) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M -40 0 L 0 -36 L 40 0 L 40 44 L -40 44 Z" fill={on ? '#2A3A50' : '#141E2C'} stroke={on ? AMBER : '#33445A'} strokeWidth={4} />
      <rect x={-12} y={14} width={24} height={30} fill={on ? AMBER : '#1B2A3A'} />
    </g>
  );
}

function E0({t, at, a, b}) {   // 415 TWh in 2024
  const n = Math.round(415 * Easing.out(Easing.cubic)(clamp01((t - at(0, 'four') + 0.2) / 1.6)));
  return (
    <Scene t={t} a={a} b={b} fadeIn={false}>
      <Slides t={t} a={a} b={b} pics={[V('earth-night-iss-1', 0), V('earth-night-globe-1', 0), V('earth-night-iss-2', 0)]} />
      <Plate x={60} y={620} k={ease(t, at(0, 'four') - 0.3, 0.4)} big={`${n} TWh`} small="DATA CENTERS · 2024" />
    </Scene>
  );
}
function E1({t, at, a, b}) {   // about as much as France (v3, Bassel 12-13: a chart instead of photos)
  const fr = at(1, 'France') - 0.3, g = ease(t, fr, 1.2, Easing.out(Easing.cubic)), per = 560 / 500;
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute', transform: 'scale(1.1)', transformOrigin: '960px 500px'}}>
        <line x1={460} y1={780} x2={1460} y2={780} stroke="#2A3A50" strokeWidth={4} />
        <rect x={600} y={780 - 415 * per} width={200} height={415 * per} fill={CYAN} />
        <text x={700} y={760 - 415 * per} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={48}>415</text>
        <text x={700} y={830} textAnchor="middle" fill={GREY} fontFamily={BIG} fontSize={32}>DATA CENTERS</text>
        <g opacity={ease(t, fr, 0.3)}>
          <rect x={1120} y={780 - 445 * per * g} width={200} height={445 * per * g} fill={BLUE} />
          {[0, 1, 2].map((i) => <rect key={i} x={1120 + i * 66.7} y={780 - 445 * per * g - 34} width={66.7} height={22} fill={['#0055A4', '#FFFFFF', '#EF4135'][i]} opacity={g} />)}
          <text x={1220} y={830} textAnchor="middle" fill={GREY} fontFamily={BIG} fontSize={32}>ALL OF FRANCE</text>
        </g>
        <text x={960} y={160} textAnchor="middle" fill={GREY} fontFamily={SMALL} fontWeight={800} fontSize={26} letterSpacing={2}>ELECTRICITY IN ONE YEAR · TERAWATT HOURS</text>
      </svg>
    </Scene>
  );
}
function E2({t, at, a, b}) {   // more than double by 2030, slightly more than Japan uses today
  const jp = at(2, 'Japan') - 0.3, kj = ease(t, jp, 1.0, Easing.out(Easing.cubic));   // v3: Japan as a bar, not photos
  const g = ease(t, at(2, 'double') - 0.3, 1.4, Easing.out(Easing.cubic));
  const per = 560 / 1000;
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute', transform: 'scale(1.1)', transformOrigin: '960px 500px'}}>
        <line x1={460} y1={780} x2={1460} y2={780} stroke="#2A3A50" strokeWidth={4} />
        <rect x={600} y={780 - 415 * per} width={200} height={415 * per} fill={CYAN} />
        <text x={700} y={760 - 415 * per} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={48}>415</text>
        <text x={700} y={830} textAnchor="middle" fill={GREY} fontFamily={BIG} fontSize={36}>2024</text>
        <rect x={1120} y={780 - 945 * per * g} width={200} height={945 * per * g} fill={AMBER} />
        <text x={1220} y={760 - 945 * per * g} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={48} opacity={g}>~945</text>
        <text x={1220} y={830} textAnchor="middle" fill={GREY} fontFamily={BIG} fontSize={36}>2030</text>
        {kj > 0 ? <g opacity={ease(t, jp, 0.3)}>
          <line x1={1460} y1={780} x2={1600} y2={780} stroke="#2A3A50" strokeWidth={4} />
          <rect x={1390} y={780 - 940 * per * kj} width={170} height={940 * per * kj} fill={BLUE} />
          <circle cx={1475} cy={780 - 940 * per * kj - 34} r={16} fill="#BC002D" stroke={WHITE} strokeWidth={6} opacity={kj} />
          <text x={1475} y={830} textAnchor="middle" fill={GREY} fontFamily={BIG} fontSize={30}>ALL OF JAPAN</text>
        </g> : null}
        <text x={960} y={160} textAnchor="middle" fill={GREY} fontFamily={SMALL} fontWeight={800} fontSize={26} letterSpacing={2}>TERAWATT HOURS A YEAR · IEA FORECAST</text>
      </svg>
    </Scene>
  );
}
function E3({t, at, a, b}) {   // 100,000 homes; the biggest: 20 times that
  const k = ease(t, at(3, '100') - 0.3, 1.2);
  const x20 = ease(t, at(3, '20') - 0.2, 1.6, Easing.inOut(Easing.cubic));
  const z = lerp(1, 0.22, x20);
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(960,460) scale(${z})`}>
          {Array.from({length: 20}, (_, blk) => {
            const bx = (blk % 5 - 2) * 1500, by = (Math.floor(blk / 5) - 1.5) * 820;
            const show = blk === 0 ? 1 : clamp01((x20 - 0.15 - blk * 0.035) * 4);
            return show > 0 ? <g key={blk} transform={`translate(${blk === 0 ? 0 : bx},${blk === 0 ? 0 : by})`} opacity={show}>
              {Array.from({length: 60}, (_, i) => {
                const hk = clamp01((k * 63 - i) / 3);   // Bassel 12-15: the last houses never finished growing (k*60 - i < 3)
                return hk > 0 ? <House key={i} x={(i % 12 - 5.5) * 110} y={(Math.floor(i / 12) - 2) * 120} s={0.9} /> : null;
              })}
            </g> : null;
          })}
        </g>
      </svg>
      <Plate x={60} y={640} k={k * (1 - ease(t, at(3, '20') - 0.2, 0.3))} big="100,000 HOMES" small="ONE TYPICAL AI DATA CENTER" />
      <Plate x={60} y={640} k={ease(t, at(3, '20') + 0.2, 0.4)} big="× 20" small="THE BIGGEST BEING BUILT NOW" color={RED} />
    </Scene>
  );
}
function E4({t, a, b}) {   // So where does all that power come from?
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={b} each={1.4} pics={[{src: D + 'pylon-750kv.jpg', credit: Z0('Novoklimov')}, {src: D + 'pylon-1.jpg', credit: Z0('Foto3821')}]} />
    </Scene>
  );
}
// the world's mix as a donut over real power plants
const MIX = [['renewables', 27, GREEN, 'RENEWABLES'], ['gas', 26, GAS, 'NATURAL GAS'], ['nuclear', 15, NUC, 'NUCLEAR'], ['coal', 32, COAL, 'COAL & OTHER']];
function E5({t, at, a, b}) {
  const R = 210, C = 2 * Math.PI * R;
  let acc = 0;
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={b} pics={[{src: D + 'wind-power-county.jpg', credit: PD('US Department of Energy')}, {src: D + 'solar-mead.jpg', credit: Z0('AllTheUsernamesAreInUse'), pos: '50% 40%'},
        {src: D + 'hydro-sparta.jpg', credit: Z0('Wikideas1')}, {src: D + 'nuclear-doel.jpg', credit: CC('Trougnouf', 'CC BY 4.0')}, {src: D + 'coal-yallourn.jpg', credit: CC('Joel200716', 'CC BY 4.0')}, {src: D + 'wind-vierwies.jpg', credit: Z0('DimiTalen')}]} />
      <AbsoluteFill style={{background: 'rgba(6,11,20,0.55)'}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform="translate(560,450) rotate(-90)">
          <circle r={R} fill="none" stroke="#1E2C3E" strokeWidth={70} opacity={0.9} />
          {MIX.map(([w, v, col]) => {
            const k = ease(t, at(5, w) - 0.1, 0.7);
            const len = C * v / 100 * k, off = acc;
            acc += C * v / 100;
            return <circle key={w} r={R} fill="none" stroke={col} strokeWidth={70} strokeDasharray={`${len} ${C}`} strokeDashoffset={-off} />;
          })}
        </g>
        {MIX.map(([w, v, col, lab], i) => {
          const k = ease(t, at(5, w) - 0.1, 0.4);
          return <g key={w} opacity={k} transform={`translate(${900 + (1 - k) * 30},${270 + i * 120})`}>
            <rect width={36} height={36} rx={6} fill={col} y={-30} />
            <text x={56} fill={WHITE} fontFamily={BIG} fontSize={50}>{w === 'coal' ? '~32%' : `${v}%`}</text>
            <text x={250} fill={col} fontFamily={BIG} fontSize={36}>{lab}</text>
          </g>;
        })}
      </svg>
      <Tag t={t} a={a + 0.2}>WHERE DATA CENTERS' POWER COMES FROM · WORLD · 2024</Tag>
    </Scene>
  );
}
function E6({t, at, a, b}) {   // US: gas biggest; China: coal by far (rough IEA shares)
  const bars = [['UNITED STATES', 'United', [[GAS, 40, 'GAS'], [GREEN, 24, 'RENEW.'], [NUC, 18, 'NUCL.'], [COAL, 18, 'COAL']]],
                ['CHINA', 'China', [[COAL, 70, 'COAL'], [GREEN, 20, 'RENEW.'], [NUC, 10, 'NUCL.']]]];
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {bars.map(([name, word, parts], r) => {
          const k = ease(t, at(6, word) - 0.2, 1.0, Easing.out(Easing.cubic));
          let x = 300;
          return <g key={name} transform={`translate(0,${260 + r * 300})`} opacity={k > 0 ? 1 : 0.25}>
            <text x={300} y={-24} fill={WHITE} fontFamily={BIG} fontSize={44}>{name}</text>
            {parts.map(([col, v, lab], i) => {
              const w = 1320 * v / 100 * k, x0 = x; x += 1320 * v / 100 * k;
              return <g key={i}><rect x={x0} y={0} width={Math.max(0, w - 4)} height={110} fill={col} />
                {w > 140 ? <text x={x0 + 18} y={70} fill={BG} fontFamily={BIG} fontSize={34}>{lab} {v}%</text> : null}</g>;
            })}
          </g>;
        })}
        <text x={300} y={860} fill={GREY} fontFamily={SMALL} fontWeight={700} fontSize={22} letterSpacing={2}>ROUGH SHARES FOR DATA CENTERS (IEA)</text>
      </svg>
    </Scene>
  );
}
function E7({t, a, b}) {   // the tech giants chase power of their own
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={b} each={1.7} pics={[{src: D + 'pylon-2.jpg', credit: Z0('Foto3821'), pos: '50% 30%'}, {src: D + 'hydro-three-gorges.jpg', credit: CC('Le Grand Portage')}]} />
    </Scene>
  );
}
function E8({t, at, a, b, fps}) {   // Microsoft and Three Mile Island
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={b} pics={[{src: D + 'tmi-color.jpg', credit: PD('US Department of Energy')}, {src: D + 'tmi-nrc.jpg', credit: CC('Nuclear Regulatory Commission')}, {src: D + 'tmi-plant.jpg', credit: 'Photo: Wikimedia Commons, public domain'}, {src: D + 'tmi-color.jpg', credit: PD('US Department of Energy'), zoom: [1.8, 1.6], origin: '50% 45%'}]} />
      <Tag t={t} a={at(8, 'Three') - 0.2}>THREE MILE ISLAND · PENNSYLVANIA</Tag>
      <Chip t={t} a={at(8, 'Microsoft') - 0.05} x={1500} y={620} fps={fps} color={CYAN}>MICROSOFT</Chip>
      <Chip t={t} a={at(8, '20y') - 0.05} x={1500} y={730} fps={fps} color={AMBER}>20-YEAR DEAL</Chip>
      <Chip t={t} a={at(8, 'restarted') - 0.05} x={1500} y={840} fps={fps} color={WHITE} size={36}>RESTART PLANNED ~2028</Chip>
    </Scene>
  );
}
function E9({t, at, a, b}) {   // Google: small reactors; everyone: wind and solar
  const ws = at(9, 'wind') - 0.3;
  return (
    <Scene t={t} a={a} b={b}>
      {t < ws ? <Slides t={t} a={a} b={ws} pics={[{src: D + 'kairos-tour.jpg', credit: CC('Nuclear Regulatory Commission')}, {src: D + 'kairos-tour.jpg', credit: CC('Nuclear Regulatory Commission'), zoom: [1.7, 1.5], origin: '40% 45%'}]} />
        : <Slides t={t} a={ws} b={b} each={2.0} pics={[{src: D + 'wind-kanyakumari.jpg', credit: CC('Roshan Gracious', 'CC BY 4.0')}, {src: D + 'solar-mead.jpg', credit: Z0('AllTheUsernamesAreInUse'), zoom: [1.7, 1.5], origin: '50% 70%'}]} />}
      <Tag t={t} a={at(9, 'small') - 0.2} until={ws - 0.2}>GOOGLE · SMALL NUCLEAR REACTORS</Tag>
      <Tag t={t} a={ws + 0.2}>WIND AND SOLAR</Tag>
    </Scene>
  );
}
function E10({t, a, b}) {   // building the data center itself
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={b} each={1.6} pics={[{src: D + 'military-dc.jpg', credit: CC('Kecko')}, {src: D + 'bu-construction-1.jpg', credit: CC('Chris Rycroft')}]} />
    </Scene>
  );
}
function E11({t, at, a, b}) {   // land near power lines, water and fiber
  const kp = ease(t, at(11, 'power') - 0.2, 0.9), kw = ease(t, at(11, 'water') - 0.2, 0.9), kf = ease(t, at(11, 'fiber') - 0.2, 0.9);
  const yrs = ease(t, at(11, 'years') - 0.2, 0.4);
  const line = (k, d, col, dash) => <path d={d} fill="none" stroke={col} strokeWidth={12} strokeDasharray={dash ? `24 14` : `${2000 * k} 2000`} opacity={k > 0 ? 1 : 0} strokeLinecap="round" />;
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {/* the plot of land */}
        <rect x={760} y={300} width={400} height={300} rx={8} fill="#1A2A1A" stroke={GREEN} strokeWidth={5} strokeDasharray="20 12" />
        <text x={960} y={460} textAnchor="middle" fill={GREEN} fontFamily={BIG} fontSize={40}>THE LAND</text>
        {line(kp, 'M 120 180 L 760 360', AMBER)}
        {line(kw, 'M 120 760 L 760 540', BLUE)}
        {line(kf, 'M 1800 180 L 1160 400', CYAN)}
        <text x={160} y={150} fill={AMBER} fontFamily={BIG} fontSize={38} opacity={kp}>POWER LINES</text>
        <text x={160} y={820} fill={BLUE} fontFamily={BIG} fontSize={38} opacity={kw}>WATER</text>
        <text x={1780} y={150} textAnchor="end" fill={CYAN} fontFamily={BIG} fontSize={38} opacity={kf}>FIBER OPTIC CABLES</text>
        <text x={960} y={780} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={52} opacity={yrs}>FINDING IT CAN TAKE YEARS</text>
      </svg>
    </Scene>
  );
}
function E12({t, at, a, b}) {   // the materials
  const P = [{w: 'steel', src: 'steel-taiwan.jpg', c: Z0('SSJF01'), lab: 'STEEL'}, {w: 'concrete', src: 'steel-manhattan.jpg', c: CC('Mavencostseg', 'CC BY 4.0'), lab: 'STEEL & CONCRETE'},
             {w: 'copper', src: 'cable-drum.jpeg', c: CC('Wikimedia Commons user', 'CC BY 3.0'), lab: 'COPPER CABLES'}, {w: 'cooling', src: 'fibre-reel.jpg', c: CC('Antti Leppanen', 'CC BY 4.0'), lab: 'CABLES, COOLING, GENERATORS'},
             {w: 'chips', src: '../h100.png', c: CC('Geekerwan', 'CC BY 3.0'), lab: 'THE CHIPS'}];
  const starts = P.map((p, i) => (i ? at(12, p.w) - 0.2 : a));
  let i = 0; for (let k = 0; k < P.length; k++) if (t >= starts[k]) i = k;
  const end = i < P.length - 1 ? starts[i + 1] : b;
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={starts[i]} b={end} each={2.4} pics={[{src: D + P[i].src, credit: P[i].c, zoom: i % 2 ? [1.12, 1.02] : [1.02, 1.12]}]} />
      <Tag t={t} a={starts[i] + 0.1}>{P[i].lab}</Tag>
    </Scene>
  );
}
function E13({t, at, a, b}) {   // 18 to 30 months to build
  const k = ease(t, a + 0.2, Math.max(1, b - a - 0.6), Easing.inOut(Easing.cubic));
  const floors = Math.floor(k * 8);
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <line x1={300} y1={760} x2={1620} y2={760} stroke="#2A3A50" strokeWidth={6} />
        {Array.from({length: floors + 1}, (_, i) => <rect key={i} x={720} y={700 - i * 60} width={480} height={56} rx={4} fill="#1B2838" stroke={CYAN} strokeWidth={3} opacity={i === floors ? clamp01(k * 8 - floors) : 1} />)}
        <rect x={300} y={830} width={1320} height={24} rx={12} fill="#1E2C3E" />
        <rect x={300} y={830} width={1320 * k} height={24} rx={12} fill={AMBER} />
        <text x={300} y={900} fill={GREY} fontFamily={BIG} fontSize={30}>START</text>
        <text x={1620} y={900} textAnchor="end" fill={AMBER} fontFamily={BIG} fontSize={30}>18–30 MONTHS</text>
      </svg>
    </Scene>
  );
}
function E14({t, a, b}) {   // but it has a cost
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={b} each={1.8} pics={[{src: D + 'coal-yallourn.jpg', credit: CC('Joel200716', 'CC BY 4.0'), zoom: [1.5, 1.3], origin: '60% 40%'}, {src: D + 'hydro-three-gorges.jpg', credit: CC('Le Grand Portage'), zoom: [1.6, 1.4], origin: '40% 50%'}]} />
    </Scene>
  );
}
function E15({t, a, b}) {   // So, do data centers pollute? (into chapter 4: no fade)
  const k = ease(t, a, 0.5), drift = (t - a);
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g opacity={k}>
          <rect x={660} y={420} width={600} height={300} rx={12} fill="#162232" stroke={CYAN} strokeWidth={5} />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={700 + i * 140} y={470} width={100} height={200} rx={6} fill="#0B1522" stroke="#2D4560" />)}
          <rect x={1120} y={300} width={60} height={120} fill="#2A3A50" />
          {[0, 1, 2, 3, 4].map((i) => {
            const q = (drift * 0.4 + i / 5) % 1;
            return <circle key={i} cx={1150 + q * 120} cy={280 - q * 200} r={30 + q * 50} fill={GREY} opacity={0.4 * (1 - q)} />;
          })}
          <path d="M 560 700 q -30 -60 0 -110 q 30 50 0 110 Z" fill={BLUE} opacity={0.8} />
        </g>
        <text x={960} y={250} textAnchor="middle" fill={AMBER} fontFamily={BIG} fontSize={140} opacity={ease(t, a + 0.5, 0.5)}>?</text>
      </svg>
    </Scene>
  );
}

const SCENES = [E0, E1, E2, E3, E4q, E5mix, E6, E7giants, E8, E9deals, E10plan, E11, E12build, E13, E14cost, E15];   // Bassel's notes 12-11: drawn scenes from DcFix.jsx
export const DcHistory3 = ({lines = [], words = [], seconds = 108}) => {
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

export {E6, E8, E13};
