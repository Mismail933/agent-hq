// Bassel 12-16 (his second reference, "How a Tiny Island Got Richer Than the USA"): the island itself is the stage. A real top-down
// satellite image (Sentinel-2 cloudless 2016, EOX, CC BY 4.0) with OpenStreetMap paths drawn on it in the image's own pixels, and a
// world stage on NASA Blue Marble (public domain). Graphics appear on their words: the ring road drawing on with a car driving round,
// phosphate spreading white over the plateau, the mined zone turning grey, icon badges, a ranking list, money rising/falling, a
// passport with a price, ships sailing from a pin. Every frame is a pure function of the frame number.
import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, Easing} from 'remotion';
import {Earth} from './Earth';

const W = 1080, H = 1920, CY = 800;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
const io = Easing.inOut(Easing.cubic);
const FONT = 'Montserrat';

// camera keys [[t (s), a, b, z], ...] -> eased [a, b, z] at time t
function camAt(keys, t) {
  if (!keys || !keys.length) return null;
  if (t <= keys[0][0]) return keys[0].slice(1);
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, ...p0] = keys[i], [t1, ...p1] = keys[i + 1];
    if (t <= t1) { const u = io((t - t0) / Math.max(0.001, t1 - t0)); return p0.map((v, j) => v + (p1[j] - v) * u); }
  }
  return keys[keys.length - 1].slice(1);
}
const pop = (f, fps, on) => spring({frame: f - Math.round(on * fps), fps, config: {damping: 11, stiffness: 190, mass: 0.6}});
const fadeIn = (f, fps, on, d = 0.35) => interpolate(f, [on * fps, (on + d) * fps], [0, 1], clamp);

function Label({text, sub, x, y, o, color = '#fff', size = 58, align = 'center'}) {
  if (!text) return null;
  return (
    <div style={{position: 'absolute', left: align === 'center' ? x - 500 : x, width: align === 'center' ? 1000 : 900, top: y, textAlign: align, opacity: o,
                 transform: `translateY(${(1 - o) * 18}px)`}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: size, color, lineHeight: 1.05, textShadow: '0 4px 18px rgba(0,0,0,0.8)'}}>{text}</div>
      {sub ? <div style={{fontFamily: FONT, fontWeight: 800, fontSize: Math.round(size * 0.62), color: '#FFD23F', marginTop: 6, textShadow: '0 3px 12px rgba(0,0,0,0.8)'}}>{sub}</div> : null}
    </div>
  );
}

function Badge({src, x, y, k, label, size = 132}) {
  return (
    <div style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, transform: `scale(${k})`}}>
      <div style={{width: size, height: size, borderRadius: size, background: 'rgba(255,255,255,0.94)', boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
                   display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Img src={staticFile(src)} style={{width: size * 0.66, height: size * 0.66}} />
      </div>
      {label ? <div style={{position: 'absolute', left: -150, width: size + 300, top: size + 8, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 36,
                            color: '#fff', textShadow: '0 3px 12px rgba(0,0,0,0.9)'}}>{label}</div> : null}
    </div>
  );
}

function Money({f, fps, on, dir = 'up', n = 9, src}) {
  const t0 = on * fps;
  if (f < t0) return null;
  return <>{Array.from({length: n}, (_, i) => {
    const d = f - t0 - i * 5;
    if (d < 0) return null;
    const x = 160 + ((i * 397) % 760), sway = Math.sin((d + i * 13) / 9) * 26;
    const y = dir === 'up' ? 1150 - d * 9 : 260 + d * 10;
    const o = interpolate(d, [0, 6, 50, 70], [0, 1, 1, 0], clamp);
    return <Img key={i} src={staticFile(src)} style={{position: 'absolute', left: x + sway, top: y, width: 120, height: 120, opacity: o,
                 transform: `rotate(${(dir === 'up' ? -1 : 1) * (10 + (i * 17) % 25)}deg)`, filter: dir === 'down' ? 'grayscale(0.6)' : 'none'}} />;
  })}</>;
}

function Rank({f, fps, r}) {
  const o = fadeIn(f, fps, r.on);
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: r.y ?? 1180, opacity: o, transform: `translateY(${(1 - o) * 40}px)`}}>
      <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 28, letterSpacing: 4, color: 'rgba(255,255,255,0.7)', marginBottom: 12}}>{r.title}</div>
      {r.rows.map((row, i) => {
        const at = (row.on ?? r.on + 0.25 * i) * fps;
        const p = interpolate(f, [at, at + 10], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', height: 74, borderBottom: '2px solid rgba(255,255,255,0.35)', opacity: p,
                               transform: `translateX(${(1 - p) * -60}px)`}}>
            <div style={{width: 70, fontFamily: FONT, fontWeight: 900, fontSize: 40, color: row.hi ? '#FFD23F' : '#fff'}}>{i + 1}</div>
            <div style={{flex: 1, fontFamily: FONT, fontWeight: 800, fontSize: 44, color: row.hi ? '#FFD23F' : '#fff'}}>{row.name}</div>
            {row.hi ? <div style={{width: 200 * p, height: 8, background: '#FFD23F', borderRadius: 4}} /> : null}
          </div>);
      })}
    </div>
  );
}

