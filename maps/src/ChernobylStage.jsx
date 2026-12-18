// Bassel 12-18: the Elephant's Foot Short ("real pictures, and for explanations nice graphics"; look and pacing after GeoGlobeTales:
// clean flat graphics that move on the narrator's words, small labels). Every frame is a pure function of the frame number.
// Shots (anim): ch_photo (a real photo with a slow push + tags / a countdown ring), ch_reactor (cross-section: explosion, meltdown,
// sand from helicopters, the lava flowing into the basement and freezing into the Foot), ch_geiger (dosimeter to 10,000 R/h),
// ch_rifle (the drill fails, a marksman shoots a sample off), ch_decay (dose falling 1986-2000, the mass cracking into dust),
// ch_shelter (the 1986 sarcophagus, then the 2016 arch sliding over it). Timings come from s.cues (seconds inside the shot).
import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, Easing, random} from 'remotion';

const W = 1080, H = 1920;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
const FONT = 'Montserrat';
const YEL = '#FFD23F', LAVA = '#FF7A1A', HOT = '#FFE08A', BG = '#0C1626', INK = '#0A0F18';
const ring = (w, c = '#111') => Array.from({length: 24}, (_, i) => { const a = i * Math.PI / 12; return `${(w * Math.cos(a)).toFixed(1)}px ${(w * Math.sin(a)).toFixed(1)}px 0 ${c}`; }).join(', ');
const pop = (f, fps, on) => on == null ? 0 : spring({frame: f - Math.round(on * fps), fps, config: {damping: 12, stiffness: 180, mass: 0.6}});
const ramp = (t, a, d) => a == null ? 0 : Math.max(0, Math.min(1, (t - a) / d));
const ease = (u) => Easing.inOut(Easing.cubic)(Math.max(0, Math.min(1, u)));
const cueOf = (s, k) => (s.cues && s.cues[k] != null ? s.cues[k] : null);

function Tag({text, sub, x, y, k, size = 50, color = '#fff', align = 'center', plate = true}) {
  if (!text || k <= 0.01) return null;
  return (
    <div style={{position: 'absolute', left: align === 'center' ? x - 460 : x, width: 920, top: y, textAlign: align, transform: `translateY(${(1 - Math.min(1, k)) * 34}px) scale(${0.86 + 0.14 * k})`,
                 transformOrigin: align === 'center' ? '50% 0' : '0 0', opacity: Math.min(1, k * 1.4)}}>
      <span style={{fontFamily: FONT, fontWeight: 900, fontSize: size, color, lineHeight: 1.1, letterSpacing: 0.5, textShadow: `${ring(4)}, 0 6px 18px rgba(0,0,0,0.7)`,
                    padding: plate ? '6px 18px' : 0, background: plate ? 'linear-gradient(180deg, rgba(14,22,36,0.72), rgba(6,10,18,0.72))' : 'none', borderRadius: 14,
                    boxShadow: plate ? '0 8px 24px rgba(0,0,0,0.35)' : 'none'}}>{text}</span>
      {sub ? <div style={{fontFamily: FONT, fontWeight: 800, fontSize: Math.round(size * 0.62), color: YEL, marginTop: 8, textShadow: `${ring(3)}, 0 4px 12px rgba(0,0,0,0.7)`}}>{sub}</div> : null}
    </div>
  );
}

function Motes({f, n = 46, color = '#BFD6F5', op = 0.35}) {
  return <svg width={W} height={H} style={{position: 'absolute'}}>
    {Array.from({length: n}, (_, i) => { const sp = 0.25 + random(i + 1) * 0.6, x = (random(i + 2) * W + Math.sin(f / 70 + i) * 30) % W, y = ((random(i + 3) * H - f * sp) % H + H) % H;
      return <circle key={i} cx={x} cy={y} r={1.5 + random(i + 4) * 3.5} fill={color} opacity={op * (0.4 + 0.6 * random(i + 5))} />; })}
  </svg>;
}
function Backdrop({glow = 0}) {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 42%, #1B2C46 0%, ${BG} 62%, #060B14 100%)`}}>
      <Motes f={f} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.55) 100%)'}} />
      <svg width={W} height={H} style={{position: 'absolute', opacity: 0.12}}>
        {Array.from({length: 23}, (_, i) => <line key={'v' + i} x1={i * 50} y1={0} x2={i * 50} y2={H} stroke="#7FA6D8" strokeWidth={1} />)}
        {Array.from({length: 39}, (_, i) => <line key={'h' + i} x1={0} y1={i * 50} x2={W} y2={i * 50} stroke="#7FA6D8" strokeWidth={1} />)}
      </svg>
      {glow > 0 ? <AbsoluteFill style={{background: `radial-gradient(circle at 50% 55%, rgba(255,140,40,${0.35 * glow}) 0%, transparent 55%)`}} /> : null}
    </AbsoluteFill>
  );
}

