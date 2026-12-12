// DcHistory4.jsx: "The Hidden Factories Behind AI", Chapter 4: Do They Pollute? (Bassel 2026-12-10 19:24: "continue working on the data center video").
// Joins chapter 3 with no opening and no fade (one continuous film); the last chapter, so it ends on the title and a fade. Written by Ocean (Opus).
// Numbers: IEA Energy and AI (2025), Google 2024 Environmental Report, UN Global E-waste Monitor 2024, Uptime Institute 2024, BloombergNEF,
// Meta / Fjernvarme Fyn (Odense): see dc-ch4/script.json sources. Photos: footage/dc2, dc3, dc4 credits.json (public domain, CC0 or CC BY).
import React from 'react';
import {AbsoluteFill, Easing, useCurrentFrame, useVideoConfig} from 'remotion';
import {F10side, F13buyers, F16fork, F2mix, F3co2, F6water} from './DcFix';
import {Grid, Slides, Tag, Chip, Scene, makeAt, ease, clamp01, lerp, CC, W, H, BG, BLUE, CYAN, AMBER, WHITE, GREY, RED, BIG, SMALL, XF} from './DcHistory1';

const D2 = 'fs/dc2/', D3 = 'fs/dc3/', D4 = 'fs/dc4/', D1 = 'fs/dc/';
const PD = (who) => `Photo: ${who} / Wikimedia Commons, public domain`, Z0 = (who) => `Photo: ${who} / Wikimedia Commons, CC0`;
const GREEN = '#7BD86A', SMOKE = '#8A8F98';