function Passport({f, fps, p}) {
  const k = pop(f, fps, p.on) * (p.off != null ? interpolate(f / fps, [p.off, p.off + 0.3], [1, 0], clamp) : 1);
  const pk = pop(f, fps, p.price_on ?? p.on + 0.6);
  return (
    <>
      {p.price ? <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 110,
                              color: '#5CFF7A', textShadow: '0 0 30px rgba(92,255,122,0.8), 0 6px 18px rgba(0,0,0,0.7)', transform: `scale(${pk})`}}>{p.price}</div> : null}
      <div style={{position: 'absolute', left: 540 - 190, top: 560, width: 380, height: 520, borderRadius: 26, background: 'linear-gradient(160deg, #23408E, #142A63)',
                   boxShadow: '0 30px 70px rgba(0,0,0,0.6)', transform: `scale(${k}) rotate(${-8 + 4 * k}deg)`, display: 'flex', flexDirection: 'column', alignItems: 'center',
                   paddingTop: 70, color: '#E9C766', fontFamily: 'Georgia, serif'}}>
        <div style={{fontSize: 46, letterSpacing: 6}}>PASSPORT</div>
        <svg width="150" height="150" viewBox="0 0 100 100" style={{marginTop: 40}}><circle cx="50" cy="50" r="40" fill="none" stroke="#E9C766" strokeWidth="4" />
          <path d="M50 18 L56 44 L82 50 L56 56 L50 82 L44 56 L18 50 L44 44 Z" fill="#E9C766" /></svg>
        <div style={{fontSize: 32, letterSpacing: 3, marginTop: 40, textAlign: 'center', lineHeight: 1.3}}>REPUBLIC<br />OF NAURU</div>
      </div>
    </>
  );
}