// ---------- a real photo with a slow push, tags on words, an optional countdown ring ----------
export function ChPhoto({s, fps}) {
  const f = useCurrentFrame(), t = f / fps, dur = (s.b - s.a) || 3;
  let z = interpolate(t, [0, dur], s.zoom || [1.0, 1.12], clamp);
  let [fx, fy] = s.focus || [50, 50];
  if (s.keys && s.keys.length) {   // [[t | cue name, fx, fy, z], ...] eased between keys
    const K = s.keys.map((k) => [typeof k[0] === 'string' ? (cueOf(s, k[0]) ?? 0) : k[0], k[1], k[2], k[3]]);
    let p = K[0].slice(1);
    for (let i = 0; i < K.length; i++) {
      if (t >= K[i][0]) p = K[i].slice(1);
      if (i + 1 < K.length && t >= K[i][0] && t < K[i + 1][0]) { const u = ease((t - K[i][0]) / Math.max(0.3, Math.min(1.6, K[i + 1][0] - K[i][0]))); p = K[i].slice(1).map((v, j) => v + (K[i + 1][j + 1] - v) * u); }
    }
    [fx, fy, z] = p; z *= 1 + 0.03 * (t / dur);
  }
  const fl = s.flash != null ? cueOf(s, s.flash) : null, ft = fl != null ? t - fl : -1;
  if (ft >= 0) z *= 1 + 0.07 * spring({frame: Math.round(ft * fps), fps, config: {damping: 14, stiffness: 200}});
  const sh = ft >= 0 && ft < 0.32 ? (1 - ft / 0.32) * 7 : 0;   // micro-shake on the impact only (Bassel's brief)
  const sx = sh * Math.sin(f * 2.7), sy = sh * Math.cos(f * 3.1);
  const flick = s.flicker ? 1 + 0.06 * Math.sin(f / 3.1) * Math.sin(f / 7.3) : 1;
  const wp = s.wipe ? ease(ramp(t, cueOf(s, s.wipe.on) ?? 0, s.wipe.dur || 1.2)) : 1;
  const clip = s.wipe ? (s.wipe.dir === 'right' ? `inset(0 ${(1 - wp) * 100}% 0 0)` : `inset(0 0 ${(1 - wp) * 100}% 0)`) : 'none';
  const dim = s.dim != null ? s.dim : (s.tags || s.timer ? 0.25 : 0);
  const tm = s.timer;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      {s.wipe ? <Img src={staticFile(s.wipe.under || s.src)} style={{position: 'absolute', width: W, height: H, objectFit: 'cover', objectPosition: `${fx}% ${fy}%`,
                                                         transform: `scale(${z})`, transformOrigin: `${fx}% ${fy}%`, filter: 'brightness(0.35) blur(2px)'}} /> : null}
      <Img src={staticFile(s.src)} style={{position: 'absolute', width: W, height: H, objectFit: 'cover', objectPosition: `${fx}% ${fy}%`, clipPath: clip,
                                           transform: `translate(${sx}px, ${sy}px) scale(${z})`, transformOrigin: `${fx}% ${fy}%`, filter: `${s.grade || ''} brightness(${flick})`}} />
      {ft >= 0 && ft < 0.25 ? <AbsoluteFill style={{background: '#FFF3D6', opacity: 0.75 * (1 - ft / 0.25)}} /> : null}
      {dim ? <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(0,0,0,${dim}) 0%, rgba(0,0,0,${dim * 0.4}) 45%, rgba(0,0,0,${dim * 1.6}) 100%)`}} /> : null}
      {(s.tags || []).map((g, i) => <Tag key={i} text={g.text} sub={g.sub} x={g.x || 540} y={g.y} size={g.size || 50} color={g.color || '#fff'}
                                          k={pop(f, fps, cueOf(s, g.cue) ?? g.at) * (g.off != null && t > (cueOf(s, g.off) ?? g.off) ? Math.max(0, 1 - (t - (cueOf(s, g.off) ?? g.off)) * 4) : 1)} />)}
      {tm ? (() => {
        const on = cueOf(s, tm.cue) ?? 0, k = pop(f, fps, on), u = ease(ramp(t, on + 0.15, tm.run || 1.6));
        const left = Math.round((tm.secs || 180) * (1 - u)), mm = Math.floor(left / 60), ss = String(left % 60).padStart(2, '0');
        const R = 150, C = 2 * Math.PI * R, cx = 540, cy = tm.y || 470;
        if (k <= 0.01) return null;
        return <div style={{position: 'absolute', left: cx - 200, top: cy - 200, width: 400, height: 400, transform: `scale(${k})`}}>
          <svg width={400} height={400}>
            <circle cx={200} cy={200} r={R + 26} fill="rgba(8,12,20,0.72)" />
            <circle cx={200} cy={200} r={R} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={22} />
            <circle cx={200} cy={200} r={R} fill="none" stroke={u > 0.85 ? '#FF3B30' : YEL} strokeWidth={22} strokeLinecap="round"
                    strokeDasharray={`${C * (1 - u)} ${C}`} transform="rotate(-90 200 200)" />
          </svg>
          <div style={{position: 'absolute', left: 0, top: 128, width: 400, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 104, color: '#fff'}}>{mm}:{ss}</div>
          <div style={{position: 'absolute', left: -60, top: 420, width: 520, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 46, color: YEL,
                       textShadow: ring(4), opacity: ramp(t, (cueOf(s, tm.label_cue) ?? on + 0.6), 0.25)}}>{tm.label}</div>
        </div>;
      })() : null}
    </AbsoluteFill>
  );
}

// ---------- reactor cross-section ----------
// building x 150..930; reactor hall y 330..520 (roof at 330), core 520..720, floor slab 720..770, room 305/2 770..900,
// slab 900..950, corridor 217/2 950..1100, ground 1100.
function lumps(cx, cy, rx, ry, seed, n = 18) {
  const pts = Array.from({length: n}, (_, i) => { const a = i / n * Math.PI * 2, r = 1 + (random(seed + i) - 0.5) * 0.28; return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
  return 'M' + pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' L') + ' Z';
}
export function ChReactor({s, fps}) {
  const f = useCurrentFrame(), t = f / fps;
  const c = (k) => cueOf(s, k);
  const boom = ramp(t, c('boom'), 0.9), melt = ease(ramp(t, c('melt'), 1.6)), burn = ease(ramp(t, c('burn'), 1.8)), sand = ramp(t, c('sand'), 2.4),
        flow = ease(ramp(t, c('flow'), 2.4)), cool = ease(ramp(t, c('cool'), 1.8));
  const roofGone = c('boom') != null && t >= c('boom');
  // camera: whole building, then down to the basement as the lava reaches it
  const zin = ease(ramp(t, c('zoom'), 1.4)), z = 1 + 0.55 * zin, cy = 740 + 300 * zin;
  const lavaCol = (u) => { const a = [255, 122, 26], b = [38, 34, 34]; return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * u)).join(',')})`; };
  const hot = lavaCol(cool);
  const shake = boom > 0 && boom < 1 ? 0 : 0;   // Bassel: no screen shake
  const flash = c('boom') != null ? Math.max(0, 1 - Math.abs(t - c('boom') - 0.05) * 5) : 0;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Backdrop glow={melt * (1 - cool)} />
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `translate(0px, ${shake}px) scale(${z})`, transformOrigin: `540px ${cy}px`}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <linearGradient id="chConc" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#8D96A3" /><stop offset="1" stopColor="#6C7480" /></linearGradient>
            <radialGradient id="chCore"><stop offset="0" stopColor={HOT} /><stop offset="0.55" stopColor={LAVA} /><stop offset="1" stopColor="#B0300B" /></radialGradient>
            <filter id="chGlow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            <filter id="chSoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" /></filter>
            <linearGradient id="chWall" x1="0" x2="1"><stop offset="0" stopColor="#6C7480" /><stop offset="0.5" stopColor="#9AA3AF" /><stop offset="1" stopColor="#6C7480" /></linearGradient>
          </defs>
          {/* ground */}
          <rect x={0} y={1100} width={W} height={H - 1100} fill="#2A2420" />
          <rect x={0} y={1100} width={W} height={8} fill="#4A3F36" />
          {/* outer walls */}
          <rect x={150} y={330} width={40} height={770} fill="url(#chWall)" stroke={INK} strokeWidth={3} />
          <rect x={890} y={330} width={40} height={770} fill="url(#chWall)" stroke={INK} strokeWidth={3} />
          <rect x={190} y={340} width={700} height={760} fill="rgba(20,28,40,0.55)" />
          {/* roof: blown off on boom */}
          {!roofGone ? <rect x={150} y={310} width={780} height={30} fill="url(#chConc)" stroke={INK} strokeWidth={3} /> :
            Array.from({length: 9}, (_, i) => {
              const u = ramp(t, c('boom'), 1.6), dx = (i - 4) * 90 * u * 2.2, dy = -700 * u + 1500 * u * u, r = (i - 4) * 60 * u;
              return <rect key={i} x={150 + i * 87 + dx} y={310 + dy} width={80} height={26} fill="#8D96A3" stroke={INK} strokeWidth={3}
                           transform={`rotate(${r} ${190 + i * 87 + dx} ${323 + dy})`} opacity={Math.max(0, 1 - u * 1.2)} />;
            })}
          {/* reactor shield + core */}
          <rect x={330} y={500} width={420} height={240} fill="#3B414B" stroke={INK} strokeWidth={4} />
          <rect x={360} y={525} width={360} height={190} fill="#4E5866" />
          {melt > 0 ? <rect x={360} y={525} width={360} height={190} fill="url(#chCore)" filter="url(#chGlow)" opacity={(0.25 + 0.75 * melt) * (1 - cool * 0.8) * (0.92 + 0.08 * Math.sin(f / 4))} /> : null}
          {Array.from({length: 11}, (_, i) => <rect key={i} x={378 + i * 32} y={535} width={10} height={170} rx={4}
                                                     fill={melt > 0 ? HOT : '#9AA4B2'} opacity={1 - melt * 0.9} />)}
          {/* floor slabs */}
          <rect x={190} y={740} width={700} height={36} fill="url(#chConc)" stroke={INK} strokeWidth={3} />
          <rect x={190} y={900} width={700} height={50} fill="url(#chConc)" stroke={INK} strokeWidth={3} />
          {/* lava burning through the slab under the core */}
          {burn > 0 ? <path filter="url(#chGlow)" d={`M ${510} 715 Q 540 ${715 + 70 * burn} 520 ${715 + 120 * burn} L 560 ${715 + 120 * burn} Q 545 ${715 + 70 * burn} 570 715 Z`} fill={hot} /> : null}
          {/* pool in room 305/2 */}
          {burn > 0.6 ? <path filter="url(#chGlow)" d={`M ${540 - 220 * Math.min(1, (burn - 0.6) / 0.4 + flow * 0.2)} 900 Q 540 ${900 - 40 * Math.min(1, burn)} ${540 + 220 * Math.min(1, (burn - 0.6) / 0.4 + flow * 0.2)} 900 Z`} fill={hot} /> : null}
          {/* flowing down the corner into corridor 217/2 and freezing into the Foot */}
          {flow > 0 ? <>
            <path filter={cool < 0.6 ? 'url(#chGlow)' : undefined} d={`M 740 900 Q 760 ${900 + 40 * flow} 750 ${900 + 90 * Math.min(1, flow * 1.4)} L 776 ${900 + 90 * Math.min(1, flow * 1.4)} Q 784 ${900 + 40 * flow} 790 900 Z`} fill={hot} />
            <path d={lumps(760, 1070, 30 + 95 * ease(ramp(flow, 0.3, 0.7)), 10 + 34 * ease(ramp(flow, 0.3, 0.7)), 7)} fill={hot} stroke={cool > 0.5 ? '#141414' : 'none'} strokeWidth={3} filter={cool < 0.6 ? 'url(#chGlow)' : undefined} />
          </> : null}
          {/* embers rising off the molten core */}
          {melt > 0 && cool < 1 ? Array.from({length: 26}, (_, i) => { const life = ((f * (0.6 + random(i) * 0.6) + i * 23) % 90) / 90, x = 380 + random(i + 7) * 320 + Math.sin(f / 9 + i) * 12;
            return <circle key={'e' + i} cx={x} cy={520 - life * 220} r={2.5 + random(i + 3) * 3} fill={life < 0.5 ? HOT : LAVA} opacity={(1 - life) * melt * (1 - cool)} />; }) : null}
          {/* glowing cracks on the cooled Foot */}
          {cool > 0.5 ? Array.from({length: 6}, (_, i) => <path key={i} d={`M ${700 + i * 22} ${1052 + (i % 2) * 10} l 12 ${18 - (i % 3) * 6}`} stroke="#FF8A3A" strokeWidth={3} opacity={(1 - cool) * 2} />) : null}
        </svg>
        {/* explosion burst + smoke */}
        {c('boom') != null && boom > 0 ? <svg width={W} height={H} style={{position: 'absolute'}}>
          {Array.from({length: 14}, (_, i) => { const a = (i / 14) * Math.PI - Math.PI, r = 60 + 380 * boom * (0.7 + random(i) * 0.5);
            return <circle key={i} cx={540 + Math.cos(a) * r * 0.9} cy={420 + Math.sin(a) * r * 0.8 - 160 * boom} r={40 + 90 * boom * random(i + 9)}
                           fill={boom < 0.35 ? '#FFB347' : '#5E5A57'} opacity={(1 - boom) * 0.9} filter="url(#chSoft)" />; })}
          <circle cx={540} cy={430} r={90 + 260 * boom} fill="#FFD27A" opacity={Math.max(0, 0.9 - boom * 1.8)} filter="url(#chSoft)" />
        </svg> : null}
        {/* helicopter dropping sand */}
        {sand > 0 && sand < 1 ? (() => { const hx = 1180 - 900 * sand; return <svg width={W} height={H} style={{position: 'absolute'}}>
          <g transform={`translate(${hx} 150)`}>
            <ellipse cx={0} cy={0} rx={90} ry={34} fill="#3E5B3A" stroke={INK} strokeWidth={3} />
            <rect x={70} y={-10} width={130} height={16} fill="#3E5B3A" stroke={INK} strokeWidth={3} />
            <rect x={-150} y={-52} width={300} height={8} fill="#222" opacity={0.8} transform={`rotate(${(f * 47) % 6 - 3})`} />
            <rect x={-6} y={-48} width={12} height={16} fill="#222" />
          </g>
          {Array.from({length: 40}, (_, i) => { const d = (f * 9 + i * 37) % 360, x0 = hx + (random(i) - 0.5) * 60;
            return <circle key={i} cx={x0} cy={190 + d} r={6} fill="#E5C27A" opacity={x0 > 300 && x0 < 780 ? 1 : 0.5} />; })}
        </svg>; })() : null}
        {/* sand piling on the core */}
        {sand > 0 ? <svg width={W} height={H} style={{position: 'absolute'}}><path d={`M 360 525 Q 540 ${525 - 70 * sand} 720 525 Z`} fill="#D9B46A" stroke={INK} strokeWidth={2} /></svg> : null}
      </div>
      {/* labels (outside the camera, so they never scale off screen) */}
      <Tag text="REACTOR 4" x={540} y={170} k={pop(f, fps, c('title') ?? 0)} size={64} plate={false} />
      <Tag text={s.sub || ''} x={540} y={250} k={pop(f, fps, c('title') ?? 0)} size={38} color={YEL} plate={false} />
      {(s.labels || []).map((g, i) => <Tag key={i} text={g.text} x={g.x} y={g.y} size={g.size || 42} color={g.color || '#fff'}
                                           k={pop(f, fps, c(g.cue)) * (g.off && c(g.off) != null && t > c(g.off) ? Math.max(0, 1 - (t - c(g.off)) * 4) : 1)} />)}
      {flash > 0 ? <AbsoluteFill style={{background: '#FFF6DC', opacity: flash * 0.8}} /> : null}
    </AbsoluteFill>
  );
}

