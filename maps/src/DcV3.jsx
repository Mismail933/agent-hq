// DcV3.jsx: Bassel's 4 remarks on the Data Centers film (2026-12-13 22:06-22:10, go 22:11). Written by Ocean (Opus), never Fable.
// 1) the layout: a floor plan first (building, halls, rows of racks, cold and hot aisles, cooling, power, generators), then the
//    camera dives into one row and real footage from inside a data center takes over;
// 3) Nvidia (two new lines in chapter 2): ~80% of AI chips as a donut, then the CEO quitting in November 2026: the stock line falls
//    14% in a day, the AI world shakes, he is back eleven days later (+31%: the same sources as Bassel's Nvidia Shorts).
// Everything important stays above y 900 (captions). Pure function of the frame.
import React from 'react';
import {V} from './dcvCredits';
import {AbsoluteFill, Easing} from 'remotion';
import {Grid, Film, Scene, Tag, ease, inout, pop, clamp01, lerp, rnd, W, H, BG, BLUE, CYAN, AMBER, WHITE, GREY, RED, BIG, SMALL} from './DcHistory1';

const LIN = Easing.linear;
const GREEN = '#76B900';
export const FOOT = {
  walk: {src: 'fs/dcv/dc-a.mp4', from: 6, credit: 'Video: Lawrence Systems / Wikimedia Commons, CC BY 3.0'},   // Lawrence Systems' data center film
  huang: {src: 'fs/dcv/huang-computex.mp4', from: 12, credit: 'Video: 눈쟁이 (Computex 2025) / Wikimedia Commons, CC BY 3.0'},
};

