// DcV4.jsx: "The Hidden Factories Behind AI" v4, chapters 3 + 4 merged into one "Energy and Pollution" part in Bassel's order
// (2026-12-14 14:35 voice note): the question -> how much energy -> where it comes from -> pollution 1 the power, 2 building them,
// 3 water (incl. warm water into rivers) -> the solutions (clean power, heat for homes) -> more data centers, the challenge, a question.
// His notes on this part: the 100,000-homes animation starts with the line (no black screen); no video from space; Odense = the
// animation straight away (no city photos); no "double" at the end. Reuses the chapter 3/4 drawings under their NEW line numbers
// (`re(C, old)`: the scene asks for its old line, gets the new one). Written by Ocean (Opus).
import React from 'react';
import {AbsoluteFill, Easing, useCurrentFrame, useVideoConfig} from 'remotion';
import {E4q, E5mix, E7giants, E9deals, E10plan, E12build, F2mix, F3co2, F6water, F13buyers} from './DcFix';
import {E6, E8, E13} from './DcHistory3';
import {F1, F4, F5, F7, F8, F9} from './DcHistory4';
import {Grid, Tag, Chip, Scene, makeAt, ease, pop, clamp01, lerp, W, H, BG, BLUE, CYAN, AMBER, WHITE, GREY, RED, BIG, SMALL, XF} from './DcHistory1';

const GREEN = '#7BD86A', SMOKE = '#8A8F98';