export function SatStage({s, fps}) {
  const f = useCurrentFrame();
  const t = f / fps;
  const L = s.layers || {};
  const B = 900 / (s.bbox[2] - s.bbox[0]);
  const [cx, cy, z] = camAt(s.cam, t) || [s.cx, s.cy, 1];
  const S = B * z, ox = 540 - cx * S, oy = CY - cy * S;
  const P = (x, y) => [ox + x * S, oy + y * S];
  const k0 = interpolate(f, [0, 8], [0, 1], clamp);
  // phosphate / mined: the plateau = the coast scaled toward the island's middle (the coastal strip and the ring road stay outside it)
  const mx = s.mx ?? s.cx + 30, my = s.my ?? s.cy + 12, ms = s.ms ?? 0.6;
  const plateau = (k) => `translate(${mx} ${my}) scale(${ms * k}) translate(${-mx} ${-my})`;
  const ph = L.phos ? interpolate(f, [L.phos.on * fps, (L.phos.on + 1.2) * fps], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)}) : 0;
  const gr = L.grey ? interpolate(f, [L.grey.on * fps, (L.grey.on + 0.9) * fps], [0, 1], {...clamp, easing: io}) : 0;
  const rd = L.road ? interpolate(f, [L.road.on * fps, (L.road.on + (L.road.dur || 2)) * fps], [0, 1], {...clamp, easing: io}) : 0;
  let car = null;
  if (L.car && t >= L.car.on) {
    const u = ((t - L.car.on) / (L.car.dur || 3)) % 1, pts = s.road_pts;
    const i = Math.min(pts.length - 2, Math.floor(u * (pts.length - 1)));
    const a = pts[i], b = pts[i + 1];
    const [X, Y] = P(a[0], a[1]);
    car = {X, Y, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI};
  }
  return (
    <AbsoluteFill style={{background: s.sea || '#27334B', opacity: k0}}>
      <Img src={staticFile(s.img)} style={{position: 'absolute', left: ox, top: oy, width: s.w * S, height: s.h * S,
           WebkitMaskImage: 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 62%, transparent 100%)', maskImage: 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 62%, transparent 100%)'}} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <filter id="blob" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="4" />
            <feDisplacementMap in="SourceGraphic" scale="26" /><feGaussianBlur stdDeviation="1.2" /></filter>
          <pattern id="sathatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="14" height="14" fill="#8F8A80" /><rect width="5" height="14" fill="#6E6A62" /></pattern>
          <filter id="satglow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        <g transform={`translate(${ox} ${oy}) scale(${S})`}>
          {ph > 0 ? <g transform={plateau(0.55 + 0.45 * ph)} opacity={Math.min(1, ph * 1.4) * (1 - gr)}><path d={s.coast} fill="#F4F1EA" fillOpacity={0.93} filter="url(#blob)" /></g> : null}
          {gr > 0 ? <g transform={plateau(1)} opacity={gr}><path d={s.coast} fill="url(#sathatch)" stroke="#EDE7D8" strokeWidth={2.5} strokeDasharray="10 7" vectorEffect="non-scaling-stroke" /></g> : null}
          {rd > 0 ? <path d={s.road} fill="none" stroke="#FFD23F" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"
                          pathLength={1} strokeDasharray="1" strokeDashoffset={1 - rd} filter="url(#satglow)" /> : null}
          {L.coast ? <path d={s.coast} fill="none" stroke="#fff" strokeWidth={5} vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray="1"
                           strokeDashoffset={1 - interpolate(f, [L.coast.on * fps, (L.coast.on + 1.2) * fps], [0, 1], {...clamp, easing: io})} /> : null}
        </g>
      </svg>
      {car ? <Img src={staticFile(s.emoji.car)} style={{position: 'absolute', left: car.X - 45, top: car.Y - 45, width: 90, height: 90,
                  transform: `rotate(${car.ang}deg) scaleY(${Math.abs(car.ang) > 90 ? -1 : 1})`, filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.6))'}} /> : null}
      {L.spot ? <AbsoluteFill style={{background: `radial-gradient(circle at 50% ${CY / 19.2}%, rgba(4,8,16,0) ${18 + 30 * z}%, rgba(4,8,16,${L.spot.a ?? 0.85}) ${40 + 40 * z}%)`,
                                      opacity: L.spot.off != null ? interpolate(t, [L.spot.off, L.spot.off + 0.5], [1, 0], clamp) : 1}} /> : null}
      {L.name ? (() => { const n = L.name, a = interpolate(t, [n.on, n.full], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
        const o = Math.min(1, a * 4) * (n.off != null ? interpolate(t, [n.off, n.off + 0.25], [1, 0], clamp) : 1);
        return <div style={{position: 'absolute', left: 0, right: 0, top: (n.y ?? 470) - a * 60, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 70 + 90 * a,
                            color: '#fff', opacity: o, textShadow: '0 6px 24px rgba(0,0,0,0.9)'}}>{n.text || 'Nauru'}</div>; })() : null}
      {L.lambo ? <LamboChief f={f} fps={fps} l={L.lambo} /> : null}
      {L.wreck ? <Wreck f={f} fps={fps} l={L.wreck} /> : null}
      {L.tag ? <PriceTag f={f} fps={fps} l={L.tag} emoji={s.emoji} /> : null}
      {L.pin ? (() => { const k = pop(f, fps, L.pin.on), [X, Y] = P(L.pin.x, L.pin.y); return (
        <div style={{position: 'absolute', left: X - 18, top: Y - 18, width: 36, height: 36, borderRadius: 18, background: '#E8202A', border: '5px solid #fff', transform: `scale(${k})`,
                     boxShadow: `0 0 0 ${8 + 6 * Math.abs(Math.sin(f / 8))}px rgba(232,32,42,0.3)`}} />); })() : null}
      {(L.icons || []).map((ic, i) => { const [X, Y] = ic.screen ? [ic.x, ic.y] : P(ic.x, ic.y);
        return <Badge key={i} src={s.emoji[ic.e]} x={X} y={Y} k={pop(f, fps, ic.on)} label={ic.label} size={ic.size || 132} />; })}
      {L.phos && L.phos.label ? <Label text={L.phos.label} sub={L.phos.sub} x={540} y={L.phos.y ?? 230} o={fadeIn(f, fps, L.phos.on + 0.3) * (1 - gr)} /> : null}
      {L.grey && L.grey.label ? <Label text={L.grey.label} sub={L.grey.sub} x={540} y={L.grey.y ?? 230} o={gr} color="#EDE7D8" /> : null}
      {L.road && L.road.label ? <Label text={L.road.label} sub={L.road.sub} x={540} y={L.road.y ?? 230} o={fadeIn(f, fps, L.road.on + 0.6)} color="#FFD23F" /> : null}
      {L.title ? <Label text={L.title.text} sub={L.title.sub} x={540} y={L.title.y ?? 230} o={fadeIn(f, fps, L.title.on ?? 0.1)} size={L.title.size || 64} /> : null}
      {L.rank ? <Rank f={f} fps={fps} r={L.rank} /> : null}
      {L.money ? <Money f={f} fps={fps} on={L.money.on} dir={L.money.dir} n={L.money.n} src={s.emoji[L.money.dir === 'down' ? 'wings' : 'cash']} /> : null}
      {L.passport ? <Passport f={f} fps={fps} p={L.passport} /> : null}
      <div style={{position: 'absolute', left: 40, right: 180, bottom: 300, fontFamily: FONT, fontSize: 17, color: 'rgba(255,255,255,0.5)'}}>{s.credit}</div>
    </AbsoluteFill>
  );
}

