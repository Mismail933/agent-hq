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
import {SatStage, WorldStage, GlobeStage} from './NauruStage';
import {CH_ANIMS} from './ChernobylStage';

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
  if (s.kind === 'anim') return <AbsoluteFill style={{opacity: fade}}>{CH_ANIMS[s.anim] ? React.createElement(CH_ANIMS[s.anim], {s, fps}) : s.anim === 'cyclones' ? <Cyclones s={s} fps={fps} /> : s.anim === 'year' ? <YearCard s={s} fps={fps} /> : s.anim === 'source' ? <SourceCard s={s} fps={fps} /> : s.anim === 'island' ? <Island s={s} fps={fps} /> : s.anim === 'sat' ? <SatStage s={s} fps={fps} /> : s.anim === 'world' ? <WorldStage s={s} fps={fps} /> : s.anim === 'globe' ? <GlobeStage s={s} fps={fps} /> : <Equator s={s} fps={fps} />}</AbsoluteFill>;
  if (s.paper) return <AbsoluteFill style={{opacity: fade}}><Paper s={s} fps={fps} media={media} /></AbsoluteFill>;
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
      <Marks s={s} fps={fps} z={s.fit ? 1 : z} />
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

export function Captions({words, fps, top = 1260, size = 0, zones = null}) {
  const f = useCurrentFrame();
  const t = f / fps;
  const z = (zones || []).find((q) => t >= q[0] && t < q[1]); if (z) top = z[2];   // a stretch where the picture's own text sits under the captions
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

export const FactShort = ({shots = [], pops = [], words = [], hook = null, credit = '', theme = null, cap_top = 0, grain = 0, cap_zones = null}) => {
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
      {grain ? <>{/* Bassel 12-18: light film grain + vignette over the whole edit */}
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 58%, rgba(0,0,0,0.5) 100%)', pointerEvents: 'none'}} />
        <svg width={1080} height={1920} style={{position: 'absolute', opacity: grain, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
          <filter id="fsGrain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 97} /><feColorMatrix type="saturate" values="0" /></filter>
          <rect width="100%" height="100%" filter="url(#fsGrain)" />
        </svg></> : null}
      <Captions words={words} fps={fps} zones={cap_zones} {...(cap_top ? {top: cap_top} : {})} />
      {credit ? <div style={{position: 'absolute', left: 40, right: 140, bottom: 70, fontFamily: 'Montserrat', fontSize: 18, color: 'rgba(255,255,255,0.55)'}}>{credit}</div> : null}
    </AbsoluteFill>
  );
};

// --- Bassel 12-16 (La Minute Geographie's Nauru Short as the reference): map pins, outlines, a paper collage, a year card, a source card.
const SERIF = "'Playfair Display', Georgia, 'Times New Roman', serif";
const HAND = "'Caveat', 'Segoe Print', 'Comic Sans MS', cursive";
// pin {x, y (% of the frame), label, at (s into the shot)}, arrow: true; outline {cx, cy, rx, ry (%), label, at}; label {text, at, y} = a serif word
function Marks({s, fps, z}) {
  const f = useCurrentFrame();
  const fx = (s.fx ?? 50) / 100, fy = (s.fy ?? 50) / 100;
  // a point at (x%, y%) of the frame moves with the zoom about the focus
  const P = (x, y) => [W * (fx + (x / 100 - fx) * z), H * (fy + (y / 100 - fy) * z)];
  const out = [];
  if (s.pin) {
    const k = spring({frame: f - Math.round((s.pin.at || 0.3) * fps), fps, config: {damping: 9, stiffness: 200, mass: 0.5}});
    const [x, y] = P(s.pin.x, s.pin.y);
    const pulse = 1 + 0.25 * Math.abs(Math.sin(f / 8));
    out.push(<div key="pin" style={{position: 'absolute', left: x - 20, top: y - 20, width: 40, height: 40, borderRadius: 20, background: '#E8202A', border: '5px solid #fff',
      boxShadow: `0 0 0 ${10 * pulse}px rgba(232,32,42,0.28)`, transform: `scale(${k})`}} />);
    if (s.pin.label) out.push(<div key="pl" style={{position: 'absolute', left: x - 300, width: 600, top: y - 120, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900,
      fontSize: 58, color: '#fff', textShadow: '0 4px 18px rgba(0,0,0,0.85)', opacity: Math.min(1, k * 1.4), transform: `translateY(${(1 - k) * 20}px)`}}>{s.pin.label}</div>);
    if (s.pin.arrow) out.push(<svg key="pa" width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: Math.min(1, k)}}>
      <path d={`M ${x - 150} ${y + 150} L ${x - 34} ${y + 34}`} stroke="#fff" strokeWidth={12} strokeLinecap="round" />
      <path d={`M ${x - 34} ${y + 34} l -8 46 M ${x - 34} ${y + 34} l -46 8`} stroke="#fff" strokeWidth={12} strokeLinecap="round" /></svg>);
  }
  if (s.outline) {
    const o = s.outline, at = Math.round((o.at || 0.4) * fps);
    const d = interpolate(f, [at, at + Math.round(1.1 * fps)], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
    const [cx, cy] = P(o.cx, o.cy), rx = W * o.rx / 100 * z, ry = H * o.ry / 100 * z;
    const L = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
    out.push(<svg key="ol" width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="#fff" strokeWidth={9} strokeDasharray={L} strokeDashoffset={L * (1 - d)} transform={`rotate(${o.rot || 0} ${cx} ${cy})`} style={{filter: 'drop-shadow(0 0 8px rgba(0,0,0,0.7))'}} /></svg>);
    if (o.label) out.push(<div key="olt" style={{position: 'absolute', left: cx - rx - 20, top: cy - ry - 90, fontFamily: HAND, fontWeight: 700, fontSize: 76, color: '#fff',
      textShadow: '0 3px 14px rgba(0,0,0,0.9)', opacity: interpolate(f, [at + 15, at + 25], [0, 1], clamp)}}>{o.label}</div>);
  }
  if (s.label) {
    const at = Math.round((s.label.at || 0.3) * fps);
    const k = interpolate(f, [at, at + 12], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
    out.push(<div key="lb" style={{position: 'absolute', left: 0, right: 0, top: s.label.y ?? 980, textAlign: 'center', fontFamily: SERIF, fontSize: s.label.size || 92,
      letterSpacing: 14, color: '#fff', textShadow: '0 4px 22px rgba(0,0,0,0.8)', opacity: k, transform: `translateY(${(1 - k) * 18}px)`}}>{s.label.text}</div>);
  }
  return <>{out}</>;
}
// paper {label, sub}: the photo as an old print with torn edges, pinned on cream paper, a handwritten label and a red underline drawn on
function Paper({s, fps, media}) {
  const f = useCurrentFrame();
  const k = spring({frame: f, fps, config: {damping: 13, stiffness: 120}});
  const drift = interpolate(f, [0, 6 * fps], [0, 1], clamp);
  const pw = 860, ph = Math.round(pw / (s.aspect || 1.35));
  const torn = 'polygon(' + Array.from({length: 40}, (_, i) => {
    const side = Math.floor(i / 10), t = (i % 10) / 10, j = ((i * 37) % 7) * 0.45;
    return side === 0 ? `${t * 100}% ${j}%` : side === 1 ? `${100 - j}% ${t * 100}%` : side === 2 ? `${100 - t * 100}% ${100 - j}%` : `${j}% ${100 - t * 100}%`;
  }).join(',') + ')';
  const lab = s.paper.label || '', at = Math.round((s.paper.at || 0.5) * fps);
  const u = interpolate(f, [at + 8, at + 22], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #EFE6D2 0%, #D9CCB0 70%, #C4B591 100%)'}}>
      <AbsoluteFill style={{opacity: 0.18, background: 'repeating-linear-gradient(17deg, rgba(90,70,40,0.25) 0 2px, transparent 2px 7px)'}} />
      {s.paper.top ? <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', fontFamily: SERIF, fontSize: 34, letterSpacing: 6, color: '#6B5B43'}}>{s.paper.top}</div> : null}
      <div style={{position: 'absolute', left: (W - pw) / 2, top: 560 - 30 * drift, width: pw, height: ph, clipPath: torn, overflow: 'hidden',
                   transform: `rotate(${-2.5 + 1.5 * drift}deg) scale(${0.85 + 0.15 * k})`, filter: 'grayscale(1) contrast(1.1) sepia(0.25)', boxShadow: '0 16px 40px rgba(0,0,0,0.35)'}}>
        {media({position: 'absolute', width: pw, height: ph, objectFit: 'cover', objectPosition: `${s.fx ?? 50}% ${s.fy ?? 50}%`, transform: `scale(${1.05 + 0.08 * drift})`})}
      </div>
      {lab ? <div style={{position: 'absolute', left: 0, right: 0, top: 440 - 30 * drift, textAlign: 'center'}}>
        <span style={{display: 'inline-block', padding: '6px 26px', background: '#F7F1E3', border: '3px solid #3B2F22', fontFamily: SERIF, fontWeight: 700, fontSize: 52, color: '#2A2118',
                      transform: `rotate(-3deg) scale(${interpolate(f, [at, at + 8], [0.6, 1], clamp)})`, opacity: interpolate(f, [at, at + 6], [0, 1], clamp)}}>{lab}</span></div> : null}
      {lab ? <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <path d={`M ${W / 2 - 230} ${560 + ph + 40 - 30 * drift} q 230 -26 460 4`} fill="none" stroke="#C8102E" strokeWidth={10} strokeLinecap="round" strokeDasharray={480} strokeDashoffset={480 * (1 - u)} /></svg> : null}
    </AbsoluteFill>
  );
}
// year card: a big serif year on parchment, then a ranking row slides in (rank, name, bar) and the runner(s)-up under it
function YearCard({s, fps}) {
  const f = useCurrentFrame();
  const k = spring({frame: f, fps, config: {damping: 12, stiffness: 140}});
  const rows = s.rows || [];
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 35%, #F1E9D6 0%, #D8CBAE 75%, #BFAF8C 100%)'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', fontFamily: SERIF, fontSize: 230, color: '#1E1A14', letterSpacing: 8, textTransform: 'none', fontVariantNumeric: 'lining-nums',
                   transform: `scale(${0.8 + 0.2 * k})`, opacity: Math.min(1, k * 1.5)}}>{s.year}</div>
      <div style={{position: 'absolute', left: 180, right: 180, top: 640, height: 4, background: '#1E1A14', transform: `scaleX(${k})`}} />
      {s.title ? <div style={{position: 'absolute', left: 0, right: 0, top: 680, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 46, color: '#4A3F30',
                              opacity: interpolate(f, [10, 20], [0, 1], clamp)}}>{s.title}</div> : null}
      {rows.map((r, i) => {
        const at = Math.round(((s.cues || {})[`r${i}`] ?? 0.6 + 0.35 * i) * fps);
        const p = interpolate(f, [at, at + 14], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
        const hi = !!r.hi;
        return (
          <div key={i} style={{position: 'absolute', left: 110, right: 110, top: 800 + i * 120, height: 96, display: 'flex', alignItems: 'center', gap: 26,
                               opacity: p, transform: `translateX(${(1 - p) * -80}px)`}}>
            <div style={{width: 80, fontFamily: SERIF, fontSize: 72, color: hi ? '#1A7F37' : '#6B5B43', textAlign: 'right'}}>{r.rank}</div>
            <div style={{flex: 1, height: 74, background: hi ? '#1A7F37' : '#9C8B6E', borderRadius: 8, display: 'flex', alignItems: 'center', paddingLeft: 26,
                         fontFamily: 'Montserrat', fontWeight: 900, fontSize: 40, color: '#fff', letterSpacing: 2, width: `${r.w || 100}%`, maxWidth: `${r.w || 100}%`}}>{r.name}</div>
          </div>);
      })}
      {s.note ? <div style={{position: 'absolute', left: 0, right: 0, top: 1150, textAlign: 'center', fontFamily: 'Montserrat', fontSize: 24, color: '#6B5B43'}}>{s.note}</div> : null}
    </AbsoluteFill>
  );
}
// source card: an index card with a date, a fact, one phrase circled in red and highlighted, and the outlet that reported it (our own words)
function SourceCard({s, fps}) {
  const f = useCurrentFrame();
  const k = spring({frame: f, fps, config: {damping: 13, stiffness: 150}});
  const at = Math.round(((s.cues || {}).mark ?? 0.8) * fps);
  const d = interpolate(f, [at, at + Math.round(0.6 * fps)], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const [pre, mark, post] = s.text.split('|');
  return (
    <AbsoluteFill style={{background: '#14171C'}}>
      {s.bg ? <Img src={staticFile(s.bg)} style={{position: 'absolute', width: W, height: H, objectFit: 'cover', filter: 'blur(22px) brightness(0.35)'}} /> : null}
      <div style={{position: 'absolute', left: 70, right: 70, top: 380, padding: '54px 56px', background: '#FBFAF6', borderRadius: 14, boxShadow: '0 30px 80px rgba(0,0,0,0.55)',
                   transform: `rotate(${-1.5 * (1 - k) - 1}deg) scale(${0.85 + 0.15 * k})`, opacity: Math.min(1, k * 1.6)}}>
        <div style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 30, letterSpacing: 4, color: '#8A8578'}}>{s.date}</div>
        <div style={{marginTop: 18, fontFamily: SERIF, fontSize: 66, lineHeight: 1.18, color: '#1B1B1B'}}>
          {pre}<span style={{position: 'relative', whiteSpace: 'nowrap', background: `linear-gradient(90deg, #FFE45C ${d * 100}%, transparent ${d * 100}%)`, padding: '0 6px'}}>{mark}
            <svg width="120%" height="170%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{position: 'absolute', left: '-10%', top: '-35%', overflow: 'visible'}}>
              <ellipse cx="50" cy="50" rx="48" ry="44" fill="none" stroke="#D7262E" strokeWidth="2.6" vectorEffect="non-scaling-stroke" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - d} /></svg></span>{post}</div>
        <div style={{marginTop: 30, fontFamily: 'Montserrat', fontWeight: 700, fontSize: 28, color: '#8A8578'}}>{s.outlet}</div>
      </div>
    </AbsoluteFill>
  );
}

