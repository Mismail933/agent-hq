// Bassel's fact Shorts, remade (11-13; his 11-11 notes: "videos are very bad ... more movement, add real videos or create your own ...
// a bit more fun ... dont use the same style"). Vertical 1080x1920, NOT the map look: every shot is moving video (real footage, or a
// labelled AI clip), full screen, cut on the narrator's words with a short punch-in; big numbers and words pop on their word;
// captions a few words at a time, the spoken word in yellow. Every frame is a pure function of the frame number.
//   props: {seconds, shots: [{src, a, b, from, rate, zoom: [z0, z1], fx (focus x %), fy, ai, tag, kind: 'video'|'photo'}],
//           pops: [{text, sub, a, b, y, color, size}], words: [[word, a, b]], hook: {text, b}, credit}
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {FONT_CSS} from './fonts';
import {Cyclones} from './Cyclones';

const W = 1080, H = 1920;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
const YELLOW = '#FFD23F';
let TH = {font: 'Archivo Black', accent: YELLOW, caption: 'Montserrat', weight: 900, upper: true};   // set per video by props.theme
const XF = 5;   // frames of crossfade at a cut (a hard cut with a quick punch-in reads as energetic, a few frames hide codec seams)

function Shot({s, fps}) {
  const f = useCurrentFrame();   // local to the Sequence
  const n = Math.round((s.b - s.a) * fps);
  const p = interpolate(f, [0, n], [0, 1], clamp);
  const [z0, z1] = s.zoom || [1.06, 1.16];
  // a punch on the cut: starts 6% tighter and settles in 10 frames, then the slow push carries on
  const punch = interpolate(f, [0, 10], [0.06, 0], {...clamp, easing: Easing.out(Easing.cubic)});
  const z = z0 + (z1 - z0) * p + punch;
  const fx = s.fx ?? 50, fy = s.fy ?? 50;
  const fade = interpolate(f, [0, XF], [0, 1], clamp);
  const style = {position: 'absolute', width: W, height: H, objectFit: 'cover', objectPosition: `${fx}% ${fy}%`,
                 transform: `scale(${z})`, transformOrigin: `${fx}% ${fy}%`};
  const media = (st) => (s.kind === 'photo'
    ? <Img src={staticFile(s.src)} style={st} />
    : <OffthreadVideo src={staticFile(s.src)} muted startFrom={Math.round((s.from || 0) * fps)} playbackRate={s.rate || 1} style={st} />);
  // fit (Bassel 11-13: "too zoomed in so we don't understand anything"): the whole wide frame in the middle, over a blurred copy
  const FH = Math.round(W / (s.aspect || 16 / 9)), FY = s.fy_box ?? 640;
  const [fz0, fz1] = s.zoom || [1.0, 1.05];
  const fz = fz0 + (fz1 - fz0) * p;
  // split (Bassel 12-04): two moving clips stacked, top and bottom halves, each with a small place tag; a thin line between
  if (s.split) {
    const half = (c, top) => (
      <div style={{position: 'absolute', left: 0, top: top ? 0 : H / 2, width: W, height: H / 2, overflow: 'hidden'}}>
        <OffthreadVideo src={staticFile(c.src)} muted startFrom={Math.round((c.from || 0) * fps)}
          style={{position: 'absolute', width: W, height: H / 2, objectFit: 'cover', objectPosition: `${c.fx ?? 50}% ${c.fy ?? 50}%`,
                  transform: `scale(${(c.zoom || [1.05, 1.15])[0] + ((c.zoom || [1.05, 1.15])[1] - (c.zoom || [1.05, 1.15])[0]) * p})`, transformOrigin: `${c.fx ?? 50}% ${c.fy ?? 50}%`}} />
        {c.tag ? <div style={{position: 'absolute', left: 44, top: top ? 150 : 40, padding: '8px 16px', borderRadius: 10, background: 'rgba(0,0,0,0.55)',
                             fontFamily: 'Montserrat', fontWeight: 700, fontSize: 30, color: '#F2F2F2', letterSpacing: 1,
                             opacity: interpolate(f, [4, 12], [0, 1], clamp)}}>{c.tag}</div> : null}
      </div>);
    return (
      <AbsoluteFill style={{opacity: fade, background: '#000'}}>
        {half(s.split[0], true)}{half(s.split[1], false)}
        <div style={{position: 'absolute', left: 0, top: H / 2 - 3, width: W, height: 6, background: '#fff', opacity: 0.85}} />
      </AbsoluteFill>);
  }
  if (s.kind === 'anim') return <AbsoluteFill style={{opacity: fade}}>{s.anim === 'cyclones' ? <Cyclones s={s} fps={fps} /> : <Equator s={s} fps={fps} />}</AbsoluteFill>;
  return (
    <AbsoluteFill style={{opacity: fade, background: '#000'}}>
      {s.fit ? <>
        {media({position: 'absolute', width: W, height: H, objectFit: 'cover', filter: 'blur(38px) brightness(0.42) saturate(1.1)', transform: 'scale(1.15)'})}
        <div style={{position: 'absolute', left: 0, top: FY, width: W, height: FH, overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.6)'}}>
          {media({position: 'absolute', width: W, height: FH, objectFit: 'cover', objectPosition: `${fx}% ${fy}%`, transform: `scale(${fz})`, transformOrigin: `${fx}% ${fy}%`})}
        </div>
      </> : media(style)}
      {/* a soft dark band top and bottom so the words always read */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
      {s.ai || s.tag ? (
        <div style={{position: 'absolute', left: 44, top: 150, padding: '8px 16px', borderRadius: 10, background: 'rgba(0,0,0,0.55)',
                     fontFamily: 'Montserrat', fontWeight: 700, fontSize: 26, color: '#F2F2F2', letterSpacing: 1,
                     opacity: interpolate(f, [4, 12], [0, 1], clamp)}}>{s.tag || 'AI recreation'}</div>
      ) : null}
    </AbsoluteFill>
  );
}

// Equator diagram (Bassel 12-04: real footage everywhere except "why the equator is better to launch"): a spinning globe, the
// equator drawn on, speed arrows (equator vs 60 N) from cue 'speed', Kourou, and a rocket thrown east from cue 'boost'.
function Equator({s, fps}) {
  const f = useCurrentFrame(), t = f / fps;
  const cx = 540, cy = 820, r = 330, D = Math.PI / 180;
  const c = s.cues || {};
  const tS = c.speed ?? 1.2, tB = c.boost ?? 3.5;
  const rot = t * 22;
  const ease = (x, a, b) => interpolate(x, [a, b], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const meridians = [];
  for (let i = 0; i < 12; i++) {
    const L = ((i * 30 + rot) % 360) * D;
    if (Math.cos(L) <= 0) continue;
    const pts = [];
    for (let ph = -90; ph <= 90; ph += 6) pts.push(`${(cx + r * Math.cos(ph * D) * Math.sin(L)).toFixed(1)},${(cy - r * Math.sin(ph * D)).toFixed(1)}`);
    meridians.push(<polyline key={i} points={pts.join(' ')} fill="none" stroke="rgba(170,220,255,0.28)" strokeWidth={2} />);
  }
  const par = [-60, -30, 30, 60].map((ph) => <line key={ph} x1={cx - r * Math.cos(ph * D)} x2={cx + r * Math.cos(ph * D)} y1={cy - r * Math.sin(ph * D)} y2={cy - r * Math.sin(ph * D)} stroke="rgba(170,220,255,0.28)" strokeWidth={2} />);
  const eqDraw = ease(t, 0.1, 1.0);
  const a1 = ease(t, tS, tS + 0.8), a2 = ease(t, tS + 0.6, tS + 1.4);
  const y60 = cy - r * Math.sin(60 * D);
  const arrow = (x, y, len, k, col) => k <= 0 ? null : (
    <g opacity={Math.min(1, k * 3)}>
      <line x1={x} y1={y} x2={x + len * k} y2={y} stroke={col} strokeWidth={14} strokeLinecap="round" />
      <polygon points={`${x + len * k + 34},${y} ${x + len * k - 4},${y - 26} ${x + len * k - 4},${y + 26}`} fill={col} />
    </g>);
  const kx = cx - 150, ky = cy - r * Math.sin(5 * D);
  // the rocket: up from Kourou, bending east, out past the globe's edge
  const b = ease(t, tB, tB + 2.6);
  const P0 = [kx, ky], P1 = [kx + 40, ky - 420], P2 = [cx + r + 30, cy - r - 230];
  const bz = (u, i) => (1 - u) * (1 - u) * P0[i] + 2 * u * (1 - u) * P1[i] + u * u * P2[i];
  const dz = (u, i) => 2 * (1 - u) * (P1[i] - P0[i]) + 2 * u * (P2[i] - P1[i]);
  const trail = [];
  for (let u = 0; u <= b; u += 0.02) trail.push(`${bz(u, 0).toFixed(1)},${bz(u, 1).toFixed(1)}`);
  const ang = Math.atan2(dz(b, 1), dz(b, 0)) / D + 90;
  const lbl = {fontFamily: TH.font, fill: '#fff', stroke: '#111', strokeWidth: 9, paintOrder: 'stroke'};
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #0d2345 0%, #050b18 70%)'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {Array.from({length: 70}, (_, i) => <circle key={i} cx={(i * 397) % W} cy={(i * 631) % 1250} r={i % 5 === 0 ? 2.4 : 1.3} fill="#fff" opacity={0.35 + 0.3 * Math.sin(i + t * 2)} />)}
        <defs><radialGradient id="eqo" cx="40%" cy="35%" r="70%"><stop offset="0%" stopColor="#2f7fd0" /><stop offset="100%" stopColor="#0b2d63" /></radialGradient></defs>
        <circle cx={cx} cy={cy} r={r + 14} fill="rgba(90,170,255,0.12)" />
        <circle cx={cx} cy={cy} r={r} fill="url(#eqo)" />
        {par}{meridians}
        <line x1={cx - r} y1={cy} x2={cx - r + 2 * r * eqDraw} y2={cy} stroke={TH.accent} strokeWidth={8} />
        <text x={cx} y={cy + 62} textAnchor="middle" fontSize={44} {...lbl} opacity={eqDraw}>EQUATOR</text>
        {arrow(cx - 40, cy - 92, 300, a1, TH.accent)}
        <text x={cx + 120} y={cy - 130} textAnchor="middle" fontSize={46} {...lbl} fill={TH.accent} opacity={a1}>≈1,040 MPH</text>
        {arrow(cx - 40, y60 + 40, 120, a2, '#9fd3ff')}
        <text x={cx + 40} y={y60 + 8} textAnchor="middle" fontSize={34} {...lbl} fill="#9fd3ff" opacity={a2}>FURTHER NORTH: SLOWER</text>
        <circle cx={kx} cy={ky} r={13} fill="#ff4d4d" stroke="#fff" strokeWidth={4} />
        <text x={kx - 20} y={ky - 26} textAnchor="end" fontSize={34} {...lbl}>KOUROU</text>
        {b > 0 ? <>
          <polyline points={trail.join(' ')} fill="none" stroke={TH.accent} strokeWidth={10} strokeLinecap="round" opacity={0.9} />
          <g transform={`translate(${bz(b, 0)},${bz(b, 1)}) rotate(${ang})`}>
            <path d="M0,-46 C12,-30 12,10 10,24 L-10,24 C-12,10 -12,-30 0,-46 Z" fill="#f4f4f4" stroke="#111" strokeWidth={3} />
            <path d={`M-8,24 L0,${44 + 10 * Math.sin(t * 40)} L8,24 Z`} fill="#ff9a2e" />
          </g>
          <text x={cx - 60} y={cy - r - 150} textAnchor="middle" fontSize={52} {...lbl} fill={TH.accent} opacity={ease(t, tB + 1.4, tB + 1.9)}>FREE BOOST EAST</text>
        </> : null}
      </svg>
    </AbsoluteFill>
  );
}

function Pop({p, fps}) {
  const f = useCurrentFrame();
  const n = Math.round((p.b - p.a) * fps);
  const k = spring({frame: f, fps, config: {damping: 9, stiffness: 160, mass: 0.6}});
  const out = interpolate(f, [n - 6, n], [1, 0], clamp);
  const wob = Math.sin(f / 9) * 1.2;   // a slight living tilt
  // count: the number rolls up from 0 to its value over ~0.7 s (Bassel 11-25: stats should flow into each other, not just pop)
  let text = p.text;
  const m = p.count ? /^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/.exec(p.text) : null;
  if (m) {
    const num = parseFloat(m[2].replace(/,/g, '')), dec = (m[2].split('.')[1] || '').length;
    const v = num * interpolate(f, [0, Math.round(0.7 * fps)], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
    const s = v.toFixed(dec);
    text = m[1] + (m[2].includes(',') ? Number(s).toLocaleString('en-US', {minimumFractionDigits: dec, maximumFractionDigits: dec}) : s) + m[3];
  }
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: p.y ?? 330, textAlign: 'center', opacity: out,
                 transform: `scale(${0.3 + 0.7 * k}) rotate(${(p.tilt ?? -3) * (1 - k) + wob * 0.4}deg)`}}>
      <div style={{fontFamily: TH.font, fontSize: Math.round((p.size || 150) * 0.72), lineHeight: 1.0, color: p.color || TH.accent,
                   WebkitTextStroke: '11px #111', paintOrder: 'stroke', textShadow: '0 10px 30px rgba(0,0,0,0.6)'}}>{text}</div>
      {p.sub ? <div style={{marginTop: 14, fontFamily: TH.caption, fontWeight: 800, fontSize: 38, color: '#fff', textTransform: 'uppercase',
                            WebkitTextStroke: '9px #111', paintOrder: 'stroke', opacity: interpolate(f, [5, 12], [0, 1], clamp)}}>{p.sub}</div> : null}
    </div>
  );
}