// world stage: an equirectangular crop (lon0..lon1, lat0..lat1) with cam keys [[t, lon, lat, pxPerDeg]]
export function WorldStage({s, fps}) {
  const f = useCurrentFrame();
  const t = f / fps;
  const g = s.geo;
  const ppd = g.w / (g.lon1 - g.lon0);
  const [clon, clat, z] = camAt(s.cam, t);
  const k = z / ppd;
  const P = (lon, lat) => [540 + (lon - clon) * z, CY - (lat - clat) * z];
  const [ix, iy] = P(g.lon0, g.lat0);
  const k0 = interpolate(f, [0, 8], [0, 1], clamp);
  const pin = s.pin;
  const [px, py] = pin ? P(pin.lon, pin.lat) : [0, 0];
  const pk = pin ? pop(f, fps, pin.on ?? 0.3) : 0;
  return (
    <AbsoluteFill style={{background: '#0B1E33', opacity: k0 * (s.out != null ? interpolate(t, [s.out, s.out + 0.3], [1, 0], clamp) : 1)}}>
      <Img src={staticFile(s.img)} style={{position: 'absolute', left: ix, top: iy, width: g.w * k, height: g.h * k, filter: 'saturate(0.9) brightness(0.92)'}} />
      {s.clouds ? <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <defs><filter id="wclouds" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency={0.006 / Math.sqrt(z / 11)} numOctaves="4" seed="7" />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 2.6 -1.35" /></filter></defs>
        <g transform={`translate(${540 - (clon - 160) * z * 0.9} ${CY + (clat) * z * 0.9})`}><rect x={-4000} y={-4000} width={8000} height={8000} filter="url(#wclouds)"
          opacity={(s.clouds.a ?? 0.45) * interpolate(z, [10, 40, 140], [1, 0.8, 0.0], clamp)} /></g></svg> : null}
      {s.clouds && s.clouds.dive != null ? (() => { const d = t - s.clouds.dive; if (d < 0 || d > 1.1) return null;
        return <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}><defs><filter id="wclouds2" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.004" numOctaves="4" seed="3" /><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 2.4 -1.0" /></filter></defs>
          <g transform={`translate(540 ${CY}) scale(${1 + d * 3.2}) translate(-540 ${-CY})`} opacity={interpolate(d, [0, 0.35, 0.75, 1.1], [0, 0.9, 0.7, 0])}>
          <rect x={-200} y={-200} width={1480} height={2320} filter="url(#wclouds2)" /></g></svg>; })() : null}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(11,30,51,0) 62%, rgba(11,30,51,0.85) 82%, #0B1E33 100%)'}} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        {(s.arcs || []).map((a, i) => {
          const [x2, y2] = P(a.to[0], a.to[1]);
          const mxp = (px + x2) / 2 + (y2 - py) * 0.25, myp = (py + y2) / 2 - Math.abs(x2 - px) * 0.25 - 40;
          const u = interpolate(f, [a.on * fps, (a.on + (a.dur || 1.6)) * fps], [0, 1], {...clamp, easing: io});
          if (u <= 0) return null;
          const pts = [];
          for (let n = 0; n <= 40; n++) { const v0 = u * n / 40, v = a.reverse ? 1 - v0 : v0; pts.push(`${(1 - v) * (1 - v) * px + 2 * (1 - v) * v * mxp + v * v * x2},${(1 - v) * (1 - v) * py + 2 * (1 - v) * v * myp + v * v * y2}`); }
          return <polyline key={i} points={pts.join(' ')} fill="none" stroke="#fff" strokeWidth={5} strokeDasharray="14 12" opacity={0.9} />;
        })}
      </svg>
      {(s.arcs || []).map((a, i) => {
        const [x2, y2] = P(a.to[0], a.to[1]);
        const mxp = (px + x2) / 2 + (y2 - py) * 0.25, myp = (py + y2) / 2 - Math.abs(x2 - px) * 0.25 - 40;
        const u = interpolate(f, [a.on * fps, (a.on + (a.dur || 1.6)) * fps], [0, 1], {...clamp, easing: io});
        if (u <= 0) return null;
        const uu = a.reverse ? 1 - u : u;   // reverse = the ship sails from `to` towards the pin
        const q = (p0, p1, p2) => (1 - uu) * (1 - uu) * p0 + 2 * (1 - uu) * uu * p1 + uu * uu * p2;
        const X = q(px, mxp, x2), Y = q(py, myp, y2);
        const lo = a.reverse ? fadeIn(f, fps, a.on) : fadeIn(f, fps, a.on + (a.dur || 1.6) - 0.2);
        return (
          <React.Fragment key={i}>
            {u < 1 ? <Img src={staticFile(s.emoji[a.icon || 'ship'])} style={{position: 'absolute', left: X - 48, top: Y - 48, width: 96, height: 96,
                       transform: `scaleX(${(x2 < px) !== !!a.reverse ? -1 : 1})`, filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.6))'}} /> : null}
            <div style={{position: 'absolute', left: x2 - 300, width: 600, top: y2 + (a.below === false ? -80 : 22), textAlign: 'center', fontFamily: FONT, fontWeight: 900,
                         fontSize: 44, color: '#fff', opacity: lo, textShadow: '0 3px 14px rgba(0,0,0,0.9)'}}>{a.name}</div>
            <div style={{position: 'absolute', left: x2 - 12, top: y2 - 12, width: 24, height: 24, borderRadius: 12, background: '#fff', opacity: lo}} />
          </React.Fragment>);
      })}
      {pin ? <>
        <div style={{position: 'absolute', left: px - 20, top: py - 20, width: 40, height: 40, borderRadius: 20, background: '#E8202A', border: '5px solid #fff',
                     transform: `scale(${pk})`, boxShadow: `0 0 0 ${10 + 8 * Math.abs(Math.sin(f / 8))}px rgba(232,32,42,0.3)`}} />
        {pin.label ? <div style={{position: 'absolute', left: px - 300, width: 600, top: py - 110, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 64,
                                  color: '#fff', opacity: Math.min(1, pk * 1.4), textShadow: '0 4px 18px rgba(0,0,0,0.85)'}}>{pin.label}</div> : null}
        {pin.arrow ? <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: Math.min(1, pk)}}>
          {pin.arrow === 'ul' ? <><path d={`M ${px - 150} ${py - 150} L ${px - 34} ${py - 34}`} stroke="#fff" strokeWidth={13} strokeLinecap="round" />
            <path d={`M ${px - 34} ${py - 34} l -8 -48 M ${px - 34} ${py - 34} l -48 -8`} stroke="#fff" strokeWidth={13} strokeLinecap="round" /></> : <>
          <path d={`M ${px - 170} ${py + 170} L ${px - 36} ${py + 36}`} stroke="#fff" strokeWidth={13} strokeLinecap="round" />
          <path d={`M ${px - 36} ${py + 36} l -8 48 M ${px - 36} ${py + 36} l -48 8`} stroke="#fff" strokeWidth={13} strokeLinecap="round" /></>}</svg> : null}
      </> : null}
      {s.money ? <Money f={f} fps={fps} on={s.money.on} dir={s.money.dir} n={s.money.n} src={s.emoji.cash} /> : null}
      {s.title ? <Label text={s.title.text} sub={s.title.sub} x={540} y={s.title.y ?? 230} o={fadeIn(f, fps, s.title.on ?? 0.1)} size={s.title.size || 64} /> : null}
      <div style={{position: 'absolute', left: 40, right: 180, bottom: 300, fontFamily: FONT, fontSize: 17, color: 'rgba(255,255,255,0.5)'}}>{s.credit || 'NASA Blue Marble'}</div>
    </AbsoluteFill>
  );
}