function Plate({x, y, k, big, small, color = AMBER}) {   // a number on a dark plate (as in chapter 3)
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
function Building({x, y, s = 1, o = 1}) {   // the drawn data center from the end of chapter 3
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

function F0({t, at, a, b, fps}) {   // yes, but less than you think, and it depends where (continues chapter 3's last picture)
  return (
    <Scene t={t} a={a} b={b} fadeIn={false}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Building x={960} y={570} />
        <rect x={1120} y={300} width={60} height={120} fill="#2A3A50" />
        <Smoke x={1150} y={280} t={t} />
        <path d="M 560 700 q -30 -60 0 -110 q 30 50 0 110 Z" fill={BLUE} opacity={0.8} />
      </svg>
      <Chip t={t} a={at(0, 'yes') - 0.05} x={420} y={240} fps={fps} color={RED}>YES</Chip>
      <Chip t={t} a={at(0, 'less') - 0.05} x={960} y={160} fps={fps} color={AMBER}>LESS THAN YOU THINK</Chip>
      <Chip t={t} a={at(0, 'depends') - 0.05} x={1500} y={240} fps={fps} color={CYAN}>IT DEPENDS WHERE</Chip>
    </Scene>
  );
}
function F1({t, at, a, b}) {   // no chimneys: the smoke is at the power plant
  const kl = ease(t, at(1, 'power') - 0.3, 1.2, Easing.inOut(Easing.cubic));
  const ks = ease(t, at(1, 'power') + 0.4, 0.8);
  const no = ease(t, at(1, 'chimneys') - 0.2, 0.4);
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Building x={1380} y={580} s={0.75} />
        <g opacity={no}>
          <rect x={1380 - 30} y={330} width={60} height={90} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="12 8" />
          <line x1={1330} y1={310} x2={1430} y2={440} stroke={RED} strokeWidth={8} strokeLinecap="round" />
        </g>
        {/* the power plant on the left */}
        <g opacity={ease(t, at(1, 'pollution') - 0.3, 0.6)}>
          <rect x={260} y={520} width={320} height={190} rx={8} fill="#22303F" stroke={GREY} strokeWidth={4} />
          <rect x={300} y={340} width={60} height={190} fill="#2A3A50" stroke={GREY} strokeWidth={3} />
          <rect x={420} y={380} width={60} height={150} fill="#2A3A50" stroke={GREY} strokeWidth={3} />
          <Smoke x={330} y={330} t={t} o={ks} />
          <Smoke x={450} y={370} t={t + 1.3} s={0.8} o={ks} />
          <text x={420} y={780} textAnchor="middle" fill={GREY} fontFamily={BIG} fontSize={36}>POWER PLANT</text>
        </g>
        <path d="M 590 600 L 1090 600" stroke={AMBER} strokeWidth={10} strokeDasharray={`${500 * kl} 600`} strokeLinecap="round" />
        <text x={1380} y={780} textAnchor="middle" fill={CYAN} fontFamily={BIG} fontSize={36}>DATA CENTER</text>
      </svg>
    </Scene>
  );
}
function F2({t, at, a, b, fps}) {   // coal or gas: a little smoke behind every search, video, answer
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={b} each={2.4} pics={[{src: D3 + 'coal-yallourn.jpg', credit: CC('Joel200716', 'CC BY 4.0')}, {src: D4 + 'smoke-epa-1970.jpg', credit: PD('US EPA, DOCUMERICA'), pos: '50% 30%'}]} />
      <Chip t={t} a={at(2, 'search') - 0.05} x={1540} y={420} fps={fps} color={CYAN}>SEARCH</Chip>
      <Chip t={t} a={at(2, 'video') - 0.05} x={1540} y={530} fps={fps} color={AMBER}>VIDEO</Chip>
      <Chip t={t} a={at(2, 'answer') - 0.05} x={1540} y={640} fps={fps} color={GREEN}>AI ANSWER</Chip>
    </Scene>
  );
}
function F3({t, at, a, b}) {   // 180 million tonnes of CO2 a year
  const n = Math.round(180 * Easing.out(Easing.cubic)(clamp01((t - at(3, '180') + 0.2) / 1.4)));
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={b} each={2.6} pics={[{src: D4 + 'smoke-epa-1970.jpg', credit: PD('US EPA, DOCUMERICA'), zoom: [1.5, 1.35], origin: '50% 25%'}, {src: D3 + 'coal-yallourn.jpg', credit: CC('Joel200716', 'CC BY 4.0'), zoom: [1.6, 1.4], origin: '60% 35%'}]} />
      <Plate x={60} y={600} k={ease(t, at(3, '180') - 0.3, 0.4)} big={`${n} MILLION TONNES`} small="CO₂ A YEAR · DATA CENTERS · IEA" />
    </Scene>
  );
}
function F4({t, at, a, b}) {   // half of one percent of fuel emissions, but growing fast
  const kd = ease(t, a + 0.2, 1.2);
  const hi = ease(t, at(4, 'half') - 0.2, 0.5);
  const gr = ease(t, at(4, 'growing') - 0.2, 1.0, Easing.out(Easing.cubic));
  const N = 200, cols = 20, sz = 30, gap = 8, x0 = 960 - (cols * (sz + gap)) / 2, y0 = 210;
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {Array.from({length: N}, (_, i) => {
          const show = clamp01(kd * N / 10 - i / 10);
          const me = i === N - 1;
          return show > 0 ? <rect key={i} x={x0 + (i % cols) * (sz + gap)} y={y0 + Math.floor(i / cols) * (sz + gap)} width={sz} height={sz} rx={5}
            fill={me ? lerp(0, 1, hi) > 0.5 ? RED : '#2A3A50' : '#2A3A50'} opacity={show} stroke={me && hi > 0.5 ? WHITE : 'none'} strokeWidth={3} /> : null;
        })}
        <text x={960} y={170} textAnchor="middle" fill={GREY} fontFamily={SMALL} fontWeight={800} fontSize={26} letterSpacing={2}>THE WORLD'S CO₂ FROM BURNING FUEL</text>
        <g opacity={hi}>
          <circle cx={x0 + (cols - 1) * (sz + gap) + sz / 2} cy={y0 + 9 * (sz + gap) + sz / 2} r={34 + 6 * Math.sin(t * 5)} fill="none" stroke={RED} strokeWidth={5} />
          <text x={960} y={y0 + 10 * (sz + gap) + 70} textAnchor="middle" fill={RED} fontFamily={BIG} fontSize={52}>DATA CENTERS · 0.5% · ONE SQUARE IN 200</text>
        </g>
        <g opacity={gr} transform={`translate(1500, ${470 - 80 * gr})`}>
          <path d="M 0 60 L 0 -60 M -34 -26 L 0 -62 L 34 -26" fill="none" stroke={AMBER} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
      <Plate x={1370} y={560} k={gr} big="GROWING FAST" small="ALMOST +80% BY 2030 · IEA" color={AMBER} />
    </Scene>
  );
}
function F5({t, at, a, b}) {   // water: cooling by evaporation, like sweat
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={b} each={2.3} pics={[{src: D2 + 'cooling-tower.jpg', credit: Z0('Rsparks3')}, {src: D2 + 'air-handler-1.jpg', credit: Z0('Alf van Beem')}, {src: D2 + 'dc-roof.jpg', credit: Z0('Rsparks3')}]} />
      <Tag t={t} a={at(5, 'evaporating') - 0.2}>COOLED BY EVAPORATING WATER</Tag>
    </Scene>
  );
}
function F6({t, at, a, b, fps}) {   // 24 billion litres = nearly 10,000 Olympic pools
  const n = Math.round(24 * Easing.out(Easing.cubic)(clamp01((t - at(6, '24') + 0.2) / 1.2)));
  const kp = ease(t, at(6, 'nearly') - 0.2, 0.4);
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={b} each={2.6} pics={[{src: D4 + 'pool-dassel.jpg', credit: Z0('Mark Rosenberg')}, {src: D4 + 'pool-dalby.jpg', credit: CC('Queensland Heritage branch staff', 'CC BY 3.0')}]} />
      <Tag t={t} a={at(6, 'Google') - 0.2}>GOOGLE · 2023</Tag>
      <Plate x={60} y={560} k={ease(t, at(6, '24') - 0.3, 0.4) * (1 - kp)} big={`${n} BILLION LITRES`} small="OF WATER IN ONE YEAR" color={BLUE} />
      <Plate x={60} y={560} k={kp} big="≈ 10,000" small="OLYMPIC SWIMMING POOLS" color={BLUE} />
    </Scene>
  );
}
function F7({t, at, a, b}) {   // in dry places, farms and towns need it too
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={b} each={2.2} pics={[{src: D4 + 'drought-soil.jpg', credit: CC('CSIRO', 'CC BY 3.0')}, {src: D4 + 'drought-ca.jpg', credit: PD('NOAA')}]} />
      <Tag t={t} a={at(7, 'farms') - 0.2}>FARMS AND TOWNS NEED IT TOO</Tag>
    </Scene>
  );
}
function F8({t, at, a, b, fps}) {   // servers replaced every few years
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={b} each={2.2} pics={[{src: D2 + 'compaq-rack.jpg', credit: CC('Jemimus')}, {src: D1 + 'datacenter-racks.jpg', credit: CC('Carl Lender')}]} />
      <Chip t={t} a={at(8, 'replaced') - 0.05} x={1500} y={700} fps={fps} color={AMBER}>REPLACED EVERY FEW YEARS</Chip>
    </Scene>
  );
}
function F9({t, at, a, b}) {   // 62 million tonnes of e-waste; under a quarter recycled
  const n = Math.round(62 * Easing.out(Easing.cubic)(clamp01((t - at(9, '62') + 0.2) / 1.2)));
  const q = at(9, 'quarter') - 0.4;
  if (t >= q) {
    const k = ease(t, q, 1.0, Easing.out(Easing.cubic)), R = 220, C = 2 * Math.PI * R;
    return (
      <Scene t={t} a={a} b={b}>
        <Slides t={t} a={a} b={b} each={2.4} pics={[{src: D4 + 'ewaste-keyboards.jpg', credit: Z0('Reconrabbit')}, {src: D4 + 'ewaste-pile.jpg', credit: PD('AvWijk')}]} />
        <AbsoluteFill style={{background: 'rgba(6,11,20,0.6)'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <g transform="translate(700,470) rotate(-90)">
            <circle r={R} fill="none" stroke="#3A4656" strokeWidth={80} />
            <circle r={R} fill="none" stroke={GREEN} strokeWidth={80} strokeDasharray={`${C * 0.223 * k} ${C}`} />
          </g>
          <text x={1020} y={430} fill={GREEN} fontFamily={BIG} fontSize={96} opacity={k}>22%</text>
          <text x={1020} y={490} fill={WHITE} fontFamily={BIG} fontSize={40} opacity={k}>PROPERLY RECYCLED</text>
          <text x={1020} y={560} fill={GREY} fontFamily={SMALL} fontWeight={700} fontSize={24} letterSpacing={2} opacity={k}>UN GLOBAL E-WASTE MONITOR 2024</text>
        </svg>
      </Scene>
    );
  }
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={b} each={2.4} pics={[{src: D4 + 'ewaste-keyboards.jpg', credit: Z0('Reconrabbit')}, {src: D4 + 'ewaste-pile.jpg', credit: PD('AvWijk')}]} />
      <Plate x={60} y={600} k={ease(t, at(9, '62') - 0.3, 0.4)} big={`${n} MILLION TONNES`} small="ELECTRONICS THROWN AWAY EVERY YEAR · WORLD" />
    </Scene>
  );
}
function F10({t, a, b}) {   // but there is another side
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={b} each={1.4} pics={[{src: D3 + 'wind-vierwies.jpg', credit: Z0('DimiTalen')}, {src: D3 + 'solar-mead.jpg', credit: Z0('AllTheUsernamesAreInUse')}]} />
    </Scene>
  );
}
function Bar({y, k, extra, label, col, t}) {   // 1 unit for the computers + the extra for cooling and losses
  const U = 760;
  return (
    <g transform={`translate(360, ${y})`}>
      <text x={0} y={-22} fill={WHITE} fontFamily={BIG} fontSize={42}>{label}</text>
      <rect x={0} y={0} width={U * k} height={100} fill={CYAN} />
      {k > 0.5 ? <text x={20} y={66} fill={BG} fontFamily={BIG} fontSize={34}>COMPUTERS · 1</text> : null}
      <rect x={U * k + 4} y={0} width={Math.max(0, U * extra * t - 4)} height={100} fill={col} />
      {t > 0.6 ? <text x={U * k + U * extra * t + 18} y={66} fill={col} fontFamily={BIG} fontSize={40}>+ {extra.toFixed(2)}</text> : null}
    </g>
  );
}
function F11({t, at, a, b}) {   // average: about half a unit more
  const k = ease(t, at(11, 'every') - 0.3, 0.8), e = ease(t, at(11, 'half') - 0.3, 1.0, Easing.out(Easing.cubic));
  return (
    <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <text x={360} y={170} fill={GREY} fontFamily={SMALL} fontWeight={800} fontSize={26} letterSpacing={2}>POWER FOR THE COMPUTERS + COOLING AND LOSSES</text>
        <Bar y={320} k={k} extra={0.56} label="AVERAGE DATA CENTER (UPTIME INSTITUTE, 2024)" col={AMBER} t={e} />
      </svg>
    </Scene>
  );
}
function F12({t, at, a, b}) {   // Google: less than a tenth
  const e = ease(t, at(12, 'tenth') - 0.4, 0.8, Easing.out(Easing.cubic));
  return (
    <Scene t={t} a={a} b={b} fadeIn={false}><Grid t={t} o={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <text x={360} y={170} fill={GREY} fontFamily={SMALL} fontWeight={800} fontSize={26} letterSpacing={2}>POWER FOR THE COMPUTERS + COOLING AND LOSSES</text>
        <Bar y={320} k={1} extra={0.56} label="AVERAGE DATA CENTER (UPTIME INSTITUTE, 2024)" col={AMBER} t={1} />
        <g opacity={ease(t, a, 0.4)}><Bar y={620} k={1} extra={0.09} label="GOOGLE'S DATA CENTERS (2024)" col={GREEN} t={e} /></g>
      </svg>
    </Scene>
  );
}
function F13({t, at, a, b, fps}) {   // biggest buyers of clean energy; Amazon since 2020
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={b} each={2.3} pics={[{src: D3 + 'wind-power-county.jpg', credit: PD('US Department of Energy')}, {src: D3 + 'solar-mead.jpg', credit: Z0('AllTheUsernamesAreInUse'), zoom: [1.5, 1.3], origin: '40% 60%'}, {src: D3 + 'wind-kanyakumari.jpg', credit: CC('Roshan Gracious', 'CC BY 4.0')}]} />
      <Tag t={t} a={at(13, 'biggest') - 0.2}>THE BIGGEST BUYERS OF CLEAN ENERGY</Tag>
      <Chip t={t} a={at(13, 'Amazon') - 0.05} x={1480} y={640} fps={fps} color={AMBER}>AMAZON</Chip>
      <Chip t={t} a={at(13, 'since') - 0.05} x={1480} y={750} fps={fps} color={WHITE} size={36}>No. 1 COMPANY BUYER SINCE 2020</Chip>
    </Scene>
  );
}
function F14({t, at, a, b}) {   // Odense: the data center's heat warms about 11,000 homes
  const hs = at(14, 'warms') - 0.3;
  if (t >= hs) {
    const k = ease(t, hs, Math.max(1.2, b - hs - 0.6), Easing.inOut(Easing.cubic));
    return (
      <Scene t={t} a={a} b={b}><Grid t={t} o={0.3} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <Building x={330} y={500} s={0.45} />
          <path d="M 470 500 L 640 500" stroke={RED} strokeWidth={14} strokeLinecap="round" />
          <path d="M 470 530 L 640 530" stroke={BLUE} strokeWidth={14} strokeLinecap="round" />
          {Array.from({length: 66}, (_, i) => {
            const on = clamp01(k * 66 - i);
            return <House key={i} x={720 + (i % 11) * 100} y={230 + Math.floor(i / 11) * 105} s={0.8} on={on} />;
          })}
          <text x={330} y={640} textAnchor="middle" fill={CYAN} fontFamily={BIG} fontSize={30}>META · ODENSE</text>
        </svg>
        <Plate x={60} y={700} k={ease(t, hs + 0.3, 0.4)} big="≈ 11,000 HOMES" small="WARMED BY ITS HEAT" color={AMBER} />
      </Scene>
    );
  }
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={hs} each={2.0} pics={[{src: D4 + 'heat-pipes-2.jpg', credit: PD('Dmitry G')}, {src: D4 + 'odense-cathedral.jpg', credit: Z0('Jebulon')}, {src: D4 + 'odense-townhall.jpg', credit: 'Photo: Wikimedia Commons, public domain'}]} />
      <Tag t={t} a={at(14, 'Odense') - 0.2}>ODENSE · DENMARK</Tag>
    </Scene>
  );
}
function F15({t, at, a, b}) {   // by 2030: twice as much electricity (the IEA forecast from chapter 3)
  const g = ease(t, at(15, 'twice') - 0.3, 1.4, Easing.out(Easing.cubic));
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
        <text x={960} y={160} textAnchor="middle" fill={GREY} fontFamily={SMALL} fontWeight={800} fontSize={26} letterSpacing={2}>TERAWATT HOURS A YEAR · IEA FORECAST</text>
      </svg>
    </Scene>
  );
}
function F16({t, at, a, b}) {   // more smoke, or more wind, sun and nuclear: the choices made now
  const w = at(16, 'wind') - 0.25;
  if (t < w) return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={a} b={w} each={4} pics={[{src: D3 + 'coal-yallourn.jpg', credit: CC('Joel200716', 'CC BY 4.0'), zoom: [1.02, 1.12]}]} />
      <Tag t={t} a={a + 0.1} color={SMOKE}>MORE SMOKE?</Tag>
    </Scene>
  );
  return (
    <Scene t={t} a={a} b={b}>
      <Slides t={t} a={w} b={b} each={2.0} pics={[{src: D3 + 'wind-vierwies.jpg', credit: Z0('DimiTalen')}, {src: D3 + 'solar-mead.jpg', credit: Z0('AllTheUsernamesAreInUse')}, {src: D3 + 'nuclear-doel.jpg', credit: CC('Trougnouf', 'CC BY 4.0')}]} />
      <Tag t={t} a={w + 0.1} color={GREEN}>OR WIND · SUN · NUCLEAR?</Tag>
    </Scene>
  );
}
function F17({t, at, a, b, seconds}) {   // the end: the title, then a fade
  const kt = ease(t, at(17, 'hidden') - 0.2, 0.8);
  const out = ease(t, seconds - 1.6, 1.5, Easing.linear);
  return (
    <Scene t={t} a={a} b={b + 5}>
      <Slides t={t} a={a} b={b + 5} each={30} pics={[{src: D3 + 'earth-lights.jpg', credit: 'Photo: NASA / NOAA / Wikimedia Commons, public domain', zoom: [1.35, 1.0]}]} />
      <AbsoluteFill style={{background: 'rgba(6,11,20,0.45)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', opacity: kt, transform: `translateY(${(1 - kt) * 24}px)`}}>
        <div style={{fontFamily: BIG, fontSize: 96, color: WHITE, letterSpacing: 3, textShadow: '0 4px 24px #000'}}>THE HIDDEN FACTORIES</div>
        <div style={{fontFamily: BIG, fontSize: 64, color: AMBER, letterSpacing: 6, textShadow: '0 4px 24px #000'}}>BEHIND AI</div>
      </div>
      <AbsoluteFill style={{background: '#000', opacity: out}} />
    </Scene>
  );
}

const SCENES = [F0, F1, F2mix, F3co2, F4, F5, F6water, F7, F8, F9, F10side, F11, F12, F13buyers, F14, F15, F16fork, F17];   // Bassel's notes 12-11: drawn scenes from DcFix.jsx
export const DcHistory4 = ({lines = [], words = [], seconds = 110}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const at = makeAt(lines);
  const T = (i) => (lines[i] ? lines[i].t0 - 0.25 : seconds);
  return (
    <AbsoluteFill style={{background: BG}}>
      {SCENES.map((C, i) => {
        const a = i ? T(i) : 0, b = i < SCENES.length - 1 ? T(i + 1) : seconds + 1;
        return t >= a - XF && t < b + XF ? <C key={i} t={t} at={at} fps={fps} a={a} b={b} seconds={seconds} /> : null;
      })}
    </AbsoluteFill>
  );
};
