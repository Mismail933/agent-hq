// Bassel 12-16 (his second reference, "How a Tiny Island Got Richer Than the USA"): the island itself is the stage. A real top-down
// satellite image (Sentinel-2 cloudless 2016, EOX, CC BY 4.0) with OpenStreetMap paths drawn on it in the image's own pixels, and a
// world stage on NASA Blue Marble (public domain). Graphics appear on their words: the ring road drawing on with a car driving round,
// phosphate spreading white over the plateau, the mined zone turning grey, icon badges, a ranking list, money rising/falling, a
// passport with a price, ships sailing from a pin. Every frame is a pure function of the frame number.
import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, Easing} from 'remotion';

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
  const k = pop(f, fps, p.on);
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
    <AbsoluteFill style={{background: '#0B1E33', opacity: k0}}>
      <Img src={staticFile(s.img)} style={{position: 'absolute', left: ix, top: iy, width: g.w * k, height: g.h * k, filter: 'saturate(0.9) brightness(0.92)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(11,30,51,0) 62%, rgba(11,30,51,0.85) 82%, #0B1E33 100%)'}} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        {(s.arcs || []).map((a, i) => {
          const [x2, y2] = P(a.to[0], a.to[1]);
          const mxp = (px + x2) / 2 + (y2 - py) * 0.25, myp = (py + y2) / 2 - Math.abs(x2 - px) * 0.25 - 40;
          const u = interpolate(f, [a.on * fps, (a.on + (a.dur || 1.6)) * fps], [0, 1], {...clamp, easing: io});
          if (u <= 0) return null;
          const pts = [];
          for (let n = 0; n <= 40; n++) { const v = u * n / 40; pts.push(`${(1 - v) * (1 - v) * px + 2 * (1 - v) * v * mxp + v * v * x2},${(1 - v) * (1 - v) * py + 2 * (1 - v) * v * myp + v * v * y2}`); }
          return <polyline key={i} points={pts.join(' ')} fill="none" stroke="#fff" strokeWidth={5} strokeDasharray="14 12" opacity={0.9} />;
        })}
      </svg>
      {(s.arcs || []).map((a, i) => {
        const [x2, y2] = P(a.to[0], a.to[1]);
        const mxp = (px + x2) / 2 + (y2 - py) * 0.25, myp = (py + y2) / 2 - Math.abs(x2 - px) * 0.25 - 40;
        const u = interpolate(f, [a.on * fps, (a.on + (a.dur || 1.6)) * fps], [0, 1], {...clamp, easing: io});
        if (u <= 0) return null;
        const q = (p0, p1, p2) => (1 - u) * (1 - u) * p0 + 2 * (1 - u) * u * p1 + u * u * p2;
        const X = q(px, mxp, x2), Y = q(py, myp, y2);
        const lo = fadeIn(f, fps, a.on + (a.dur || 1.6) - 0.2);
        return (
          <React.Fragment key={i}>
            {u < 1 ? <Img src={staticFile(s.emoji[a.icon || 'ship'])} style={{position: 'absolute', left: X - 48, top: Y - 48, width: 96, height: 96,
                       transform: `scaleX(${x2 < px ? -1 : 1})`, filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.6))'}} /> : null}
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
          <path d={`M ${px - 170} ${py + 170} L ${px - 36} ${py + 36}`} stroke="#fff" strokeWidth={13} strokeLinecap="round" />
          <path d={`M ${px - 36} ${py + 36} l -8 48 M ${px - 36} ${py + 36} l -48 8`} stroke="#fff" strokeWidth={13} strokeLinecap="round" /></svg> : null}
      </> : null}
      {s.money ? <Money f={f} fps={fps} on={s.money.on} dir={s.money.dir} n={s.money.n} src={s.emoji.cash} /> : null}
      {s.title ? <Label text={s.title.text} sub={s.title.sub} x={540} y={s.title.y ?? 230} o={fadeIn(f, fps, s.title.on ?? 0.1)} size={s.title.size || 64} /> : null}
      <div style={{position: 'absolute', left: 40, right: 180, bottom: 300, fontFamily: FONT, fontSize: 17, color: 'rgba(255,255,255,0.5)'}}>{s.credit || 'NASA Blue Marble'}</div>
    </AbsoluteFill>
  );
}