// Bassel 12-17: the opening = a globe that zooms onto Nauru (his 2nd reference), then the island as the stage.
// cam keys [[t, lon, lat, radius px]], radius eased on a log scale (a fall towards the Earth, not a linear crawl).
export function GlobeStage({s, fps}) {
  const f = useCurrentFrame();
  const t = f / fps;
  const keys = s.cam.map(([tt, lo, la, r]) => [tt, lo, la, Math.log(r)]);
  const [lon, lat, lr] = camAt(keys, t);
  const R = Math.exp(lr), CYg = s.cy ?? 860;
  const out = s.out ? interpolate(t, [s.out, s.out + 0.35], [1, 0], clamp) : 1;
  // Nauru on the globe (orthographic)
  const RAD = Math.PI / 180, p = s.pin;
  let pin = null;
  if (p) {
    const dl = (p.lon - lon) * RAD, la0 = lat * RAD, la1 = p.lat * RAD;
    const x = Math.cos(la1) * Math.sin(dl), y = Math.cos(la0) * Math.sin(la1) - Math.sin(la0) * Math.cos(la1) * Math.cos(dl);
    pin = {X: 540 + x * R, Y: CYg - y * R, k: pop(f, fps, p.on ?? 0.6)};
  }
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #0E1C33 0%, #03060C 75%)', opacity: out}}>
      {Array.from({length: 60}, (_, i) => <div key={i} style={{position: 'absolute', left: (i * 397) % 1080, top: (i * 769) % 1920, width: 3, height: 3, borderRadius: 2,
                                                             background: '#fff', opacity: 0.25 + ((i * 7) % 10) / 20}} />)}
      <Earth cam={[lon, lat, R]} cx={540} cy={CYg} W={1080} H={1920} k={0.5} dim={1.0} sat={1.05} tintA={0.03} />
      {R < 2600 ? <div style={{position: 'absolute', left: 540 - R, top: CYg - R, width: 2 * R, height: 2 * R, borderRadius: '50%',
                               boxShadow: `0 0 ${60}px ${18}px rgba(110,170,255,0.35), inset 0 0 40px rgba(140,190,255,0.35)`}} /> : null}
      {pin ? <>
        <div style={{position: 'absolute', left: pin.X - 20, top: pin.Y - 20, width: 40, height: 40, borderRadius: 20, background: '#E8202A', border: '5px solid #fff',
                     transform: `scale(${pin.k})`, boxShadow: `0 0 0 ${10 + 8 * Math.abs(Math.sin(f / 6))}px rgba(232,32,42,0.35)`}} />
        {p.label ? <div style={{position: 'absolute', left: pin.X - 300, width: 600, top: pin.Y - 120, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 70,
                                color: '#fff', opacity: Math.min(1, pin.k * 1.4), textShadow: '0 4px 18px rgba(0,0,0,0.9)'}}>{p.label}</div> : null}
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: Math.min(1, pin.k)}}>
          <path d={`M ${pin.X - 190} ${pin.Y + 190} L ${pin.X - 38} ${pin.Y + 38}`} stroke="#fff" strokeWidth={14} strokeLinecap="round" />
          <path d={`M ${pin.X - 38} ${pin.Y + 38} l -8 50 M ${pin.X - 38} ${pin.Y + 38} l -50 8`} stroke="#fff" strokeWidth={14} strokeLinecap="round" /></svg>
      </> : null}
      <div style={{position: 'absolute', left: 40, right: 180, bottom: 300, fontFamily: FONT, fontSize: 17, color: 'rgba(255,255,255,0.5)'}}>{s.credit || 'NASA Blue Marble'}</div>
    </AbsoluteFill>
  );
}