// ---------- dosimeter ----------
export function ChGeiger({s, fps}) {
  const f = useCurrentFrame(), t = f / fps, c = (k) => cueOf(s, k);
  const k = pop(f, fps, c('on') ?? 0), u = Math.min(1.02, spring({frame: f - Math.round((c('climb') ?? 0.3) * fps), fps, config: {damping: 16, stiffness: 28, mass: 1}}));
  const max = s.max || 10000, val = Math.round(max * Math.min(1, u));
  const ang = -120 + 240 * u, cx = 540, cy = 760, R = 330;
  const blink = u >= 0.98 && Math.floor(f / 8) % 2 === 0;
  return (
    <AbsoluteFill>
      <Backdrop glow={u * 0.5} />
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${0.7 + 0.3 * k})`, transformOrigin: '540px 760px', opacity: Math.min(1, k * 1.5)}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <linearGradient id="gBody" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#F4D35A" /><stop offset="1" stopColor="#C99A1E" /></linearGradient>
            <radialGradient id="gFace" cx="0.5" cy="0.35"><stop offset="0" stopColor="#FFFDF4" /><stop offset="1" stopColor="#E7E0CA" /></radialGradient>
            <filter id="gShadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="18" stdDeviation="22" floodColor="#000" floodOpacity="0.55" /></filter>
          </defs>
          <rect x={150} y={330} width={780} height={760} rx={60} fill="url(#gBody)" stroke={INK} strokeWidth={6} filter="url(#gShadow)" />
          <rect x={190} y={370} width={700} height={560} rx={36} fill="url(#gFace)" stroke={INK} strokeWidth={5} />
          <path d="M 200 380 Q 540 330 880 380 L 880 520 Q 540 470 200 520 Z" fill="#fff" opacity={0.18} />
          {Array.from({length: 25}, (_, i) => { const a = (-120 + i * 10 - 90) * Math.PI / 180, r1 = i % 4 === 0 ? R - 46 : R - 26;
            return <line key={i} x1={cx + Math.cos(a) * r1} y1={cy + Math.sin(a) * r1} x2={cx + Math.cos(a) * (R - 6)} y2={cy + Math.sin(a) * (R - 6)} stroke={i > 18 ? '#D62F2F' : INK} strokeWidth={i % 4 === 0 ? 7 : 4} />; })}
          <path d={`M ${cx + Math.cos(-210 * Math.PI / 180) * (R - 6)} ${cy + Math.sin(-210 * Math.PI / 180) * (R - 6)} A ${R - 6} ${R - 6} 0 0 1 ${cx + Math.cos(30 * Math.PI / 180) * (R - 6)} ${cy + Math.sin(30 * Math.PI / 180) * (R - 6)}`} fill="none" stroke={INK} strokeWidth={4} />
          <g transform={`rotate(${ang} ${cx} ${cy})`}><polygon points={`${cx - 12},${cy} ${cx + 12},${cy} ${cx + 3},${cy - R + 40} ${cx - 3},${cy - R + 40}`} fill="#D62F2F" /></g>
          <circle cx={cx} cy={cy} r={28} fill={INK} />
          <text x={540} y={1040} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={INK}>☢ DOSIMETER</text>
          <circle cx={830} cy={1010} r={22} fill={blink ? '#FF3B30' : '#5A1D1D'} />
        </svg>
        <div style={{position: 'absolute', left: 0, width: W, top: 790, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 112, color: u > 0.95 ? '#D62F2F' : INK,
                     textShadow: u > 0.95 ? `0 0 ${18 + 10 * Math.sin(f / 5)}px rgba(255,60,40,0.55)` : 'none'}}>{val.toLocaleString('en-US')}</div>
      </div>
      <Tag text={s.unit || 'ROENTGENS PER HOUR'} x={540} y={1110} k={pop(f, fps, c('unit') ?? (c('climb') ?? 0.3) + 0.4)} size={48} color={YEL} plate={false} />
      {s.note ? <Tag text={s.note} sub={s.note_sub} x={540} y={170} k={pop(f, fps, c('note'))} size={58} plate={false} /> : null}
    </AbsoluteFill>
  );
}

// ---------- the drill fails, a rifle shot takes a sample ----------
export function ChRifle({s, fps}) {
  const f = useCurrentFrame(), t = f / fps, c = (k) => cueOf(s, k);
  const drill = ramp(t, c('drill') ?? 0.1, 1.2), rifle = pop(f, fps, c('rifle')), shot = c('shot') != null ? t - c('shot') : -1;
  const broke = c('fail') != null && t >= c('fail');
  const bx = 720, by = 820;
  return (
    <AbsoluteFill>
      <Backdrop />
      <svg width={W} height={H} style={{position: 'absolute'}} viewBox="120 136 840 1493">
        <rect x={0} y={960} width={W} height={40} fill="#3A3F48" />
        <rect x={0} y={1000} width={W} height={H} fill="#22262D" />
        <defs><radialGradient id="rBlob" cx="0.35" cy="0.3"><stop offset="0" stopColor="#5A5148" /><stop offset="0.6" stopColor="#2B2826" /><stop offset="1" stopColor="#151312" /></radialGradient>
          <filter id="rGlow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="8" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
        <ellipse cx={bx} cy={by + 175} rx={190} ry={22} fill="#000" opacity={0.45} />
        <path d={lumps(bx, by + 60, 170, 120, 3, 22)} fill="url(#rBlob)" stroke="#0E0E0E" strokeWidth={5} />
        <path d={lumps(bx - 40, by + 20, 60, 30, 11, 12)} fill="#3A3532" />
        {/* drill on a trolley */}
        {rifle < 0.05 && !s.nodrill ? (() => { const dx = 150 + 200 * Math.min(1, drill * 1.4) - (broke ? 60 * ramp(t, c('fail'), 0.3) : 0);
          return <g>
            <rect x={dx - 120} y={880} width={180} height={70} rx={10} fill="#C9A227" stroke={INK} strokeWidth={4} />
            <circle cx={dx - 90} cy={955} r={18} fill={INK} /><circle cx={dx + 30} cy={955} r={18} fill={INK} />
            <rect x={dx + 60} y={900} width={broke ? 60 : 150} height={18} fill="#9AA4B2" stroke={INK} strokeWidth={3} />
            {!broke && drill > 0.7 ? Array.from({length: 6}, (_, i) => <line key={i} x1={dx + 210} y1={909} x2={dx + 210 + 40 * Math.cos(i + f * 0.7)} y2={909 + 40 * Math.sin(i + f * 0.7)} stroke={YEL} strokeWidth={4} />) : null}
            {broke ? <g transform={`translate(${dx + 170} ${909 + 140 * ramp(t, c('fail'), 0.5)}) rotate(${300 * ramp(t, c('fail'), 0.5)})`}><rect x={-45} y={-9} width={90} height={18} fill="#9AA4B2" stroke={INK} strokeWidth={3} /></g> : null}
          </g>; })() : null}
        {/* rifle */}
        {rifle > 0.02 ? <g transform={`translate(${-300 + 420 * rifle} 760) rotate(4)`}>
          <rect x={0} y={0} width={360} height={26} rx={6} fill="#6E6A66" stroke="#C9CDD3" strokeWidth={3} />
          <rect x={300} y={-4} width={150} height={12} fill="#55514D" stroke="#C9CDD3" strokeWidth={2} />
          <path d="M 0 0 L -120 10 L -130 70 L -60 60 L 10 26 Z" fill="#9A6A3E" stroke="#C9CDD3" strokeWidth={3} />
          <rect x={150} y={24} width={26} height={60} fill="#6E6A66" stroke="#C9CDD3" strokeWidth={3} />
          {shot >= 0 && shot < 0.15 ? <circle cx={470} cy={2} r={40 + 40 * shot / 0.15} fill="#FFD27A" opacity={1 - shot / 0.15} filter="url(#rGlow)" /> : null}
        </g> : null}
        {/* bullet streak + chips */}
        {shot >= 0 && shot < 0.25 ? <line x1={300} y1={772} x2={300 + (bx - 470) * Math.min(1, shot / 0.12)} y2={790} stroke="#FFE7A8" strokeWidth={7} filter="url(#rGlow)" /> : null}
        {shot >= 0.1 ? Array.from({length: 9}, (_, i) => { const u = Math.min(1.4, (shot - 0.1) * 1.6), a = -Math.PI / 2 - 0.9 + i * 0.22;
          return <rect key={i} x={bx - 150 + Math.cos(a) * 260 * u} y={by - 10 + Math.sin(a) * 260 * u + 380 * u * u} width={18 + (i % 3) * 8} height={14} fill="#3A3532"
                       transform={`rotate(${i * 40 + 300 * u} ${bx - 150} ${by})`} />; }) : null}
      </svg>
      {(s.labels || []).map((g, i) => <Tag key={i} text={g.text} sub={g.sub} x={g.x || 540} y={g.y} size={g.size || 52} color={g.color || '#fff'} plate={false}
                                           k={pop(f, fps, c(g.cue)) * (g.off && c(g.off) != null && t > c(g.off) ? Math.max(0, 1 - (t - c(g.off)) * 4) : 1)} />)}
      {broke && rifle < 0.05 ? <div style={{position: 'absolute', left: 420, top: 700, fontFamily: FONT, fontWeight: 900, fontSize: 180, color: '#FF3B30',
                                              textShadow: ring(6), transform: `scale(${pop(f, fps, c('fail'))})`}}>✕</div> : null}
    </AbsoluteFill>
  );
}

// ---------- dose falling over the years, then cracking into dust ----------
export function ChDecay({s, fps}) {
  const f = useCurrentFrame(), t = f / fps, c = (k) => cueOf(s, k);
  const pts = s.points || [[1986, 10000], [1989, 1100], [2000, 700]];
  const x0 = 170, x1 = 910, y0 = 1000, y1 = 420;
  const X = (yr) => x0 + (yr - pts[0][0]) / (pts[pts.length - 1][0] - pts[0][0]) * (x1 - x0);
  const Y = (v) => y0 - (Math.log10(v) - 2) / 2 * (y0 - y1);   // 100 .. 10,000 on a log scale
  const draw = ease(ramp(t, c('draw') ?? 0.2, 2.2)), dust = ramp(t, c('dust'), 2.5);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'} ${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(' ');
  return (
    <AbsoluteFill>
      <Backdrop />
      <svg width={W} height={H} style={{position: 'absolute', opacity: s.dust_only ? 0 : Math.max(0, 1 - dust * 3)}}>
        <line x1={x0} y1={y0} x2={x1 + 20} y2={y0} stroke="#8CA3C4" strokeWidth={4} />
        <defs><linearGradient id="dArea" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={LAVA} stopOpacity="0.45" /><stop offset="1" stopColor={LAVA} stopOpacity="0" /></linearGradient>
          <clipPath id="dClip"><rect x={x0} y={0} width={(x1 - x0) * draw} height={H} /></clipPath>
          <filter id="dGlow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
        <path d={`${d} L ${X(pts[pts.length - 1][0])} ${y0} L ${x0} ${y0} Z`} fill="url(#dArea)" clipPath="url(#dClip)" />
        <path d={d} fill="none" stroke={LAVA} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${draw} 1`} filter="url(#dGlow)" />
        {pts.map((p, i) => { const k = ramp(draw, i / (pts.length - 1) - 0.02, 0.05); return <g key={i} opacity={k}>
          <circle cx={X(p[0])} cy={Y(p[1])} r={18} fill={YEL} stroke={INK} strokeWidth={4} />
          <text x={X(p[0])} y={y0 + 60} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#fff">{p[0]}</text>
          <text x={X(p[0]) + (i === 0 ? 20 : 0)} y={Y(p[1]) - 40} textAnchor={i === 0 ? 'start' : 'middle'} fontFamily={FONT} fontWeight={900} fontSize={48} fill="#fff">{p[1].toLocaleString('en-US')}</text>
        </g>; })}
      </svg>
      <Tag text="ROENTGENS PER HOUR" x={540} y={250} k={s.dust_only ? 0 : pop(f, fps, c('draw') ?? 0.2) * (1 - dust)} size={46} color={YEL} plate={false} />
      {/* the Foot cracking into dust */}
      {dust > 0 ? <svg width={W} height={H} style={{position: 'absolute'}}>
        <path d={lumps(540, 820, 260, 170, 5, 24)} fill="#2B2826" stroke="#0E0E0E" strokeWidth={5} opacity={Math.min(1, dust * 4) * (1 - Math.max(0, dust - 0.75) * 2.5)} />
        {Array.from({length: 7}, (_, i) => <path key={i} d={`M ${400 + i * 45} ${700 + (i % 3) * 30} l ${18 - i * 4} ${90 + (i % 2) * 40} l ${14} ${60}`} stroke="#0A0A0A" strokeWidth={5}
                                                 fill="none" pathLength={1} strokeDasharray={`${Math.min(1, dust * 2.5)} 1`} />)}
        {Array.from({length: 90}, (_, i) => { const u = Math.max(0, dust - 0.25 - random(i) * 0.3);
          return <circle key={i} cx={300 + random(i + 3) * 480 + u * (random(i + 5) - 0.5) * 300} cy={700 + random(i + 7) * 260 - u * 260 * random(i + 1)} r={3 + random(i + 2) * 6}
                         fill="#7A716A" opacity={u > 0 ? Math.max(0, 0.9 - u * 0.9) : 0} />; })}
      </svg> : null}
      {(s.labels || []).map((g, i) => <Tag key={i} text={g.text} sub={g.sub} x={g.x || 540} y={g.y} size={g.size || 52} color={g.color || '#fff'} plate={false}
                                           k={pop(f, fps, c(g.cue))} />)}
    </AbsoluteFill>
  );
}