export function Captions({words, fps, top = 1260, size = 0}) {
  const f = useCurrentFrame();
  const t = f / fps;
  // chunks of up to 3 words, broken after punctuation; a chunk shows from its first word to the next chunk
  const chunks = [];
  let cur = [];
  words.forEach((w, i) => {
    cur.push(w);
    const end = /[.,!?;:]$/.test(w[0]) || cur.length >= 3 || i === words.length - 1 || (words[i + 1] && words[i + 1][1] - w[2] > 0.35);
    if (end) { chunks.push(cur); cur = []; }
  });
  const c = chunks.find((ch, i) => t >= ch[0][1] - 0.05 && t < (chunks[i + 1] ? Math.min(chunks[i + 1][0][1] - 0.05, ch[ch.length - 1][2] + 0.6) : ch[ch.length - 1][2] + 0.6));
  if (!c) return null;
  const a = c[0][1];
  const k = spring({frame: Math.round((t - a) * fps), fps, config: {damping: 12, stiffness: 220}});
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top, textAlign: 'center', transform: `scale(${0.85 + 0.15 * k})`}}>
      {c.map((w, i) => {
        const on = t >= w[1] - 0.03 && t < (c[i + 1] ? c[i + 1][1] : w[2] + 0.6);
        return (
          <span key={i} style={{display: 'inline-block', margin: '0 14px', fontFamily: TH.caption, fontWeight: TH.weight, fontSize: size || TH.capsize || 60,
                                textTransform: TH.upper ? 'uppercase' : 'none', color: on ? TH.accent : '#FFFFFF', WebkitTextStroke: '10px #000', paintOrder: 'stroke',
                                transform: on ? 'scale(1.08)' : 'none'}}>{w[0].replace(/[,;:]$/, '')}</span>
        );
      })}
    </div>
  );
}