// a flat cartoon Lamborghini (wedge, side view) and the police chief bouncing beside it; on `squeeze` he tries to get in and doesn't fit
function LamboChief({f, fps, l}) {
  const t = f / fps;
  const k = pop(f, fps, l.on);
  const sq = l.squeeze != null ? t - l.squeeze : -1;
  const x0 = l.x ?? 540, y0 = l.y ?? 900;
  const hop = Math.abs(Math.sin((t - l.on) * Math.PI * 2.2)) * 34;
  // squeeze: he steps to the door (0-0.35 s), pushes in (car squashes, 0.35-0.9), pops back out (0.9-1.2)
  const step = sq < 0 ? 0 : interpolate(sq, [0, 0.35, 0.9, 1.2], [0, 1, 1, 0.25], {...clamp, easing: io});
  const push = sq < 0 ? 0 : interpolate(sq, [0.35, 0.6, 0.85, 1.0], [0, 1, 1, 0], clamp);
  const carSq = 1 - 0.1 * push + 0.04 * Math.sin(push * 20);
  const cx = x0 + 60, chiefX = x0 - 260 + step * 170, chiefY = y0 - (sq < 0 ? hop : 0) - push * 40;
  // Bassel's prompt 12-17: he WADDLES to the car (sway side to side while stepping) and pops back out with a cheeky grin
  const walking = sq >= 0 && sq < 0.4;
  const waddle = walking ? Math.sin(sq * Math.PI * 10) * 9 : 0;
  const waddleY = walking ? -Math.abs(Math.sin(sq * Math.PI * 10)) * 18 : 0;
  const grin = 0;
  const mad = sq < 0 ? 0 : interpolate(sq, [0.6, 0.9], [0, 1], clamp);   // Bassel 12:54: ANGRY when he doesn't fit
  const stomp = mad > 0 ? Math.abs(Math.sin(sq * Math.PI * 6)) * 14 * mad : 0;
  const tb = l.too_big != null ? pop(f, fps, l.too_big) : 0;
  return (
    <>
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${k * (l.scale ?? 1.25)})`, transformOrigin: `${x0}px ${y0}px`}}>
      <div style={{position: 'absolute', left: x0 - 340, top: y0 + 40, width: 680, height: 60, borderRadius: '50%', background: 'rgba(0,0,0,0.35)', filter: 'blur(8px)'}} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <g transform={`translate(${cx} ${y0 + 80}) scale(1 ${carSq}) translate(0 -80)`}>
          <path d="M -250 40 L -235 -5 L -60 -40 L 40 -75 L 150 -70 L 250 -10 L 262 40 Z" fill="#FFC21A" stroke="#1B1B1B" strokeWidth={8} strokeLinejoin="round" />
          <path d="M -40 -38 L 45 -68 L 140 -64 L 150 -32 Z" fill="#2B3A4A" stroke="#1B1B1B" strokeWidth={6} strokeLinejoin="round" />
          <path d="M -230 18 L 250 18" stroke="#C78F00" strokeWidth={6} />
          <rect x={-255} y={30} width={520} height={16} rx={6} fill="#1B1B1B" />
          {[-150, 160].map(w => <g key={w}><circle cx={w} cy={45} r={46} fill="#1B1B1B" /><circle cx={w} cy={45} r={22} fill="#C9CED6" /></g>)}
          <circle cx={240} cy={0} r={9} fill="#fff" />
        </g>
        <g transform={`translate(${chiefX} ${chiefY + waddleY - stomp}) rotate(${waddle} 0 90)`}>
          <ellipse cx={0} cy={-60} rx={92} ry={110} fill="#1F3A8A" stroke="#111" strokeWidth={7} />
          <circle cx={0} cy={-70} r={10} fill="#E9C766" /><circle cx={0} cy={-30} r={8} fill="#E9C766" />
          <rect x={-60} y={34} width={40} height={60} rx={10} fill="#16224F" stroke="#111" strokeWidth={6} />
          <rect x={20} y={34} width={40} height={60} rx={10} fill="#16224F" stroke="#111" strokeWidth={6} />
          <path d={`M -88 -100 Q -140 ${-60 - push * 40} -130 ${-10 - push * 30}`} stroke="#1F3A8A" strokeWidth={30} fill="none" strokeLinecap="round" />
          <path d={`M 88 -100 Q 140 ${-80 + push * 20} ${150 + push * 30} ${-40 + push * 10}`} stroke="#1F3A8A" strokeWidth={30} fill="none" strokeLinecap="round" />
          <circle cx={0} cy={-205} r={66} fill={mad > 0 ? `rgb(${183 + 50 * mad},${123 - 60 * mad},${82 - 40 * mad})` : "#B77B52"} stroke="#111" strokeWidth={7} />
          <path d="M -30 -180 Q 0 -168 30 -180" stroke="#2A1A10" strokeWidth={12} strokeLinecap="round" fill="none" opacity={1 - mad} />
          {grin > 0 ? <g opacity={grin}><path d="M -40 -186 Q 0 -138 40 -186 Z" fill="#5A1A14" stroke="#111" strokeWidth={6} strokeLinejoin="round" />
            <path d="M -32 -184 L 32 -184 L 28 -174 L -28 -174 Z" fill="#fff" />
            <path d="M -36 -232 Q -22 -240 -8 -232 M 8 -232 Q 22 -240 36 -232" stroke="#111" strokeWidth={6} fill="none" strokeLinecap="round" /></g> : null}
          <circle cx={-22} cy={-215} r={8} fill="#111" /><circle cx={22} cy={-215} r={8} fill="#111" />
          {mad > 0 ? <g opacity={mad}>
            <path d="M -42 -240 L -8 -226 M 42 -240 L 8 -226" stroke="#111" strokeWidth={9} strokeLinecap="round" />
            <path d="M -30 -168 Q 0 -190 30 -168" stroke="#111" strokeWidth={9} fill="none" strokeLinecap="round" />
            {[-1, 1].map(d => <g key={d} opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 3 + d))}>
              <circle cx={d * 95} cy={-265 - (f % 12) * 3} r={16 + (f % 12)} fill="#EEE" />
              <circle cx={d * 112} cy={-295 - (f % 12) * 3} r={11 + (f % 12) * 0.6} fill="#EEE" /></g>)}
          </g> : null}
          <path d="M -78 -250 L 78 -250 L 64 -300 L -64 -300 Z" fill="#16224F" stroke="#111" strokeWidth={7} strokeLinejoin="round" />
          <rect x={-86} y={-258} width={172} height={18} rx={8} fill="#111" />
          <circle cx={0} cy={-280} r={11} fill="#E9C766" />
        </g>
      </svg>
    </div>
      {l.label ? <Label text={l.label} sub={l.sub} x={540} y={l.label_y ?? 240} o={fadeIn(f, fps, l.on + 0.1) * (1 - Math.min(1, tb * 1.5))} size={86} /> : null}
      {tb > 0 ? <div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 150, color: '#FF4D4D',
                             transform: `scale(${tb}) rotate(-4deg)`, textShadow: '0 6px 20px rgba(0,0,0,0.85)'}}>TOO BIG?!</div> : null}
    </>
  );
}

// Bassel 12:54: "an animation of a Ferrari and you break it apart, show it abandoned" instead of a random photo.
// A red sports car drives in and parks; on `on` it rusts, a wheel rolls off, the door drops, it sags, weeds grow.
function Wreck({f, fps, l}) {
  const t = f / fps;
  const x0 = l.x ?? 540, y0 = l.y ?? 1000;
  const inn = interpolate(t, [l.drive ?? 0, (l.drive ?? 0) + 1.0], [-900, 0], {...clamp, easing: Easing.out(Easing.cubic)});
  const r = interpolate(t, [l.on, l.on + 1.4], [0, 1], {...clamp, easing: io});          // rust + break
  const lerp = (a, b) => a + (b - a) * r;
  const body = `rgb(${lerp(214, 138)},${lerp(30, 78)},${lerp(36, 40)})`;
  const wheelOff = interpolate(t, [l.on + 0.3, l.on + 1.3], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const door = interpolate(t, [l.on + 0.6, l.on + 1.1], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const sag = r * 10;
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      <ellipse cx={x0 + inn} cy={y0 + 96} rx={300} ry={26} fill="rgba(0,0,0,0.35)" />
      <g transform={`translate(${x0 + inn} ${y0}) rotate(${sag * 0.5})`}>
        <path d="M -250 40 L -235 -5 L -60 -40 L 40 -75 L 150 -70 L 250 -10 L 262 40 Z" fill={body} stroke="#1B1B1B" strokeWidth={8} strokeLinejoin="round" />
        {r > 0 ? <g opacity={r}>{[[-170, 10, 26], [-40, -10, 18], [90, 0, 30], [200, 10, 16], [10, 22, 14]].map(([x, y, rr], i) =>
          <ellipse key={i} cx={x} cy={y} rx={rr * 1.4} ry={rr} fill="#5A2E14" opacity={0.75} />)}</g> : null}
        <path d="M -40 -38 L 45 -68 L 140 -64 L 150 -32 Z" fill={r > 0.5 ? '#3A3F44' : '#2B3A4A'} stroke="#1B1B1B" strokeWidth={6} strokeLinejoin="round" />
        {r > 0.5 ? <path d="M 20 -60 L 50 -40 L 80 -58 M 50 -40 L 60 -36" stroke="#DDE" strokeWidth={4} fill="none" /> : null}
        <g transform={`translate(${-20} ${door * 130}) rotate(${door * 35} -20 0)`}><path d="M -90 -30 L 30 -50 L 40 15 L -90 15 Z" fill={body} stroke="#1B1B1B" strokeWidth={6} /></g>
        <rect x={-255} y={30} width={520} height={16} rx={6} fill="#1B1B1B" />
        <g transform={`translate(${-150 - wheelOff * 380} ${45 + wheelOff * 30}) rotate(${-wheelOff * 540})`}><circle r={46} fill="#1B1B1B" /><circle r={22} fill="#C9CED6" /><rect x={-4} y={-22} width={8} height={44} fill="#888" /></g>
        <g transform={`translate(160 ${45 + sag})`}><circle r={46} fill="#1B1B1B" /><circle r={22} fill="#C9CED6" /></g>
        {r > 0.6 ? [[-230, 46], [-120, 52], [60, 50], [230, 48]].map(([x, y], i) =>
          <path key={i} d={`M ${x} ${y} q -8 ${-40 * (r - 0.6) * 2.5} -18 ${-60 * (r - 0.6) * 2.5} M ${x} ${y} q 6 ${-35 * (r - 0.6) * 2.5} 16 ${-50 * (r - 0.6) * 2.5}`} stroke="#3E8E3A" strokeWidth={7} fill="none" strokeLinecap="round" />) : null}
      </g>
    </svg>
  );
}

// a price tag swinging on a string over the island + money flowing in (citizenship for sale, to help the economy)
function PriceTag({f, fps, l, emoji}) {
  const t = f / fps;
  const k = pop(f, fps, l.on);
  const sw = Math.sin((t - l.on) * 3.2) * 9 * Math.exp(-(t - l.on) * 0.6);
  return (
    <>
      <div style={{position: 'absolute', left: 540 - 290, top: l.y ?? 560, width: 580, transform: `scale(${k}) rotate(${sw}deg)`, transformOrigin: '50% -120px'}}>
        <svg width={580} height={360} viewBox="0 0 580 360" style={{overflow: 'visible'}}>
          <path d="M 290 -120 L 120 40" stroke="#E9D9B0" strokeWidth={6} />
          <path d="M 40 70 L 120 10 L 560 10 L 560 330 L 120 330 L 40 270 Z" fill="#FFF4D6" stroke="#2A2A2A" strokeWidth={8} strokeLinejoin="round" />
          <circle cx={110} cy={170} r={22} fill="#2A2A2A" />
          <text x={340} y={120} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#2A2A2A" letterSpacing={3}>CITIZENSHIP</text>
          <text x={340} y={250} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={86} fill="#1E9E4A">{l.price || '$105,000'}</text>
        </svg>
      </div>
      {l.money_on != null ? <Money f={f} fps={fps} on={l.money_on} dir="up" n={10} src={emoji.cash} /> : null}
      {l.label ? <Label text={l.label} sub={l.sub} x={540} y={l.label_y ?? 220} o={fadeIn(f, fps, l.label_on ?? l.on)} size={72} /> : null}
    </>
  );
}