// ---------- the 1986 sarcophagus, then the 2016 arch slides over it ----------
export function ChShelter({s, fps}) {
  const f = useCurrentFrame(), t = f / fps, c = (k) => cueOf(s, k);
  const sarc = ease(ramp(t, c('sarc'), 1.8)), arch = ease(ramp(t, c('arch'), 2.4));
  const G = 1060;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #5F95C8 0%, #A9CBE6 55%, #E6EEF2 100%)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 78% 22%, rgba(255,244,214,0.95) 0%, rgba(255,236,190,0.35) 9%, transparent 24%)'}} />
      <Motes f={f} n={18} color="#ffffff" op={0.5} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="sGround" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7A8758" /><stop offset="1" stopColor="#4D5736" /></linearGradient>
          <linearGradient id="sArch" x1="0" x2="1"><stop offset="0" stopColor="#9EA6AF" /><stop offset="0.45" stopColor="#E8ECF0" /><stop offset="1" stopColor="#A8B0B9" /></linearGradient>
          <filter id="sDust" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" /></filter>
        </defs>
        <rect x={0} y={G} width={W} height={H - G} fill="url(#sGround)" />
        <ellipse cx={540} cy={G + 14} rx={360} ry={18} fill="#000" opacity={0.25} />
        <rect x={0} y={G} width={W} height={10} fill="#556039" />
        {/* the damaged reactor building */}
        <path d={`M 330 ${G} L 330 760 L 420 700 L 470 745 L 540 690 L 600 740 L 650 705 L 750 760 L 750 ${G} Z`} fill="#8A8D92" stroke={INK} strokeWidth={4} />
        <rect x={760} y={820} width={70} height={240} fill="#9FA3A9" stroke={INK} strokeWidth={4} />
        <rect x={775} y={560} width={40} height={260} fill="#B9BDC2" stroke={INK} strokeWidth={4} />
        {/* sarcophagus rising block by block */}
        {Array.from({length: 6}, (_, i) => { const k = ramp(sarc, i / 6, 1 / 6); return k > 0 ?
          <g key={i}><rect x={300} y={G - 64 * (i + 1) - (1 - Easing.out(Easing.cubic)(k)) * 260} width={480} height={64} fill={i % 2 ? '#7B7F86' : '#8A8E95'} stroke={INK} strokeWidth={3} opacity={Math.min(1, k * 3)} />
            {k > 0.95 && k < 1 || (k >= 1 && ramp(sarc, (i + 1) / 6, 0.12) < 1) ? <ellipse cx={540} cy={G - 64 * i} rx={300} ry={40} fill="#C9C2B4" opacity={0.6 * (1 - ramp(sarc, (i + 1) / 6, 0.12))} filter="url(#sDust)" /> : null}</g> : null; })}
        {sarc >= 1 ? <path d={`M 300 ${G - 384} L 540 ${G - 470} L 780 ${G - 384} Z`} fill="#6F737A" stroke={INK} strokeWidth={3} /> : null}
        {/* the arch on its rails */}
        <rect x={0} y={G + 4} width={W} height={8} fill="#3A3A3A" opacity={c('arch') != null && t > c('arch') - 0.6 ? 1 : 0} />
        {c('arch') != null ? (() => { const ax = 540 + (1 - arch) * 1000, w = 620, h = 560;
          return <g transform={`translate(${ax} ${G})`}>
            <path d={`M ${-w / 2} 0 A ${w / 2} ${h} 0 0 1 ${w / 2} 0 L ${w / 2 - 36} 0 A ${w / 2 - 36} ${h - 36} 0 0 0 ${-w / 2 + 36} 0 Z`} fill="url(#sArch)" stroke={INK} strokeWidth={4} />
            {Array.from({length: 9}, (_, i) => { const a = Math.PI * (i + 1) / 10; return <line key={i} x1={-Math.cos(a) * w / 2} y1={-Math.sin(a) * h} x2={-Math.cos(a) * (w / 2 - 36)} y2={-Math.sin(a) * (h - 36)} stroke="#8D949C" strokeWidth={3} />; })}
            <path d={`M ${-w / 2 + 36} 0 A ${w / 2 - 36} ${h - 36} 0 0 1 ${w / 2 - 36} 0 Z`} fill="#AEB5BD" opacity={0.55} />
          </g>; })() : null}
      </svg>
      {(s.labels || []).map((g, i) => <Tag key={i} text={g.text} sub={g.sub} x={g.x || 540} y={g.y} size={g.size || 54} color={g.color || '#fff'}
                                           k={pop(f, fps, c(g.cue)) * (g.off && c(g.off) != null && t > c(g.off) ? Math.max(0, 1 - (t - c(g.off)) * 4) : 1)} />)}
    </AbsoluteFill>
  );
}