// ---------- 1) the floor plan ----------
const HX = (i) => 240 + i * 340;          // three halls
const ROWS = 7, RY = (j) => 236 + j * 84;  // rows of racks in each hall
function FloorPlan({t, at, a, b, fps}) {
  const hl = at(1, 'halls'), rw = at(1, 'rows'), cb = at(1, 'cabinets'), rk = at(1, 'racks');
  const draw = ease(t, a + 0.05, 1.1, LIN);
  const z = inout(t, cb + 0.1, 1.3), s = lerp(1, 2.4, z * z);   // 12-14: drawn to the end, so a closer look stays readable
  const cx = lerp(960, HX(1) + 160, z), cy = lerp(500, RY(3) + 40, z);
  const foot = 0;   // Bassel 12-14: no footage after the floor plan, it stays drawn
  const per = 2 * (1520 + 740);
  const rooms = [['COOLING', 170, 370, CYAN], ['POWER', 390, 590, AMBER], ['GENERATORS', 610, 830, GREY]];
  return (
    <Scene t={t} a={a} b={b}>
      <Grid t={t} o={0.25} />
      {foot < 1 ? <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(960,500) scale(${s}) translate(${-cx},${-cy})`}>
          {/* the building, drawn on */}
          <rect x={200} y={130} width={1520} height={740} rx={10} fill="#0A1422" stroke={WHITE} strokeWidth={5} strokeDasharray={per} strokeDashoffset={per * (1 - draw)} />
          {/* halls */}
          {[0, 1, 2].map((i) => { const k = ease(t, hl - 0.15 + i * 0.12, 0.4); return (
            <g key={i} opacity={k}>
              <rect x={HX(i)} y={170} width={320} height={660} rx={6} fill="#0E1B2C" stroke={BLUE} strokeWidth={3} />
              <text x={HX(i) + 160} y={208} textAnchor="middle" fill={BLUE} fontFamily={BIG} fontSize={26}>{`HALL ${i + 1}`}</text>
            </g>); })}
          {/* aisles (cold blue / hot red, between the rows), then the rows of racks */}
          {[0, 1, 2].map((i) => Array.from({length: ROWS - 1}, (_, j) => (
            <rect key={`a${i}${j}`} x={HX(i) + 24} y={RY(j) + 28} width={272} height={56} fill={j % 2 ? RED : CYAN} opacity={0.16 * ease(t, rw + 1.1, 0.6)} />)))}
          {[0, 1, 2].map((i) => Array.from({length: ROWS}, (_, j) => {
            const k = ease(t, rw - 0.1 + (i * ROWS + j) * 0.045, 0.25);
            return k > 0 ? <g key={`r${i}${j}`} opacity={k}>{Array.from({length: 8}, (_, q) => (
              <g key={q}><rect x={HX(i) + 24 + q * 34} y={RY(j)} width={31} height={28} rx={2} fill="#1A2738" stroke="#3E5674" strokeWidth={2} />
                <circle cx={HX(i) + 35 + q * 34} cy={RY(j) + 14} r={2.6} fill={rnd(i * 97 + j * 13 + q + Math.floor(t * 5)) < 0.6 ? CYAN : '#24364A'} /></g>))}</g> : null;
          }))}
          {/* the rooms beside the halls */}
          {rooms.map(([n, y0, y1, c], i) => { const k = ease(t, a + 0.7 + i * 0.15, 0.4); return (
            <g key={n} opacity={k}>
              <rect x={1290} y={y0} width={390} height={y1 - y0} rx={6} fill="#0E1B2C" stroke={c} strokeWidth={3} />
              <text x={1485} y={(y0 + y1) / 2 + 12} textAnchor="middle" fill={c} fontFamily={BIG} fontSize={32}>{n}</text>
            </g>); })}
          {/* aisle names */}
          <g opacity={ease(t, rw + 1.3, 0.4) * (1 - z)}>
            <text x={HX(2) + 160} y={RY(0) + 64} textAnchor="middle" fill={CYAN} fontFamily={BIG} fontSize={19}>COLD AISLE</text>
            <text x={HX(2) + 160} y={RY(1) + 64} textAnchor="middle" fill={RED} fontFamily={BIG} fontSize={19}>HOT AISLE</text>
          </g>
        </g>
      </svg> : null}
      <Tag t={t} a={a + 0.2} until={cb + 0.3}>FLOOR PLAN</Tag>
      {foot > 0 ? <AbsoluteFill style={{opacity: foot}}><Film t={t} a={cb + 0.95} src={FOOT.walk.src} from={FOOT.walk.from} credit={FOOT.walk.credit} zoom={[1.05, 1.15]} /></AbsoluteFill> : null}
      <Tag t={t} a={Math.max(cb + 1.1, rk - 0.2)} color={CYAN}>RACKS</Tag>
    </Scene>
  );
}

// ---------- 3) Nvidia ----------
function Chip({x, y, s = 1, k = 1}) {   // a big AI chip on its board
  return (
    <g transform={`translate(${x},${y}) scale(${s * (0.6 + 0.4 * k)})`} opacity={k}>
      <rect x={-250} y={-190} width={500} height={380} rx={18} fill="#0E1A12" stroke="#2E5A3A" strokeWidth={5} />
      {Array.from({length: 14}, (_, i) => <g key={i}>
        <rect x={-175 + i * 25} y={-150} width={10} height={36} fill="#C9A227" /><rect x={-175 + i * 25} y={114} width={10} height={36} fill="#C9A227" /></g>)}
      <rect x={-170} y={-110} width={340} height={220} rx={12} fill="#2A3442" stroke={GREY} strokeWidth={5} />
      <rect x={-140} y={-82} width={280} height={164} rx={8} fill="#55657A" />
      <text x={0} y={14} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={46}>AI CHIP</text>
    </g>
  );
}
export function Nv1({t, at, a, b, fps}) {   // Most of these chips come from one company, Nvidia: about 80% of the world's AI chips.
  const nv = at(15, 'Nvidia'), p80 = at(15, '80');
  const kc = pop(t, a + 0.05, fps), kn = pop(t, nv - 0.1, fps);
  const fill = ease(t, p80 - 0.2, 1.1, Easing.out(Easing.cubic)) * 0.8;
  const R = 210, C = 2 * Math.PI * R, kd = ease(t, p80 - 0.5, 0.35);
  return (
    <Scene t={t} a={a} b={b}>
      <Grid t={t} o={0.3} tint={GREEN} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Chip x={kd > 0 ? lerp(960, 560, ease(t, p80 - 0.6, 0.6)) : 960} y={480} k={kc} />
        <text x={kd > 0 ? lerp(960, 560, ease(t, p80 - 0.6, 0.6)) : 960} y={230} textAnchor="middle" fill={GREEN} fontFamily={BIG} fontSize={84}
          opacity={Math.min(1, kn * 1.4)} transform={`translate(0,${(1 - kn) * 20})`}>NVIDIA</text>
        <g opacity={kd}>
          <circle cx={1360} cy={470} r={R} fill="none" stroke="#2A3646" strokeWidth={74} />
          <circle cx={1360} cy={470} r={R} fill="none" stroke={GREEN} strokeWidth={74} strokeDasharray={`${C * fill} ${C}`} transform="rotate(-90 1360 470)" />
          <text x={1360} y={490} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={96}>{`~${Math.round(fill * 100)}%`}</text>
          <text x={1360} y={545} textAnchor="middle" fill={GREY} fontFamily={SMALL} fontWeight={800} fontSize={24}>OF AI CHIPS</text>
          <text x={1360} y={790} textAnchor="middle" fill={GREY} fontFamily={SMALL} fontWeight={700} fontSize={22} opacity={ease(t, p80 + 0.9, 0.4)}>ANALYSTS' ESTIMATES</text>
        </g>
      </svg>
    </Scene>
  );
}
// the share price, day by day (index 100 = before; -14% the day after he quit; +31% the day he came back)
const PRICE = (() => {
  const p = [];
  for (let d = 0; d <= 9; d++) p.push(100 + (rnd(d * 3.1) - 0.5) * 3);
  p.push(86);
  for (let d = 11; d <= 19; d++) p.push(85 + rnd(d * 5.7) * 3);
  p.push(112);
  return p;
})();
const PX = (d) => 720 + d * 52, PY = (v) => 820 - (v - 78) * 15.5;
export function Nv2({t, at, a, b, fps}) {   // So when its CEO quit in November, its stock fell 14% in a day and the whole AI world shook, until he came back eleven days later.
  const ceo = at(16, 'CEO'), quit = at(16, 'quit'), fell = at(16, 'fell'), shook = at(16, 'shook'), back = at(16, 'back');
  const day = t < quit ? lerp(0, 9, clamp01((t - a) / Math.max(0.5, quit - a)))
    : t < fell ? 9 : t < fell + 0.5 ? lerp(9, 10, (t - fell) / 0.5)
    : t < back - 0.1 ? lerp(10, 19, clamp01((t - fell - 0.5) / Math.max(0.5, back - 0.1 - fell - 0.5)))
    : lerp(19, 20, ease(t, back - 0.1, 0.5));
  const n = Math.floor(day), f = day - n;
  const pts = PRICE.slice(0, n + 1).map((v, d) => [PX(d), PY(v)]);
  if (n < 20) pts.push([lerp(PX(n), PX(n + 1), f), lerp(PY(PRICE[n]), PY(PRICE[n + 1]), f)]);
  const sk = t > shook && t < shook + 1.4 ? (1 - (t - shook) / 1.4) * 14 : 0;
  const shx = sk * Math.sin(t * 61), shy = sk * Math.cos(t * 47);
  const kh = ease(t, ceo - 0.2, 0.35) * (1 - ease(t, shook + 0.3, 0.3));
  const tail = pts[pts.length - 1];
  return (
    <Scene t={t} a={a} b={b}>
      <Grid t={t} o={0.3} tint={GREEN} />
      <AbsoluteFill style={{transform: `translate(${shx}px,${shy}px)`}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <text x={720} y={150} fill={GREEN} fontFamily={BIG} fontSize={44}>NVIDIA SHARES</text>
          <line x1={700} y1={830} x2={1790} y2={830} stroke="#2A3A50" strokeWidth={4} />
          <line x1={700} y1={PY(100)} x2={1790} y2={PY(100)} stroke="#2A3A50" strokeWidth={2} strokeDasharray="10 10" />
          <polyline points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke={day > 19.05 ? GREEN : day > 9.05 ? RED : WHITE} strokeWidth={7} strokeLinejoin="round" />
          <circle cx={tail[0]} cy={tail[1]} r={11} fill={WHITE} />
          {t > quit - 0.1 ? <g opacity={ease(t, quit - 0.1, 0.3)}>
            <line x1={PX(9)} y1={PY(100) - 26} x2={PX(9)} y2={240} stroke={AMBER} strokeWidth={3} />
            <text x={PX(9)} y={226} textAnchor="middle" fill={AMBER} fontFamily={BIG} fontSize={30}>NOV 12: CEO QUITS</text>
          </g> : null}
          {t > fell + 0.3 ? <g opacity={ease(t, fell + 0.3, 0.3)}>
            <rect x={PX(10) + 40} y={PY(86) - 52} width={360} height={76} rx={12} fill={BG} stroke={RED} strokeWidth={4} />
            <text x={PX(10) + 220} y={PY(86) + 2} textAnchor="middle" fill={RED} fontFamily={BIG} fontSize={38}>-14% IN A DAY</text>
          </g> : null}
          {t > back ? <g opacity={ease(t, back, 0.3)}>
            <line x1={PX(20)} y1={PY(112) - 24} x2={PX(20)} y2={196} stroke={GREEN} strokeWidth={3} />
            <text x={PX(20) - 10} y={182} textAnchor="end" fill={GREEN} fontFamily={BIG} fontSize={30}>NOV 23: HE'S BACK  +31%</text>
          </g> : null}
          {/* the AI world shakes */}
          {t > shook + 0.3 && t < back + 0.2 ? ['AI LABS', 'CLOUD GIANTS', 'DATA CENTERS'].map((w, i) => {
            const k = ease(t, shook + 0.3 + i * 0.15, 0.3) * (1 - ease(t, back - 0.2, 0.3));
            const jx = Math.sin(t * 40 + i * 2) * 6 * (t < shook + 1.4 ? 1 : 0.2);
            return <g key={w} opacity={k} transform={`translate(${130 + jx},${400 + i * 120})`}>
              <rect x={0} y={-44} width={460} height={78} rx={14} fill="rgba(6,11,20,0.85)" stroke={RED} strokeWidth={3} />
              <text x={230} y={10} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={38}>{w}</text></g>;
          }) : null}
        </svg>
        {/* the CEO himself, while he's named */}
        {kh > 0.01 ? <div style={{position: 'absolute', left: 60, top: 300, width: 560, height: 315, overflow: 'hidden', borderRadius: 14, border: `4px solid ${AMBER}`, opacity: kh}}>
          <div style={{position: 'absolute', left: -680, top: -382, width: W, height: H, transform: 'scale(0.42)', transformOrigin: '960px 540px'}}>
            <Film t={t} a={ceo - 0.2} src={FOOT.huang.src} from={FOOT.huang.from} credit={null} zoom={[1.25, 1.3]} />
          </div>
          <div style={{position: 'absolute', left: 12, bottom: 8, fontFamily: BIG, fontSize: 26, color: WHITE, textShadow: '0 2px 6px #000'}}>JENSEN HUANG, CEO</div>
        </div> : null}
        {kh > 0.01 ? <div style={{position: 'absolute', right: 22, top: 18, fontFamily: SMALL, fontSize: 19, color: '#ffffffc0', textShadow: '0 1px 4px #000', opacity: kh}}>{FOOT.huang.credit}</div> : null}
      </AbsoluteFill>
    </Scene>
  );
}

// ---------- Bassel 22:20-22:21: AI demand now, storage, the US-China race (chapter 2 lines 18-22) ----------
FOOT.era = V('supercomputer-racks-pan-1', 0);   // set by the footage pick (credits in content/project-6/long/footage/dcv/credits.json)
FOOT.lines = V('cables-close-2', 0);
function People({x, y, n, cols, k, c}) {   // a grid of little people filling in
  return <g>{Array.from({length: n}, (_, i) => { const q = clamp01(k * n - i); return q > 0 ? (
    <g key={i} transform={`translate(${x + (i % cols) * 38},${y + Math.floor(i / cols) * 52})`} opacity={q}>
      <circle cx={0} cy={0} r={9} fill={c} /><path d="M -14 34 Q -14 14 0 14 Q 14 14 14 34 Z" fill={c} /></g>) : null; })}</g>;
}
export function NvUsers({t, at, a, b, fps}) {   // demand keeps growing: ChatGPT 900 million weekly users (Feb 2026), every question runs on chips in buildings like these
  const n9 = at(18, '900') - 0.3, bl = at(18, 'buildings') - 0.2;
  const k = clamp01(Easing.out(Easing.cubic)(clamp01((t - a - 0.2) / Math.max(1, n9 + 0.4 - a - 0.2))));   // counts from the scene's start, lands on '900'
  const foot = 0;   // Bassel 12-14: stays on the animation
  return (
    <Scene t={t} a={a} b={b}>
      <Grid t={t} o={0.3} />
      {foot < 1 ? <svg width={W} height={H} style={{position: 'absolute'}}>
        <text x={960} y={190} textAnchor="middle" fill={GREY} fontFamily={SMALL} fontWeight={800} fontSize={28} letterSpacing={3} opacity={ease(t, a + 0.1, 0.4)}>CHATGPT · PEOPLE EVERY WEEK</text>
        <text x={960} y={330} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={130} opacity={ease(t, a + 0.2, 0.3)}>{`${Math.round(900 * k)} MILLION`}</text>
        <People x={960 - 19 * 38 / 2 + 19} y={430} n={19 * 7} cols={19} k={k} c={CYAN} />
        <text x={960} y={850} textAnchor="middle" fill={GREY} fontFamily={SMALL} fontWeight={700} fontSize={22} opacity={ease(t, n9 + 1.4, 0.4)}>FEBRUARY 2026 · OPENAI</text>
      </svg> : null}
      {foot > 0 ? <AbsoluteFill style={{opacity: foot}}><Film t={t} a={bl} src={FOOT.lines.src} from={FOOT.lines.from} credit={FOOT.lines.credit} zoom={[1.04, 1.12]} /></AbsoluteFill> : null}
    </Scene>
  );
}
export function NvData({t, at, a, b}) {   // the world's data: ~33 ZB in 2018 -> ~175 ZB by 2025 (IDC forecast) = 175 trillion gigabytes
  const z = at(19, 'zettabytes') - 0.6, tr = at(19, 'trillion') - 0.3;
  const g = ease(t, z, 1.3, Easing.out(Easing.cubic)), per = 520 / 175;
  const drives = Math.round(70 * g);
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <text x={960} y={150} textAnchor="middle" fill={GREY} fontFamily={SMALL} fontWeight={800} fontSize={26} letterSpacing={2}>ALL THE DATA IN THE WORLD · ZETTABYTES</text>
        <line x1={420} y1={800} x2={1100} y2={800} stroke="#2A3A50" strokeWidth={4} />
        <g opacity={ease(t, a + 0.2, 0.4)}>
          <rect x={500} y={800 - 33 * per} width={190} height={33 * per} fill={BLUE} />
          <text x={595} y={780 - 33 * per} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={44}>33</text>
          <text x={595} y={850} textAnchor="middle" fill={GREY} fontFamily={BIG} fontSize={32}>2018</text>
        </g>
        <rect x={830} y={800 - 175 * per * g} width={190} height={175 * per * g} fill={CYAN} />
        <text x={925} y={780 - 175 * per * g} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={52} opacity={g}>~175</text>
        <text x={925} y={850} textAnchor="middle" fill={GREY} fontFamily={BIG} fontSize={32} opacity={ease(t, z, 0.3)}>2025</text>
        {/* a wall of hard drives filling up */}
        {Array.from({length: drives}, (_, i) => <g key={i} transform={`translate(${1200 + (i % 7) * 82},${250 + Math.floor(i / 7) * 52})`}>
          <rect x={0} y={0} width={72} height={42} rx={5} fill="#1A2738" stroke="#3E5674" strokeWidth={2} />
          <circle cx={58} cy={21} r={4} fill={rnd(i * 7 + Math.floor(t * 6)) < 0.5 ? CYAN : '#24364A'} /></g>)}
        <g opacity={ease(t, tr, 0.35)} transform={`translate(0,${(1 - ease(t, tr, 0.35)) * 16})`}>
          <rect x={1150} y={790} width={680} height={84} rx={14} fill={BG} stroke={AMBER} strokeWidth={4} />
          <text x={1480} y={846} textAnchor="middle" fill={AMBER} fontFamily={BIG} fontSize={40}>= 175 TRILLION GIGABYTES</text>
        </g>
        <text x={760} y={900} textAnchor="middle" fill={GREY} fontFamily={SMALL} fontWeight={700} fontSize={20} opacity={ease(t, z + 1, 0.4)}>IDC FORECAST (DATA AGE 2025)</text>
      </svg>
    </Scene>
  );
}
function Flag({x, y, w, cc}) {   // simple flags: US / CN
  const h = w * 0.62;
  if (cc === 'CN') return <g transform={`translate(${x},${y})`}><rect width={w} height={h} fill="#DE2910" />
    <polygon points={star(w * 0.17, h * 0.27, w * 0.09)} fill="#FFDE00" />
    {[[0.33, 0.1], [0.4, 0.2], [0.4, 0.35], [0.33, 0.45]].map(([u, v], i) => <polygon key={i} points={star(w * u, h * v, w * 0.03)} fill="#FFDE00" />)}</g>;
  return <g transform={`translate(${x},${y})`}>{Array.from({length: 13}, (_, i) => <rect key={i} y={i * h / 13} width={w} height={h / 13 + 0.5} fill={i % 2 ? '#FFFFFF' : '#B22234'} />)}
    <rect width={w * 0.4} height={h * 7 / 13} fill="#3C3B6E" />
    {Array.from({length: 20}, (_, i) => <circle key={i} cx={w * 0.04 + (i % 5) * w * 0.08} cy={h * 0.05 + Math.floor(i / 5) * h * 0.11} r={w * 0.012} fill="#fff" />)}</g>;
}
function star(cx, cy, r) {
  return Array.from({length: 10}, (_, i) => { const rr = i % 2 ? r * 0.4 : r, an = -Math.PI / 2 + i * Math.PI / 5; return `${cx + rr * Math.cos(an)},${cy + rr * Math.sin(an)}`; }).join(' ');
}
export function NvRace({t, at, a, b}) {   // US ~45% of the world's data center electricity, China ~25% (IEA, 2024)
  const us = at(20, '45') - 0.4, cn = at(20, '25') - 0.4;
  const ku = ease(t, us, 1.0, Easing.out(Easing.cubic)), kc = ease(t, cn, 1.0, Easing.out(Easing.cubic)), kr = ease(t, cn + 1.0, 0.8);
  const X0 = 260, WID = 1400;
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <text x={960} y={170} textAnchor="middle" fill={GREY} fontFamily={SMALL} fontWeight={800} fontSize={26} letterSpacing={2}>WORLD DATA CENTER ELECTRICITY · 2024</text>
        <g opacity={ease(t, a + 0.1, 0.4)}>
          <Flag x={330} y={250} w={260} cc="US" /><text x={460} y={460} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={40}>UNITED STATES</text>
          <Flag x={1330} y={250} w={260} cc="CN" /><text x={1460} y={460} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={40}>CHINA</text>
          <text x={960} y={360} textAnchor="middle" fill={AMBER} fontFamily={BIG} fontSize={80}>VS</text>
        </g>
        <rect x={X0} y={560} width={WID} height={120} rx={10} fill="#1A2638" />
        <rect x={X0} y={560} width={WID * 0.45 * ku} height={120} fill="#3C6BD8" />
        <rect x={X0 + WID * 0.45} y={560} width={WID * 0.25 * kc} height={120} fill="#DE2910" />
        <text x={X0 + WID * 0.225} y={640} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={60} opacity={ku}>~45%</text>
        <text x={X0 + WID * 0.575} y={640} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={60} opacity={kc}>~25%</text>
        <text x={X0 + WID * 0.85} y={638} textAnchor="middle" fill={GREY} fontFamily={BIG} fontSize={28} opacity={kr}>REST OF THE WORLD</text>
        <text x={960} y={760} textAnchor="middle" fill={GREY} fontFamily={SMALL} fontWeight={700} fontSize={22} opacity={ease(t, cn + 0.8, 0.4)}>IEA · ENERGY AND AI</text>
      </svg>
    </Scene>
  );
}
export function NvBan({t, at, a, b, fps}) {   // since 2022 the US limits sales of its best AI chips to China; China makes its own, led by Huawei
  const lim = at(21, 'limited') - 0.2, own = at(21, 'own') - 0.3, hw = at(21, 'Huawei') - 0.3;
  const go = clamp01((t - a - 0.3) / Math.max(0.6, lim - a - 0.3));
  const cx = lerp(560, 900, Easing.inOut(Easing.cubic)(go));
  const hit = t > lim ? Math.max(0, 1 - (t - lim) / 0.4) : 0;
  const ks = pop(t, lim, fps), ko = pop(t, own, fps), kh = ease(t, hw, 0.35);
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Flag x={190} y={160} w={190} cc="US" /><Flag x={1540} y={160} w={190} cc="CN" />
        <text x={960} y={190} textAnchor="middle" fill={GREY} fontFamily={SMALL} fontWeight={800} fontSize={26} letterSpacing={2} opacity={ease(t, a + 0.3, 0.4)}>SINCE 2022</text>
        <g transform={`translate(${cx - hit * 30},0)`}><Chip x={0} y={560} s={0.62} /></g>
        <rect x={1010} y={300} width={26} height={540} rx={6} fill={RED} opacity={ease(t, lim - 0.3, 0.3)} />
        {ks > 0.01 ? <g transform={`translate(1023,560) rotate(-8) scale(${ks})`}>
          <rect x={-230} y={-50} width={460} height={100} rx={10} fill="rgba(6,11,20,0.85)" stroke={RED} strokeWidth={8} />
          <text x={0} y={22} textAnchor="middle" fill={RED} fontFamily={BIG} fontSize={64}>RESTRICTED</text></g> : null}
        {ko > 0.01 ? <g transform={`translate(1500,560) scale(${0.5 * ko})`}><Chip x={0} y={0} />
          <text x={0} y={-230} textAnchor="middle" fill={WHITE} fontFamily={BIG} fontSize={64} opacity={kh}>HUAWEI</text></g> : null}
        <text x={1500} y={760} textAnchor="middle" fill={AMBER} fontFamily={BIG} fontSize={36} opacity={ko}>MADE IN CHINA</text>
      </svg>
    </Scene>
  );
}
export function NvEra({t, at, a, b}) {   // whoever has the most computing power may lead the next era of AI
  return (
    <Scene t={t} a={a} b={b}>
      <Film t={t} a={a - 0.4} src={FOOT.era.src} from={FOOT.era.from} credit={FOOT.era.credit} zoom={[1.02, 1.12]} />
      <Tag t={t} a={at(22, 'computing') - 0.2} color={AMBER}>THE RACE FOR COMPUTING POWER</Tag>
    </Scene>
  );
}
export {FloorPlan};