function Plate({x, y, k, big, small, color = AMBER}) {
  if (k <= 0.01) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 20}px)`, background: 'rgba(6,11,20,0.86)',
      border: `3px solid ${color}`, borderRadius: 16, padding: '14px 30px'}}>
      <div style={{fontFamily: BIG, fontSize: 84, color: WHITE, lineHeight: 1}}>{big}</div>
      <div style={{fontFamily: SMALL, fontWeight: 800, fontSize: 26, color, letterSpacing: 2}}>{small}</div>
    </div>
  );
}
function House({x, y, s = 1, on = 1}) {
  const lit = on > 0.5;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M -40 0 L 0 -36 L 40 0 L 40 44 L -40 44 Z" fill={lit ? '#3A2A1A' : '#141E2C'} stroke={lit ? AMBER : '#33445A'} strokeWidth={4} />
      <rect x={-12} y={14} width={24} height={30} fill={lit ? AMBER : '#1B2A3A'} />
    </g>
  );
}
function Building({x, y, s = 1, o = 1}) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
      <rect x={-300} y={-150} width={600} height={300} rx={12} fill="#162232" stroke={CYAN} strokeWidth={5} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-260 + i * 140} y={-100} width={100} height={200} rx={6} fill="#0B1522" stroke="#2D4560" />)}
      {[0, 1, 2, 3].map((i) => [0, 1, 2, 3, 4].map((j) => <circle key={i + '-' + j} cx={-238 + i * 140} cy={-70 + j * 36} r={5} fill={j % 2 ? CYAN : GREEN} />))}
    </g>
  );
}
function Smoke({x, y, t, s = 1, o = 1}) {
  return (
    <g opacity={o}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const q = (t * 0.35 + i / 6) % 1;
        return <circle key={i} cx={x + q * 140 * s} cy={y - q * 260 * s} r={(26 + q * 60) * s} fill={SMOKE} opacity={0.45 * (1 - q)} />;
      })}
    </g>
  );
}
function Bolt({x, y, s = 1, color = AMBER, o = 1}) {
  return <path transform={`translate(${x},${y}) scale(${s})`} d="M 10 -60 L -30 8 L -2 8 L -14 60 L 30 -10 L 2 -10 Z" fill={color} opacity={o} />;
}
function Drop({x, y, s = 1, color = BLUE, o = 1}) {
  return <path transform={`translate(${x},${y}) scale(${s})`} d="M 0 -60 C 30 -20 42 2 42 22 C 42 46 22 62 0 62 C -22 62 -42 46 -42 22 C -42 2 -30 -20 0 -60 Z" fill={color} opacity={o} />;
}

// 0: the big question
function Q0({t, at, a, b, fps}) {
  const ke = ease(t, at(0, 'energy') - 0.3, 0.5), kp = ease(t, at(0, 'pollute') - 0.3, 0.5);
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.35} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Building x={960} y={560} s={0.9} o={ease(t, a, 0.5)} />
        <g opacity={ke}><Bolt x={600} y={420} s={1.6 + 0.08 * Math.sin(t * 6)} /><path d="M 650 470 L 700 520" stroke={AMBER} strokeWidth={6} strokeDasharray="10 10" /></g>
        <g opacity={kp}><rect x={1230} y={300} width={56} height={110} fill="#2A3A50" /><Smoke x={1258} y={290} t={t} /></g>
      </svg>
      <Chip t={t} a={at(0, 'hungry') - 0.1} x={560} y={200} fps={fps} color={AMBER}>HOW MUCH ENERGY?</Chip>
      <Chip t={t} a={at(0, 'pollute') - 0.1} x={1360} y={200} fps={fps} color={RED}>HOW MUCH POLLUTION?</Chip>
    </Scene>
  );
}
// 1-2: 415 TWh counted on a bar, then as much as all of France (no video from space)
function E01({t, at, a, b}) {
  const four = at(1, 'four') - 0.3, g0 = ease(t, four, 1.6, Easing.out(Easing.cubic)), n = Math.round(415 * g0);
  const fr = at(2, 'France') - 0.3, g = ease(t, fr, 1.2, Easing.out(Easing.cubic)), per = 560 / 500;
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute', transform: 'scale(1.1)', transformOrigin: '960px 500px'}}>
        <line x1={460} y1={780} x2={1460} y2={780} stroke="#2A3A50" strokeWidth={4} />
        <rect x={600} y={780 - 415 * per * g0} width={200} height={415 * per * g0} fill={CYAN} />
        <text x={700} y={760 - 415 * per * g0} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={48} opacity={ease(t, four, 0.3)}>{n} TWh</text>
        <text x={700} y={830} textAnchor="middle" fill={GREY} fontFamily={BIG} fontSize={32}>DATA CENTERS · 2024</text>
        <g opacity={ease(t, fr, 0.3)}>
          <rect x={1120} y={780 - 445 * per * g} width={200} height={445 * per * g} fill={BLUE} />
          {[0, 1, 2].map((i) => <rect key={i} x={1120 + i * 66.7} y={780 - 445 * per * g - 34} width={66.7} height={22} fill={['#0055A4', '#FFFFFF', '#EF4135'][i]} opacity={g} />)}
          <text x={1220} y={830} textAnchor="middle" fill={GREY} fontFamily={BIG} fontSize={32}>ALL OF FRANCE</text>
        </g>
        <text x={960} y={160} textAnchor="middle" fill={GREY} fontFamily={SMALL} fontWeight={800} fontSize={26} letterSpacing={2}>ELECTRICITY IN ONE YEAR · TERAWATT HOURS · IEA</text>
      </svg>
    </Scene>
  );
}
// 3: 100,000 homes; the biggest: 20 times that. The houses start with the line (his note 6: the screen was black for a long time)
function E3b({t, at, a, b}) {
  const k = ease(t, a + 0.15, Math.max(1.2, at(3, '100') - a), Easing.out(Easing.quad));
  const x20 = ease(t, at(3, '20') - 0.2, 1.6, Easing.inOut(Easing.cubic));
  const z = lerp(1, 0.22, x20);
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Building x={250} y={300} s={0.32} o={ease(t, a, 0.4) * (1 - x20)} />
        <g transform={`translate(1010,470) scale(${z})`}>
          {Array.from({length: 20}, (_, blk) => {
            const bx = (blk % 5 - 2) * 1500, by = (Math.floor(blk / 5) - 1.5) * 820;
            const show = blk === 0 ? 1 : clamp01((x20 - 0.15 - blk * 0.035) * 4);
            return show > 0 ? <g key={blk} transform={`translate(${blk === 0 ? 0 : bx},${blk === 0 ? 0 : by})`} opacity={show}>
              {Array.from({length: 60}, (_, i) => {
                const hk = clamp01((k * 63 - i) / 3);   // Bassel 12-15: the last houses never finished growing (k*60 - i < 3)
                return hk > 0 ? <House key={i} x={(i % 12 - 5.5) * 110} y={(Math.floor(i / 12) - 2) * 120} s={0.9 * (0.6 + 0.4 * hk)} /> : null;
              })}
            </g> : null;
          })}
        </g>
      </svg>
      <Plate x={60} y={640} k={ease(t, at(3, '100') - 0.3, 0.4) * (1 - ease(t, at(3, '20') - 0.2, 0.3))} big="100,000 HOMES" small="ONE TYPICAL AI DATA CENTER" />
      <Plate x={60} y={640} k={ease(t, at(3, '20') + 0.2, 0.4)} big="× 20" small="THE BIGGEST BEING BUILT NOW" color={RED} />
    </Scene>
  );
}
// 12 (Bassel 12-15 10:03): no steel/concrete animations; one short line: the construction itself has a carbon footprint.
// A building goes up smoothly (a crane on top), and on 'carbon' a soft CO2 cloud rises from the site.
function C12({t, at, a, b, fps}) {
  const k = ease(t, a + 0.1, Math.max(1.5, b - a - 0.8), Easing.inOut(Easing.cubic));
  const kc = ease(t, at(12, 'carbon') - 0.3, 1.2, Easing.out(Easing.cubic));
  const top = 760 - 420 * k;
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <line x1={300} y1={760} x2={1620} y2={760} stroke="#2A3A50" strokeWidth={6} />
        <rect x={700} y={top} width={520} height={760 - top} fill="#1B2838" stroke={CYAN} strokeWidth={3} />
        {Array.from({length: 7}, (_, i) => 700 - i * 60 > top + 10 ? <line key={i} x1={700} y1={700 - i * 60} x2={1220} y2={700 - i * 60} stroke="#2E4A66" strokeWidth={2} /> : null)}
        <g transform={`translate(1150,${top})`} stroke={AMBER} strokeWidth={6} fill="none">
          <line x1={0} y1={0} x2={0} y2={-150} /><line x1={-260} y1={-150} x2={90} y2={-150} />
          <line x1={-200} y1={-150} x2={-200} y2={-90} strokeWidth={3} />
          <rect x={-220} y={-90} width={40} height={24} fill={AMBER} stroke="none" />
        </g>
        <g opacity={kc} transform={`translate(470,${520 - 70 * kc})`}>
          {[[-110, 20, 80], [0, -30, 110], [120, 15, 85], [10, 50, 90]].map(([dx, dy, r], i) => <circle key={i} cx={dx} cy={dy} r={r * (0.75 + 0.25 * kc)} fill={SMOKE} opacity={0.7} />)}
          <text x={5} y={30} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={84}>CO₂</text>
        </g>
      </svg>
      <Chip t={t} a={at(12, 'carbon') + 0.2} x={1560} y={330} fps={fps} color={SMOKE}>A CARBON FOOTPRINT</Chip>
    </Scene>
  );
}
// 13: steel and concrete release CO2; Microsoft's emissions +23% since 2020, mostly from building data centers
function B13({t, at, a, b, fps}) {
  const ms = at(13, 'Microsoft') - 0.3, km = ease(t, ms, 0.5), g = ease(t, at(13, 'quarter') - 0.3, 1.3, Easing.out(Easing.cubic));
  const kc = ease(t, at(13, 'carbon') - 0.3, 0.8);
  const left = 1 - ease(t, ms, 0.5);
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g opacity={left}>
          {/* a steel beam and a block of concrete, each with its own cloud */}
          <g transform="translate(560,640)">
            <path d="M -200 -40 h 400 v 22 h -185 v 56 h 185 v 22 h -400 v -22 h 185 v -56 h -185 Z" fill="#7C8C9E" stroke="#C8D3DE" strokeWidth={3} />
            <text x={0} y={110} textAnchor="middle" fill={GREY} fontFamily={BIG} fontSize={34}>STEEL</text>
          </g>
          <g transform="translate(1360,640)">
            <rect x={-150} y={-70} width={300} height={140} fill="#8F8A80" stroke="#C9C2B4" strokeWidth={3} />
            {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={-110 + i * 44} cy={-20 + (i % 2) * 40} r={6} fill="#6E6A62" />)}
            <text x={0} y={120} textAnchor="middle" fill={GREY} fontFamily={BIG} fontSize={34}>CONCRETE</text>
          </g>
          <g opacity={kc}>
            {[[560, 520], [1360, 520]].map(([x, y], j) => (
              <g key={j} transform={`translate(${x},${y - 30 * kc})`}>
                {[[-70, 0, 70], [10, -40, 90], [90, 0, 70], [10, 30, 80]].map(([dx, dy, r], i) => <circle key={i} cx={dx} cy={dy - 90} r={r * (0.7 + 0.3 * kc)} fill={SMOKE} opacity={0.75} />)}
                <text x={10} y={-75} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={64}>CO₂</text>
              </g>
            ))}
          </g>
        </g>
        {km > 0 ? <g opacity={km}>
          <line x1={560} y1={780} x2={1360} y2={780} stroke="#2A3A50" strokeWidth={4} />
          <rect x={640} y={780 - 420} width={220} height={420} fill={BLUE} />
          <text x={750} y={830} textAnchor="middle" fill={GREY} fontFamily={BIG} fontSize={36}>2020</text>
          <rect x={1060} y={780 - 420 * (1 + 0.234 * g)} width={220} height={420 * (1 + 0.234 * g)} fill={RED} />
          <rect x={1060} y={780 - 420 * (1 + 0.234 * g)} width={220} height={420 * 0.234 * g} fill={AMBER} />
          <text x={1170} y={830} textAnchor="middle" fill={GREY} fontFamily={BIG} fontSize={36}>2024</text>
          <text x={1170} y={760 - 420 * (1 + 0.234 * g)} textAnchor="middle" fill={AMBER} fontFamily={BIG} fontSize={56} opacity={g}>+23%</text>
          <text x={960} y={190} textAnchor="middle" fill={GREY} fontFamily={SMALL} fontWeight={800} fontSize={26} letterSpacing={2}>MICROSOFT'S TOTAL EMISSIONS · 2025 SUSTAINABILITY REPORT</text>
        </g> : null}
      </svg>
      <Chip t={t} a={at(13, 'data') - 0.1} x={1560} y={330} fps={fps} color={AMBER}>MOSTLY FROM BUILDING</Chip>
    </Scene>
  );
}
// 15: the third way, the most important: water
function W15({t, at, a, b, fps}) {
  const k = pop(t, a + 0.1, fps);
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Drop x={960} y={470} s={2.6 * (0.6 + 0.4 * k)} o={Math.min(1, k * 1.4)} />
        {[0, 1, 2].map((i) => { const q = (t * 0.5 + i / 3) % 1; return <circle key={i} cx={960} cy={500} r={160 + q * 300} fill="none" stroke={BLUE} strokeWidth={4} opacity={0.5 * (1 - q) * k} />; })}
      </svg>
      <Chip t={t} a={at(15, 'important') - 0.1} x={960} y={180} fps={fps} color={BLUE}>THE MOST IMPORTANT</Chip>
    </Scene>
  );
}
// 19: warm water back into a river: the river warms, holds less oxygen, the fish struggle
function R19({t, at, a, b, fps}) {
  const kw = ease(t, at(19, 'warm') - 0.3, 1.2), kr = ease(t, at(19, 'river') - 0.3, 1.2), ko = ease(t, at(19, 'oxygen') - 0.3, 1.6), kf = ease(t, at(19, 'fish') - 0.3, 0.6);
  const heat = kr;
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.25} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="r19" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#1E4E86" /><stop offset={0.25 + 0.5 * heat} stopColor={heat > 0.05 ? '#B8523A' : '#1E4E86'} /><stop offset="1" stopColor="#1E4E86" /></linearGradient>
        </defs>
        {/* banks and the river */}
        <rect x={0} y={480} width={W} height={330} fill="url(#r19)" opacity={0.95} />
        <rect x={0} y={440} width={W} height={40} fill="#26402A" /><rect x={0} y={810} width={W} height={40} fill="#26402A" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => { const x = ((t * 90 + i * 300) % 2100) - 100; return <path key={i} d={`M ${x} ${560 + (i % 3) * 80} q 40 -16 80 0 q 40 16 80 0`} stroke="#ffffff55" strokeWidth={4} fill="none" />; })}
        {/* the data center and its pipe on the bank */}
        <Building x={330} y={280} s={0.42} />
        <path d="M 400 350 L 400 470" stroke={kw > 0.05 ? RED : '#2D4560'} strokeWidth={26} strokeLinecap="round" />
        {kw > 0.05 ? [0, 1, 2, 3].map((i) => { const q = (t * 0.8 + i / 4) % 1; return <ellipse key={i} cx={400 + q * 260} cy={500 + q * 40} rx={30 + q * 90} ry={10 + q * 20} fill={RED} opacity={0.35 * (1 - q) * kw} />; }) : null}
        {/* oxygen bubbles: fewer as the water warms */}
        {Array.from({length: 18}, (_, i) => { const show = i < 18 - Math.round(13 * ko); const q = (t * 0.4 + i * 0.137) % 1;
          return show ? <circle key={i} cx={760 + (i * 61) % 1050} cy={790 - q * 300} r={9} fill="none" stroke="#BFE6FF" strokeWidth={3} opacity={0.8 * (1 - q)} /> : null; })}
        {/* fish */}
        {[0, 1, 2].map((i) => { const x = 980 + i * 260 + 30 * Math.sin(t * (1.6 - kf) + i), y = 610 + i * 50;
          return <g key={i} transform={`translate(${x},${y})`} opacity={1 - 0.45 * kf}><ellipse cx={0} cy={0} rx={48} ry={20} fill="#D9C46A" /><path d="M 44 0 L 78 -20 L 78 20 Z" fill="#D9C46A" /><circle cx={-26} cy={-5} r={4} fill="#14202E" /></g>; })}
        {/* a thermometer */}
        <g transform="translate(1760,250)">
          <rect x={-18} y={0} width={36} height={300} rx={18} fill="#0B1522" stroke={WHITE} strokeWidth={4} />
          <rect x={-10} y={300 - 80 - 190 * heat} width={20} height={80 + 190 * heat} rx={10} fill={heat > 0.4 ? RED : BLUE} />
          <circle cx={0} cy={318} r={34} fill={heat > 0.4 ? RED : BLUE} stroke={WHITE} strokeWidth={4} />
        </g>
      </svg>
      <Chip t={t} a={at(19, 'oxygen') - 0.1} x={1120} y={200} fps={fps} color={BLUE}>WARMER WATER = LESS OXYGEN</Chip>
      <Chip t={t} a={at(19, 'fish') - 0.1} x={1120} y={310} fps={fps} color={AMBER}>FISH AND PLANTS SUFFER</Chip>
    </Scene>
  );
}
// 25: Odense, the animation straight away (his note 8: no city photos, no enclosed land)
function F14b({t, at, a, b}) {
  const hs = at(27, 'warms') - 0.3;
  const k = ease(t, hs, Math.max(1.2, b - hs - 0.6), Easing.inOut(Easing.cubic)), kp = ease(t, a + 0.2, 1.0);
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Building x={330} y={500} s={0.45} />
        <path d="M 470 500 L 640 500" stroke={RED} strokeWidth={14} strokeLinecap="round" strokeDasharray={`${170 * kp} 200`} />
        <path d="M 470 530 L 640 530" stroke={BLUE} strokeWidth={14} strokeLinecap="round" strokeDasharray={`${170 * kp} 200`} />
        {[0, 1, 2].map((i) => { const q = (t * 0.7 + i / 3) % 1; return <circle key={i} cx={470 + q * 170} cy={500} r={8} fill="#FFD0A0" opacity={kp * (1 - q)} />; })}
        {Array.from({length: 66}, (_, i) => <House key={i} x={720 + (i % 11) * 100} y={230 + Math.floor(i / 11) * 105} s={0.8} on={clamp01(k * 66 - i)} />)}
        <text x={330} y={640} textAnchor="middle" fill={CYAN} fontFamily={BIG} fontSize={30}>META · ODENSE</text>
      </svg>
      <Tag t={t} a={at(27, 'Odense') - 0.2}>ODENSE · DENMARK</Tag>
      <Plate x={60} y={700} k={ease(t, hs + 0.3, 0.4)} big="≈ 11,000 HOMES" small="WARMED BY ITS HEAT" color={AMBER} />
    </Scene>
  );
}
// 26: more and more data centers will be built (no number: no repeat of the 2030 forecast)
function G26({t, at, a, b}) {
  const k = ease(t, at(28, 'more') - 0.3, Math.max(1.5, b - at(28, 'more') - 0.3), Easing.inOut(Easing.quad));
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {Array.from({length: 24}, (_, i) => {
          const c = i % 6, r = Math.floor(i / 6), q = clamp01(k * 24 - i);
          return q > 0 ? <Building key={i} x={330 + c * 250} y={210 + r * 170} s={0.32 * (0.5 + 0.5 * q)} o={q} /> : null;
        })}
      </svg>
    </Scene>
  );
}
// 27: the end: the challenge and the question, then the title (drawn, no picture from space)
function End27({t, at, a, b, seconds}) {
  const kq = ease(t, at(29, 'Can') - 0.2, 0.6), kt = ease(t, at(29, 'hidden') - 0.2, 0.8), out = ease(t, seconds - 1.6, 1.5, Easing.linear);
  const clean = ease(t, at(29, 'clean') - 0.3, 1.4);
  return (
    <Scene t={t} a={a} b={b + 5}><Grid t={t} o={0.35} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Building x={960} y={660} s={0.7} />
        <rect x={1110} y={430} width={46} height={80} fill="#2A3A50" opacity={1 - clean} />
        <Smoke x={1133} y={420} t={t} o={1 - clean} s={0.8} />
        <g opacity={clean}>
          <g transform={`translate(560,560) rotate(${t * 60})`}>{[0, 120, 240].map((r) => <rect key={r} x={-6} y={-110} width={12} height={110} rx={6} fill={WHITE} transform={`rotate(${r})`} />)}</g>
          <rect x={554} y={560} width={12} height={220} fill={WHITE} />
          <circle cx={1400} cy={470} r={60} fill={AMBER} /><rect x={1300} y={640} width={200} height={110} fill="#1D3B66" stroke={CYAN} strokeWidth={4} />
        </g>
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', opacity: kt, transform: `translateY(${(1 - kt) * 24}px)`}}>
        <div style={{fontFamily: BIG, fontSize: 92, color: WHITE, letterSpacing: 3, textShadow: '0 4px 24px #000'}}>THE HIDDEN FACTORIES</div>
        <div style={{fontFamily: BIG, fontSize: 62, color: AMBER, letterSpacing: 6, textShadow: '0 4px 24px #000'}}>BEHIND AI</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center', opacity: kq, fontFamily: BIG, fontSize: 60, color: CYAN, textShadow: '0 4px 24px #000'}}>CAN WE DO IT IN TIME?</div>
      <AbsoluteFill style={{background: '#000', opacity: out}} />
    </Scene>
  );
}

// a scene from chapter 3 or 4, asking for its old line number, gets its new one
const re = (C, old, now) => (p) => <C {...p} at={(i, w, n) => p.at(i === old ? now : i, w, n)} />;
// [first line, scene]; a scene runs until the next entry's first line
// Bassel 12-15: old lines 12-14 (materials, steel and concrete, build time) became ONE line 12, so every later line moved up 2.
// `up(C)`: a scene that still asks for an old line number (15 and later) gets the new one.
const up = (C) => (p) => <C {...p} at={(i, w, n) => p.at(i >= 15 ? i - 2 : i, w, n)} />;
const ENTRIES = [
  [0, Q0], [1, E01], [3, E3b], [4, E4q], [5, E5mix], [6, E6],
  [7, re(F1, 1, 7)], [8, re(F2mix, 2, 8)], [9, re(F3co2, 3, 9)], [10, re(F4, 4, 10)],
  [11, re(E10plan, 10, 11)], [12, C12],
  [13, up(W15)], [14, up(re(F5, 5, 16))], [15, up(re(F6water, 6, 17))], [16, up(re(F7, 7, 18))], [17, up(R19)],
  [18, up(re(F8, 8, 20))], [19, up(re(F9, 9, 21))],   // Bassel 12-14 16:16: the e-waste part back, as it was (old chapter 4 lines 8-9)
  [20, up(re(E7giants, 20, 22))], [22, up(re(E8, 8, 24))], [23, up(re(E9deals, 9, 25))], [24, up(re(F13buyers, 13, 26))], [25, up(F14b)],
  [26, up(G26)], [27, up(End27)],
];
// the three ways it pollutes + the answers, as a small corner label so the order is easy to follow
const STAGES = [[7, 11, '1 · THE POWER', AMBER], [11, 13, '2 · BUILDING THEM', SMOKE], [13, 18, '3 · WATER', BLUE], [18, 20, '4 · WASTE', GREY], [20, 26, 'THE ANSWERS', GREEN]];
function Stage({t, T}) {
  return STAGES.map(([s, e, txt, col]) => {
    const k = ease(t, T(s) + 0.2, 0.4) * (1 - ease(t, T(e) - 0.3, 0.3));
    return k > 0.01 ? <div key={txt} style={{position: 'absolute', right: 40, top: 36, opacity: k, background: 'rgba(6,11,20,0.85)', border: `3px solid ${col}`, borderRadius: 12,
      padding: '8px 20px', fontFamily: BIG, fontSize: 30, color: col, letterSpacing: 2}}>{txt}</div> : null;
  });
}
export const DcPollute = ({lines = [], words = [], seconds = 209}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const at = makeAt(lines);
  const T = (i) => (lines[i] ? lines[i].t0 - 0.25 : seconds);
  return (
    <AbsoluteFill style={{background: BG}}>
      {ENTRIES.map(([li, C], k) => {
        const a = k ? T(li) : 0, b = k < ENTRIES.length - 1 ? T(ENTRIES[k + 1][0]) : seconds + 1;
        return t >= a - XF && t < b + XF ? <C key={k} t={t} at={at} fps={fps} a={a} b={b} seconds={seconds} /> : null;
      })}
      <Stage t={t} T={T} />
    </AbsoluteFill>
  );
};