// ---------- why the name: the real photo next to a real elephant's foot (drawn) ----------
export function ChCompare({s, fps}) {
  const f = useCurrentFrame(), t = f / fps, c = (k) => cueOf(s, k);
  const kA = pop(f, fps, c('a') ?? 0), kB = pop(f, fps, c('b') ?? 0.5), wr = ease(ramp(t, c('wrinkle'), 1.2)), kEq = pop(f, fps, c('wrinkle'));
  const [fx, fy] = s.focus || [42, 62];
  const zA = 1.55 + 0.08 * Math.min(1, t / 4);
  const panel = (x, k, child) => <div style={{position: 'absolute', left: x, top: 380, width: 450, height: 720, borderRadius: 28, overflow: 'hidden',
      boxShadow: '0 20px 50px rgba(0,0,0,0.55)', border: '5px solid rgba(255,255,255,0.9)', transform: `translateY(${(1 - Math.min(1, k)) * 80}px) scale(${0.9 + 0.1 * k})`, opacity: Math.min(1, k * 1.5)}}>{child}</div>;
  const wrinkles = (x0, x1, y0, n, gap, col, w) => Array.from({length: n}, (_, i) => { const y = y0 + i * gap;
    return <path key={i} d={`M ${x0} ${y} Q ${(x0 + x1) / 2} ${y + 18 + (i % 2) * 8} ${x1} ${y}`} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={`${ramp(wr, i / n * 0.6, 0.4)} 1`} />; });
  return (
    <AbsoluteFill>
      <Backdrop />
      {panel(70, kA, <>
        <Img src={staticFile(s.src)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${fx}% ${fy}%`, transform: `scale(${zA})`, transformOrigin: `${fx}% ${fy}%`}} />
        <svg width={450} height={720} style={{position: 'absolute'}}>{wrinkles(70, 380, 330, 5, 46, YEL, 6)}</svg>
      </>)}
      {panel(560, kB, <>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #D9CBB0 0%, #B9A585 100%)'}} />
        <svg width={450} height={720} style={{position: 'absolute'}}>
          <defs><linearGradient id="cpLeg" x1="0" x2="1"><stop offset="0" stopColor="#6E6A66" /><stop offset="0.45" stopColor="#9C9792" /><stop offset="1" stopColor="#66625E" /></linearGradient></defs>
          <ellipse cx={225} cy={668} rx={170} ry={22} fill="#000" opacity={0.25} />
          <path d="M 120 -10 L 330 -10 Q 340 300 352 560 Q 360 650 225 662 Q 90 650 98 560 Q 110 300 120 -10 Z" fill="url(#cpLeg)" stroke="#3E3B38" strokeWidth={5} />
          {[150, 205, 262, 316].map((x, i) => <ellipse key={i} cx={x} cy={652} rx={26} ry={16} fill="#E9E1D0" stroke="#7D7468" strokeWidth={3} />)}
          {wrinkles(115, 338, 300, 6, 48, '#3E3B38', 5)}
          {wrinkles(115, 338, 300, 6, 48, YEL, 3)}
        </svg>
      </>)}
      <Tag text="CHERNOBYL" x={295} y={300} k={kA} size={44} plate={false} />
      <Tag text="AN ELEPHANT" x={785} y={300} k={kB} size={44} plate={false} />
      <div style={{position: 'absolute', left: 490, top: 690, width: 100, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 110, color: YEL,
                   textShadow: ring(6), transform: `scale(${kEq})`}}>=</div>
      <Tag text={s.title || 'THE SAME WRINKLES'} x={540} y={170} k={pop(f, fps, c('wrinkle'))} size={60} plate={false} />
    </AbsoluteFill>
  );
}

// ---------- Bassel 18:49: what the number means for a body (sieverts): a clock next to the Foot runs, the levels light up ----------
export function ChScale({s, fps}) {
  const f = useCurrentFrame(), t = f / fps, c = (k) => cueOf(s, k);
  const k0 = pop(f, fps, c('on') ?? 0), run = ease(ramp(t, c('run') ?? 0.6, s.run || 3.6));
  const secs = 360 * run, rate = s.rate || 100 / 3600;   // Sv per second next to it (about 100 Sv an hour)
  const dose = secs * rate;
  const L = s.levels || [[0.0024, 'A NORMAL YEAR', '0.0024 Sv'], [1, 'RADIATION SICKNESS', '1 Sv'], [4.5, '50/50 CHANCE OF DEATH', '4.5 Sv'], [10, 'ALMOST CERTAIN DEATH', '10 Sv']];
  const mm = Math.floor(secs / 60), ss = String(Math.floor(secs % 60)).padStart(2, '0');
  return (
    <AbsoluteFill>
      <Backdrop glow={Math.min(1, dose / 10) * 0.6} />
      <Tag text={s.head || 'ABOUT 100 SIEVERTS'} sub={s.head_sub || 'every hour, next to it in 1986'} x={540} y={170} k={k0} size={62} plate={false} />
      <div style={{position: 'absolute', left: 0, width: W, top: 340, textAlign: 'center', opacity: Math.min(1, k0 * 1.5)}}>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 34, color: '#9FB3CC', letterSpacing: 3}}>TIME NEXT TO IT</div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 120, color: '#fff', textShadow: '0 8px 30px rgba(0,0,0,0.6)'}}>{mm}:{ss}</div>
      </div>
      {L.map(([lim, name, val], i) => {
        const y = 600 + i * 132, lit = dose >= lim, k = pop(f, fps, c('on') != null ? (c('on') + 0.15 + i * 0.12) : 0.2 + i * 0.12);
        const fill = Math.min(1, dose / lim), col = i === 0 ? '#7FC8A9' : i === 1 ? YEL : i === 2 ? '#FF8A3A' : '#FF3B30';
        return <div key={i} style={{position: 'absolute', left: 110, width: 860, top: y, height: 104, transform: `translateX(${(1 - Math.min(1, k)) * -60}px)`, opacity: Math.min(1, k * 1.4)}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: 20, background: 'rgba(255,255,255,0.08)', border: `3px solid ${lit ? col : 'rgba(255,255,255,0.18)'}`}} />
          <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, borderRadius: 18, background: `linear-gradient(90deg, ${col}55, ${col}AA)`}} />
          <div style={{position: 'absolute', left: 28, top: 26, fontFamily: FONT, fontWeight: 900, fontSize: 40, color: '#fff'}}>{name}</div>
          <div style={{position: 'absolute', right: 28, top: 30, fontFamily: FONT, fontWeight: 800, fontSize: 34, color: lit ? col : '#9FB3CC'}}>{val}</div>
        </div>;
      })}
      {s.foot ? <Tag text={s.foot} x={540} y={1150} k={pop(f, fps, c('foot'))} size={44} color={YEL} plate={false} /> : null}
    </AbsoluteFill>
  );
}

// every graphic drifts slowly in, so nothing ever sits dead still
const drift = (C) => function Drifting({s, fps}) {
  const f = useCurrentFrame(), dur = Math.max(1, ((s.b || 0) - (s.a || 0)) * fps);
  const z = 1 + 0.035 * Easing.inOut(Easing.sin)(Math.min(1, f / dur));
  return <AbsoluteFill style={{transform: `scale(${z})`}}><C s={s} fps={fps} /></AbsoluteFill>;
};

export const CH_ANIMS = {ch_photo: ChPhoto, ch_reactor: drift(ChReactor), ch_geiger: drift(ChGeiger), ch_rifle: drift(ChRifle), ch_decay: drift(ChDecay), ch_shelter: drift(ChShelter), ch_compare: drift(ChCompare), ch_scale: drift(ChScale)};