export const FactShort = ({shots = [], pops = [], words = [], hook = null, credit = '', theme = null, cap_top = 0}) => {
  const {fps} = useVideoConfig();
  TH = {font: 'Archivo Black', accent: YELLOW, caption: 'Montserrat', weight: 900, upper: true, ...(theme || {})};
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <style>{FONT_CSS}</style>
      {shots.map((s, i) => {
        const a = Math.round(s.a * fps), n = Math.max(1, Math.round((s.b - s.a) * fps) + XF);
        return <Sequence key={`s${i}`} from={a} durationInFrames={n}><Shot s={s} fps={fps} /></Sequence>;
      })}
      {pops.map((p, i) => (
        <Sequence key={`p${i}`} from={Math.round(p.a * fps)} durationInFrames={Math.max(1, Math.round((p.b - p.a) * fps))}><Pop p={p} fps={fps} /></Sequence>
      ))}
      {hook ? (
        <div style={{position: 'absolute', left: 50, right: 50, top: 300, textAlign: 'center', fontFamily: TH.font, fontSize: 70, lineHeight: 1.05,
                     color: '#fff', WebkitTextStroke: '13px #111', paintOrder: 'stroke',
                     opacity: interpolate(f, [hook.b * fps - 8, hook.b * fps], [1, 0], clamp),
                     transform: `scale(${0.6 + 0.4 * spring({frame: f, fps, config: {damping: 10, stiffness: 170}})})`}}>
          {hook.text.split('|').map((x, i) => <div key={i} style={{color: i % 2 ? TH.accent : '#fff'}}>{x}</div>)}
        </div>
      ) : null}
      <Captions words={words} fps={fps} {...(cap_top ? {top: cap_top} : {})} />
      {credit ? <div style={{position: 'absolute', left: 40, right: 140, bottom: 70, fontFamily: 'Montserrat', fontSize: 18, color: 'rgba(255,255,255,0.55)'}}>{credit}</div> : null}
    </AbsoluteFill>
  );
};