// island (Bassel 12-16: "show an aerial view of the island and highlight the road"): a drawn island from OpenStreetMap paths
// (props: coast, road, runway[], quarry[]), the camera easing in; cues: road (the ring road draws itself on), mined (the mined
// interior fills in, hatched), runway; label / road_label / mined_label.
function Island({s, fps}) {
  const f = useCurrentFrame();
  const c = s.cues || {};
  const at = (k, d) => Math.round(((c[k] ?? d)) * fps);
  const ease = {...clamp, easing: Easing.inOut(Easing.cubic)};
  const k = interpolate(f, [0, Math.round(1.2 * fps)], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const z = (s.z0 ?? 0.82) + ((s.z1 ?? 1.0) - (s.z0 ?? 0.82)) * interpolate(f, [0, Math.round((s.dur || 6) * fps)], [0, 1], clamp);
  const rd = interpolate(f, [at('road', 1.0), at('road', 1.0) + Math.max(1, Math.round((s.road_s || 2.4) * fps))], [0, 1], ease);
  const mn = interpolate(f, [at('mined', 99), at('mined', 99) + Math.round(0.9 * fps)], [0, 1], ease);
  const rw = interpolate(f, [at('runway', 99), at('runway', 99) + 12], [0, 1], ease);
  const lab = (t, x, y, o, col = '#fff', size = 56) => t ? <div style={{position: 'absolute', left: x - 500, width: 1000, top: y, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900,
      fontSize: size, color: col, letterSpacing: 2, textShadow: '0 4px 18px rgba(0,0,0,0.75)', opacity: o, transform: `translateY(${(1 - o) * 16}px)`}}>{t}</div> : null;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, #1B6E8C 0%, #0E4762 55%, #072638 100%)'}}>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <pattern id="hatch" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="16" height="16" fill="#9C9486" /><rect width="6" height="16" fill="#7D766A" /></pattern>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <radialGradient id="reef" cx="50%" cy="50%" r="50%"><stop offset="80%" stopColor="#5FD0D6" stopOpacity="0" /><stop offset="100%" stopColor="#5FD0D6" stopOpacity="0.55" /></radialGradient>
        </defs>
        <g transform={`translate(540 ${s.cy ?? 820}) scale(${z * (0.92 + 0.08 * k)}) translate(-540 -800)`} opacity={k}>
          <path d={s.coast} fill="none" stroke="#7FE3E8" strokeWidth={34} strokeOpacity={0.35} strokeLinejoin="round" />
          <path d={s.coast} fill="#3E7D45" stroke="#F4E9C8" strokeWidth={7} strokeLinejoin="round" />
          {/* the mined plateau: the whole interior inside the coastal strip (about 80% of the island), hatched grey */}
          <g transform={`translate(${s.mx ?? 548} ${s.my ?? 792}) scale(${(s.ms ?? 0.78) * (0.9 + 0.1 * mn)}) translate(${-(s.mx ?? 570)} ${-(s.my ?? 785)})`} opacity={mn}>
            <path d={s.coast} fill="url(#hatch)" stroke="#E8E2D2" strokeWidth={5} strokeDasharray="14 10" /></g>
          {(s.runway || []).map((r, i) => <path key={i} d={r} fill="none" stroke="#D9D9D9" strokeWidth={16} strokeLinecap="butt" opacity={rw} />)}
          <path d={s.road} fill="none" stroke="#FFD23F" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - rd} filter="url(#glow)" />
        </g>
      </svg>
      {lab(s.label, 540, 300, k, '#fff', 64)}
      {lab(s.road_label, 540, s.road_label_y ?? 170, interpolate(f, [at('road', 1.0) + 20, at('road', 1.0) + 32], [0, 1], clamp), '#FFD23F', 54)}
      {lab(s.mined_label, 540, s.mined_label_y ?? 170, mn, '#E8E2D2', 54)}
      <div style={{position: 'absolute', right: 40, bottom: 330, fontFamily: 'Montserrat', fontSize: 20, color: 'rgba(255,255,255,0.55)'}}>{s.credit}</div>
    </AbsoluteFill>
  );
}
