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
// an outline made of shadows: -webkit-text-stroke drew the font's overlapping contours as lines inside B and G (Bassel 20:53)
const ring = (w, c = '#111') => Array.from({length: 24}, (_, i) => { const a = i * Math.PI / 12; return `${(w * Math.cos(a)).toFixed(1)}px ${(w * Math.sin(a)).toFixed(1)}px 0 ${c}`; }).join(', ');

// camera keys [[t (s), a, b, z], ...] -> eased [a, b, z] at time t
const EASE = {in: Easing.in(Easing.cubic), out: Easing.out(Easing.cubic), linear: (u) => u};
function camAt(keys, t, ease) {
  if (!keys || !keys.length) return null;
  if (t <= keys[0][0]) return keys[0].slice(1);
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, ...p0] = keys[i], [t1, ...p1] = keys[i + 1];
    if (t <= t1) { const u = (EASE[ease] || io)(Math.max(0, Math.min(1, (t - t0) / Math.max(0.001, t1 - t0)))); return p0.map((v, j) => v + (p1[j] - v) * u); }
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
  const o = fadeIn(f, fps, r.on), go = r.out != null ? interpolate(f / fps, [r.out, r.out + 0.45], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)}) : 0;
  return (     // r.out: slides off to the left (Bassel 16:20: change the graphics on the map, no cut)
    <div style={{position: 'absolute', left: 70, right: 70, top: r.y ?? 1180, opacity: o * (1 - go), transform: `translate(${-go * 1100}px, ${(1 - o) * 40}px)`}}>
      <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 28, letterSpacing: 4, color: 'rgba(255,255,255,0.7)', marginBottom: 12}}>{r.title}</div>
      {r.rows.map((row, i) => {
        const at = (row.on ?? r.on + 0.25 * i) * fps;
        const p = interpolate(f, [at, at + 10], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', height: 74, borderBottom: '2px solid rgba(255,255,255,0.35)', opacity: p,
                               transform: `translateX(${(1 - p) * -60}px)`}}>
            <div style={{width: 70, fontFamily: FONT, fontWeight: 900, fontSize: 40, color: row.hi ? '#FFD23F' : '#fff'}}>{i + 1}</div>
            <div style={{flex: 1, fontFamily: FONT, fontWeight: 800, fontSize: 44, color: row.hi ? '#FFD23F' : '#fff'}}>{row.name}</div>
            {row.value ? <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 44, color: row.hi ? '#5CFF7A' : '#fff', textShadow: row.hi ? '0 0 18px rgba(92,255,122,0.6)' : 'none',
                                      transform: `scale(${row.value_on != null ? pop(f, fps, row.value_on) : 1})`}}>{row.value}</div>
                       : row.hi ? <div style={{width: 200 * p, height: 8, background: '#FFD23F', borderRadius: 4}} /> : null}
          </div>);
      })}
    </div>
  );
}

function Passport({f, fps, p}) {
  const k = pop(f, fps, p.on) * (p.off != null ? interpolate(f / fps, [p.off, p.off + 0.3], [1, 0], clamp) : 1);
  const pk = pop(f, fps, p.price_on ?? p.on + 0.6) * (p.off != null ? interpolate(f / fps, [p.off, p.off + 0.3], [1, 0], clamp) : 1);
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
  const ck = s.cam ? s.cam.map(([tt, x, y, zz]) => [tt, x, y, Math.log(zz)]) : null;
  const [cx, cy, lz] = camAt(ck, t, s.ease) || [s.cx, s.cy, 0];
  const z = Math.exp(lz);
  const S = B * z, ox = 540 - cx * S, oy = CY - cy * S;
  // s.turn [[t, deg]]: the map turns a little (Bassel 17:34: "turn it a bit without changing the zoom" on each new animation)
  const rot = s.turn ? camAt(s.turn, t, 'io')[0] : 0, ra = rot * Math.PI / 180, rc = Math.cos(ra), rs = Math.sin(ra);
  const P = (x, y) => { const X = ox + x * S - 540, Y = oy + y * S - CY; return [540 + X * rc - Y * rs, CY + X * rs + Y * rc]; };
  const ref = s.look === 'ref';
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
    <AbsoluteFill style={{background: ref ? '#2B5596' : (s.sea || '#27334B'), opacity: k0}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `rotate(${rot}deg)`, transformOrigin: `540px ${CY}px`}}>
      {ref && s.sea_img ? <Img src={staticFile(s.sea_img)} style={{position: 'absolute', left: 540 - 1500 * z, top: CY - 2100 * z, width: 3000 * z, height: 4200 * z}} /> : null}
      <Img src={staticFile(s.img)} style={{position: 'absolute', left: ox, top: oy, width: s.w * S, height: s.h * S,
           WebkitMaskImage: `radial-gradient(ellipse 50% 50% at 50% 50%, #000 ${ref ? 80 : 62}%, transparent 100%)`, maskImage: `radial-gradient(ellipse 50% 50% at 50% 50%, #000 ${ref ? 80 : 62}%, transparent 100%)`}} />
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
      </svg></div>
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
      {(L.titles || []).map((ti, i) => <Label key={'ti' + i} text={ti.text} sub={ti.sub} x={540} y={ti.y ?? 230} size={ti.size || 64}
        o={fadeIn(f, fps, ti.on ?? 0.1) * (ti.out != null ? 1 - fadeIn(f, fps, ti.out) : 1)} />)}
      {L.rank ? <Rank f={f} fps={fps} r={L.rank} /> : null}
      {L.money ? <Money f={f} fps={fps} on={L.money.on} dir={L.money.dir} n={L.money.n} src={s.emoji[L.money.dir === 'down' ? 'wings' : 'cash']} /> : null}
      {L.passport ? <Passport f={f} fps={fps} p={L.passport} /> : null}
      {L.mining ? <Mining f={f} fps={fps} l={L.mining} /> : null}
      {L.camp ? <Camp f={f} fps={fps} l={L.camp} P={P} S={S} /> : null}
      <div style={{display: s.show_credit ? 'block' : 'none', position: 'absolute', left: 40, right: 180, bottom: 300, fontFamily: FONT, fontSize: 17, color: 'rgba(255,255,255,0.5)'}}>{s.credit}</div>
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
      <div style={{display: s.show_credit ? 'block' : 'none', position: 'absolute', left: 40, right: 180, bottom: 300, fontFamily: FONT, fontSize: 17, color: 'rgba(255,255,255,0.5)'}}>{s.credit || 'NASA Blue Marble'}</div>
    </AbsoluteFill>
  );
}

// Bassel 12-17: the opening = a globe that zooms onto Nauru (his 2nd reference), then the island as the stage.
// cam keys [[t, lon, lat, radius px]], radius eased on a log scale (a fall towards the Earth, not a linear crawl).
export function GlobeStage({s, fps}) {
  const f = useCurrentFrame();
  const t = f / fps;
  const keys = s.cam.map(([tt, lo, la, r]) => [tt, lo, la, Math.log(r)]);
  let [lon, lat, lr] = camAt(keys, t, s.ease);
  if (s.pan) [lon, lat] = camAt(s.pan, t);                                            // centre on the target early (eased)
  if (s.zoom) [lr] = camAt(s.zoom.map(([tt, r]) => [tt, Math.log(r)]), t, s.ease);     // one continuous zoom (log space)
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
      {s.clouds !== false && R < 6000 ? <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <defs><clipPath id="gdisc"><circle cx={540} cy={CYg} r={R} /></clipPath>
          <filter id="gcl" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency={0.9 / R * 4.2} numOctaves="5" seed="11" />
            <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 3.0 -1.55" /></filter>
          <radialGradient id="gshade" cx="0.38" cy="0.35" r="0.75"><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.55" /></radialGradient></defs>
        <g clipPath="url(#gdisc)"><rect x={540 - R - (lon - 130) * R / 60} y={CYg - R + lat * R / 60} width={2 * R + 4 * R} height={2 * R} filter="url(#gcl)" opacity={0.75} />
          <circle cx={540} cy={CYg} r={R} fill="url(#gshade)" /></g></svg> : null}
      {pin ? <>
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
          <g transform={`translate(${pin.X} ${pin.Y}) scale(${pin.k})`}>
            <ellipse cx={0} cy={4} rx={16} ry={6} fill="rgba(0,0,0,0.45)" />
            <path d="M 0 0 C -10 -22 -38 -44 -38 -72 A 38 38 0 1 1 38 -72 C 38 -44 10 -22 0 0 Z" fill="#E3202B" stroke="#7A0E14" strokeWidth={4} />
            <circle cx={0} cy={-72} r={15} fill="#7A0E14" />
            <path d="M -22 -92 A 26 26 0 0 1 10 -100" stroke="#FF8A8F" strokeWidth={6} fill="none" strokeLinecap="round" />
          </g>
          {p.arrow !== false ? (() => { const a = interpolate(t, [(p.arrow_on ?? p.on ?? 0.6), (p.arrow_on ?? p.on ?? 0.6) + 0.35], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
            const x1 = pin.X - 300, y1 = pin.Y + 250, x2 = pin.X - 46, y2 = pin.Y + 30;
            const d = `M ${x1} ${y1} Q ${x1 + 190} ${y1 - 10} ${x2} ${y2}`;
            return a > 0 ? <g opacity={Math.min(1, a * 2)}>
              <path d={d} stroke="rgba(0,0,0,0.35)" strokeWidth={30} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${a} 1`} transform="translate(4 6)" />
              <path d={d} stroke="#fff" strokeWidth={24} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${a} 1`} />
              {(() => { const hk = interpolate(a, [0.86, 1], [0, 1], clamp); if (hk <= 0) return null;      // head along the curve's end tangent
                const ux = x2 - (x1 + 190), uy = y2 - (y1 - 10), n = Math.hypot(ux, uy), dx = ux / n, dy = uy / n, L = 58 * hk;
                const wing = (sg) => { const c = Math.cos(sg * 0.5), sn = Math.sin(sg * 0.5); return [x2 - L * (dx * c - dy * sn), y2 - L * (dy * c + dx * sn)]; };
                const [ax, ay] = wing(1), [bx, by] = wing(-1);
                return <><path d={`M ${ax} ${ay} L ${x2} ${y2} L ${bx} ${by}`} stroke="rgba(0,0,0,0.35)" strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" transform="translate(4 6)" />
                  <path d={`M ${ax} ${ay} L ${x2} ${y2} L ${bx} ${by}`} stroke="#fff" strokeWidth={24} fill="none" strokeLinecap="round" strokeLinejoin="round" /></>; })()}</g> : null; })() : null}
        </svg>
        {p.label ? <div style={{position: 'absolute', left: pin.X - 300, width: 600, top: pin.Y - 200, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 74,
                                color: '#fff', opacity: Math.min(1, pin.k * 1.4), textShadow: `${ring(3)}, 0 5px 0 #111, 0 6px 18px rgba(0,0,0,0.9)`}}>{p.label}</div> : null}
      </> : null}
      {s.blur != null && t > s.blur ? <AbsoluteFill style={{background: `radial-gradient(circle at 50% ${CYg / 19.2}%, rgba(255,255,255,0) 20%, rgba(220,235,255,${interpolate(t, [s.blur, (s.out ?? s.blur + 0.4)], [0, 0.85], clamp)}) 85%)`}} /> : null}
      <div style={{display: s.show_credit ? 'block' : 'none', position: 'absolute', left: 40, right: 180, bottom: 300, fontFamily: FONT, fontSize: 17, color: 'rgba(255,255,255,0.5)'}}>{s.credit || 'NASA Blue Marble'}</div>
    </AbsoluteFill>
  );
}

// ---- v6 cartoon (Bassel 12-17 13:24: "use the animation from the GIF"): a chubby outlined police chief with cel shading and a
// detailed supercar side view, used by the opening (yellow) and the abandoned-car ending (red, rusting and falling apart).
const INK = '#14161C';
function Supercar({color = '#FFC414', dark = '#C98A00', light = '#FFE27A', rust = 0, door = 0, wheelOff = 0, flat = 0, spin = 0, crack = 0, id = 'a'}) {
  const mix = (a, b) => { const p = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b);
    return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * rust)).join(',')})`; };
  const c = mix(color, '#8A4E2A'), cd = mix(dark, '#5A3018'), cl = mix(light, '#A8693E');
  const Wheel = ({x, off = 0, fl = 0}) => (
    <g transform={`translate(${x - off * 420} ${-58 + fl * 14 + off * 20}) rotate(${spin - off * 620})`}>
      <ellipse rx={60} ry={60 - fl * 12} fill={INK} />
      <circle r={41} fill="#3B4048" stroke="#9AA1AA" strokeWidth={5} />
      {[0, 72, 144, 216, 288].map(a => <path key={a} d="M 0 0 L 0 -36" transform={`rotate(${a})`} stroke="#C9CED6" strokeWidth={9} strokeLinecap="round" />)}
      <path d="M -26 -26 A 37 37 0 0 1 10 -36" stroke="#D7262E" strokeWidth={9} fill="none" strokeLinecap="round" />
      <circle r={9} fill="#C9CED6" stroke={INK} strokeWidth={3} />
    </g>);
  return (
    <g>
      <defs><linearGradient id={`body-${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={cl} /><stop offset="0.45" stopColor={c} /><stop offset="1" stopColor={cd} /></linearGradient></defs>
      <ellipse cx={0} cy={4} rx={340} ry={22} fill="rgba(0,0,0,0.35)" />
      {/* body */}
      <path d="M -318 -52 L -320 -96 L -280 -118 L -170 -136 L -70 -178 L 20 -184 L 90 -164 L 190 -124 L 300 -96 L 330 -78 L 326 -52 L 290 -40 L -290 -40 Z"
            fill={`url(#body-${id})`} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M -270 -112 L -170 -128 L -70 -170 L 20 -176" stroke={cl} strokeWidth={6} fill="none" opacity={0.8} strokeLinecap="round" />
      {/* windows */}
      <path d="M -150 -132 L -62 -168 L 18 -172 L 84 -158 L 150 -126 Z" fill={crack > 0 ? '#2A3038' : '#1E2A3A'} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -120 -136 L -66 -160 L -20 -162" stroke="#7FA6C9" strokeWidth={7} fill="none" opacity={0.7 * (1 - crack)} strokeLinecap="round" />
      {crack > 0 ? <path d="M 10 -160 L -10 -140 L 20 -132 L 0 -150 L 40 -146 M -10 -140 L -40 -134" stroke="#DCE3EA" strokeWidth={4} fill="none" opacity={crack} /> : null}
      {/* side intake + door line + sill */}
      <path d="M -228 -108 L -128 -118 L -170 -62 Z" fill={INK} />
      <g transform={`translate(${door * -30} ${door * 120}) rotate(${door * 38} -60 -60)`}>
        <path d="M -120 -122 L 140 -122 L 160 -60 L -110 -56 Z" fill="none" stroke={door > 0 ? INK : cd} strokeWidth={door > 0 ? 7 : 5} />
        {door > 0 ? <path d="M -120 -122 L 140 -122 L 160 -60 L -110 -56 Z" fill={c} stroke={INK} strokeWidth={7} /> : null}
      </g>
      {door > 0 ? <path d="M -120 -122 L 140 -122 L 160 -60 L -110 -56 Z" fill="#20242B" opacity={Math.min(1, door * 3)} /> : null}
      <path d="M -290 -42 L 296 -42 L 286 -30 L -280 -30 Z" fill={INK} />
      <path d="M 300 -88 L 326 -80" stroke="#FFF6C8" strokeWidth={8} strokeLinecap="round" opacity={1 - rust} />
      <path d="M -316 -90 L -300 -84" stroke="#E0262E" strokeWidth={9} strokeLinecap="round" opacity={1 - rust * 0.7} />
      {/* wheel arches */}
      <path d="M -270 -40 A 74 74 0 0 1 -122 -40 Z" fill={INK} />
      <path d="M 122 -40 A 74 74 0 0 1 270 -40 Z" fill={INK} />
      {rust > 0 ? <g opacity={rust}>{[[-240, -80, 30], [-60, -150, 18], [60, -100, 26], [230, -90, 22], [-120, -70, 16], [150, -60, 14]].map(([x, y, r], i) =>
        <ellipse key={i} cx={x} cy={y} rx={r * 1.5} ry={r} fill="#6B3415" opacity={0.7} />)}</g> : null}
      <Wheel x={-196} off={wheelOff} />
      <Wheel x={196} fl={flat} />
    </g>);
}

// the chief: origin = between his feet; ~640 units tall. expr: laugh | angry | grin | calm. armL/armR angles (deg from down).
function Chief({expr = 'laugh', armL = 20, armR = -20, lean = 0, f = 0, steam = 0, red = 0}) {
  const skin = `rgb(${Math.round(242 - 20 * red + 13 * red)},${Math.round(185 - 90 * red)},${Math.round(138 - 70 * red)})`;
  const skinD = `rgb(${Math.round(214 - 10 * red)},${Math.round(150 - 80 * red)},${Math.round(108 - 60 * red)})`;
  const navy = '#1F2F6E', navyD = '#141F4C', navyL = '#3550A0';
  const Arm = ({side, a}) => {
    const sx = side * 150, sy = -360;
    return (
      <g transform={`translate(${sx} ${sy}) rotate(${a * side})`}>
        <path d="M 0 0 L 0 150" stroke={INK} strokeWidth={66} strokeLinecap="round" />
        <path d="M 0 0 L 0 150" stroke={navy} strokeWidth={52} strokeLinecap="round" />
        <path d={`M ${-14 * side} 10 L ${-14 * side} 130`} stroke={navyL} strokeWidth={10} strokeLinecap="round" opacity={0.6} />
        <circle cx={0} cy={182} r={36} fill={skin} stroke={INK} strokeWidth={7} />
        <path d="M -22 172 Q -12 160 0 172 M 0 172 Q 12 160 22 172" stroke={skinD} strokeWidth={5} fill="none" />
      </g>);
  };
  const eyes = expr === 'angry'
    ? <g><ellipse cx={-38} cy={-610} rx={20} ry={14} fill="#fff" stroke={INK} strokeWidth={5} /><ellipse cx={38} cy={-610} rx={20} ry={14} fill="#fff" stroke={INK} strokeWidth={5} />
        <circle cx={-34} cy={-608} r={8} fill={INK} /><circle cx={34} cy={-608} r={8} fill={INK} />
        <path d="M -70 -650 L -14 -624 M 70 -650 L 14 -624" stroke={INK} strokeWidth={14} strokeLinecap="round" /></g>
    : expr === 'laugh'
    ? <g><path d="M -60 -612 Q -38 -636 -16 -612 M 16 -612 Q 38 -636 60 -612" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
        <path d="M -66 -654 Q -40 -672 -16 -656 M 16 -656 Q 40 -672 66 -654" stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" /></g>
    : <g><ellipse cx={-38} cy={-614} rx={18} ry={22} fill="#fff" stroke={INK} strokeWidth={5} /><ellipse cx={38} cy={-614} rx={18} ry={22} fill="#fff" stroke={INK} strokeWidth={5} />
        <circle cx={-34} cy={-610} r={9} fill={INK} /><circle cx={34} cy={-610} r={9} fill={INK} />
        <path d="M -62 -652 Q -40 -664 -18 -652 M 18 -652 Q 40 -664 62 -652" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" /></g>;
  const mouth = expr === 'angry'
    ? <g><path d="M -54 -530 Q 0 -560 54 -530 L 48 -508 Q 0 -530 -48 -508 Z" fill="#5A1418" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M -44 -528 Q 0 -550 44 -528 L 42 -518 Q 0 -538 -42 -518 Z" fill="#fff" /><path d="M -20 -540 L -20 -520 M 0 -544 L 0 -524 M 20 -540 L 20 -520" stroke="#999" strokeWidth={3} /></g>
    : expr === 'laugh'
    ? <g><path d="M -62 -552 Q 0 -548 62 -552 Q 54 -476 0 -470 Q -54 -476 -62 -552 Z" fill="#5A1418" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M -54 -548 Q 0 -544 54 -548 L 50 -530 Q 0 -526 -50 -530 Z" fill="#fff" />
        <ellipse cx={0} cy={-490} rx={30} ry={14} fill="#E0566A" /></g>
    : <path d="M -40 -540 Q 0 -512 40 -540" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />;
  return (
    <g transform={`rotate(${lean} 0 0)`}>
      {/* shoes + legs */}
      <ellipse cx={-56} cy={-12} rx={56} ry={22} fill={INK} /><ellipse cx={56} cy={-12} rx={56} ry={22} fill={INK} />
      <path d="M -96 -150 L -92 -22 L -20 -22 L -14 -150 Z" fill={navyD} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M 96 -150 L 92 -22 L 20 -22 L 14 -150 Z" fill={navyD} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {/* arms behind for the far side */}
      <Arm side={1} a={armR} />
      {/* belly */}
      <path d="M -130 -390 Q -215 -260 -140 -150 Q 0 -105 140 -150 Q 215 -260 130 -390 Q 0 -425 -130 -390 Z" fill={navy} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M 80 -370 Q 150 -260 100 -160 Q 130 -250 80 -370 Z" fill={navyD} opacity={0.8} />
      <path d="M -100 -360 Q -140 -280 -112 -200" stroke={navyL} strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.7} />
      <rect x={-170} y={-196} width={340} height={34} rx={10} fill={INK} />
      <rect x={-24} y={-198} width={48} height={38} rx={6} fill="#E9C25A" stroke={INK} strokeWidth={5} />
      {[-330, -280, -232].map(y => <circle key={y} cx={0} cy={y} r={9} fill="#E9C25A" stroke={INK} strokeWidth={3} />)}
      <path d="M -24 -398 L 0 -340 L 24 -398 Z" fill="#0E1636" stroke={INK} strokeWidth={4} />
      <path d="M -82 -318 l 10 -22 l 10 22 l 24 2 l -18 16 l 6 24 l -22 -12 l -22 12 l 6 -24 l -18 -16 Z" fill="#F2CF5B" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -150 -392 L -86 -400 L -92 -378 L -146 -370 Z M 150 -392 L 86 -400 L 92 -378 L 146 -370 Z" fill={navyD} stroke={INK} strokeWidth={5} />
      <Arm side={-1} a={armL} />
      <g transform="translate(0 62)">
      {/* head: big round face with jowls */}
      <path d="M -96 -600 Q -104 -520 -80 -490 Q -40 -446 0 -446 Q 40 -446 80 -490 Q 104 -520 96 -600 Q 90 -690 0 -694 Q -90 -690 -96 -600 Z"
            fill={skin} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M 60 -650 Q 98 -600 82 -506 Q 70 -480 46 -462 Q 84 -540 60 -650 Z" fill={skinD} opacity={0.7} />
      <ellipse cx={-102} cy={-596} rx={18} ry={28} fill={skin} stroke={INK} strokeWidth={6} />
      <ellipse cx={102} cy={-596} rx={18} ry={28} fill={skin} stroke={INK} strokeWidth={6} />
      <ellipse cx={-62} cy={-560} rx={22} ry={13} fill="#E8846C" opacity={expr === 'angry' ? 0.2 : 0.55} />
      <ellipse cx={62} cy={-560} rx={22} ry={13} fill="#E8846C" opacity={expr === 'angry' ? 0.2 : 0.55} />
      {eyes}
      <path d="M -10 -600 Q -30 -570 -12 -560 Q 0 -552 14 -562 Q 26 -572 10 -600" fill={skinD} stroke={INK} strokeWidth={5} />
      <path d="M -50 -556 Q -26 -572 0 -562 Q 26 -572 50 -556 Q 30 -548 0 -552 Q -30 -548 -50 -556 Z" fill="#5B3A22" stroke={INK} strokeWidth={4} />
      {mouth}
      {/* cap */}
      <path d="M -104 -664 Q -110 -740 -60 -770 Q 0 -800 70 -776 Q 124 -752 106 -664 Z" fill={navy} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M 40 -780 Q 110 -760 100 -680" stroke={navyD} strokeWidth={22} fill="none" opacity={0.7} />
      <path d="M -112 -668 Q 0 -690 116 -668 L 120 -650 Q 0 -668 -116 -650 Z" fill={INK} />
      <path d="M -60 -662 Q 20 -690 150 -650 Q 30 -640 -60 -648 Z" fill="#0A0C12" stroke={INK} strokeWidth={4} />
      <path d="M 0 -742 l 12 18 l 20 0 l -14 14 l 6 20 l -24 -12 l -24 12 l 6 -20 l -14 -14 l 20 0 Z" fill="#F2CF5B" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {steam > 0 ? [-1, 1].map(d => <g key={d} opacity={steam * (0.55 + 0.45 * Math.abs(Math.sin(f / 3 + d)))}>
        <circle cx={d * 140} cy={-720 - (f % 12) * 4} r={22 + (f % 12) * 1.4} fill="#F2F2F2" stroke="#BBB" strokeWidth={3} />
        <circle cx={d * 168} cy={-770 - (f % 12) * 4} r={14 + (f % 12)} fill="#F2F2F2" stroke="#BBB" strokeWidth={3} /></g>) : null}
      </g>
    </g>);
}

// Opening scene (GIF timing): he walks in laughing, hops beside his Lamborghini, tries to squeeze in through the door on `squeeze`,
// gets stuck (car squashes), pops back out ANGRY (red face, steam, stomping) and TOO BIG?! slams in on `too_big`.
function LamboChief({f, fps, l}) {
  const t = f / fps;
  const x0 = l.x ?? 540, y0 = l.y ?? 1180, S = l.scale ?? 0.9;
  const walkIn = interpolate(t, [l.on, l.on + 0.7], [-700, 0], {...clamp, easing: Easing.out(Easing.quad)});
  const walking = t < l.on + 0.7;
  const bob = walking ? Math.abs(Math.sin((t - l.on) * Math.PI * 5)) * 26 : Math.abs(Math.sin((t - l.on) * Math.PI * 2.4)) * 30;
  const sq = l.squeeze != null ? t - l.squeeze : -1;
  const step = sq < 0 ? 0 : interpolate(sq, [0, 0.3, 0.8, 1.05], [0, 1, 1, 0.1], {...clamp, easing: io});
  const push = sq < 0 ? 0 : interpolate(sq, [0.3, 0.5, 0.75, 0.9], [0, 1, 1, 0], clamp);
  const mad = sq < 0 ? 0 : interpolate(sq, [0.8, 1.0], [0, 1], clamp);
  const stomp = mad > 0 ? Math.abs(Math.sin(sq * Math.PI * 5)) * 22 : 0;
  const carSq = 1 - 0.09 * push + 0.03 * Math.sin(push * 18);
  const chiefX = x0 - 330 + walkIn + step * 220, chiefY = y0 - (sq < 0 ? bob : stomp) - push * 30;
  const expr = mad > 0.4 ? 'angry' : (sq >= 0 && sq < 0.8 ? 'grin' : 'laugh');
  const armL = mad > 0 ? 150 + Math.sin(sq * 16) * 25 : (push > 0 ? 95 : 30 + Math.sin(t * 9) * (walking ? 25 : 10));
  const armR = mad > 0 ? 150 - Math.sin(sq * 16) * 25 : (push > 0 ? 70 : (walking ? -25 : 120 + Math.sin(t * 7) * 10));
  const tb = l.too_big != null ? pop(f, fps, l.too_big) : 0;
  const carIn = interpolate(t, [l.car_on ?? l.on - 0.4, (l.car_on ?? l.on - 0.4) + 0.3], [0, 1], clamp);
  return (
    <>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <g transform={`translate(${x0 + 120} ${y0}) scale(${S * 1.3 * (0.9 + 0.1 * carIn)} ${S * 1.3 * carSq})`} opacity={carIn}><Supercar id="lam" /></g>
        <g transform={`translate(${chiefX} ${chiefY}) scale(${S * 0.82})`}>
          <Chief expr={expr} armL={armL} armR={armR} lean={push * 18 + (walking ? Math.sin((t - l.on) * Math.PI * 5) * 5 : 0)} f={f} steam={mad} red={mad} />
        </g>
      </svg>
      {l.label ? <Label text={l.label} sub={l.sub} x={540} y={l.label_y ?? 210} o={fadeIn(f, fps, l.label_on ?? l.on) * (1 - Math.min(1, tb * 1.5))} size={86} /> : null}
      {tb > 0 ? <div style={{position: 'absolute', left: 0, right: 0, top: 220, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 160, color: '#FF3B3B',
                             transform: `scale(${tb}) rotate(-7deg)`, textShadow: `${ring(6)}, 0 8px 0 #111, 0 10px 24px rgba(0,0,0,0.8)`}}>TOO BIG?!</div> : null}
    </>
  );
}

// Bassel: "the Ferrari breaking down ... the same type of car ... with the better animation". The same supercar, red, drives in,
// parks; on `on` it rusts, a wheel rolls off, the door drops, the glass cracks, a tyre goes flat, weeds grow, a puff of dust.
function Wreck({f, fps, l}) {
  const t = f / fps;
  const x0 = l.x ?? 540, y0 = l.y ?? 1180, S = l.scale ?? 1.25;
  const inn = interpolate(t, [l.drive ?? 0, (l.drive ?? 0) + 1.0], [-1100, 0], {...clamp, easing: Easing.out(Easing.cubic)});
  const spin = inn * 0.9;
  const r = interpolate(t, [l.on, l.on + 1.6], [0, 1], {...clamp, easing: io});
  const wheelOff = interpolate(t, [l.on + 0.35, l.on + 1.4], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const door = interpolate(t, [l.on + 0.7, l.on + 1.15], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const flat = interpolate(t, [l.on + 0.2, l.on + 0.6], [0, 1], clamp);
  const sag = wheelOff * 9;
  const dust = interpolate(t, [l.on + 1.1, l.on + 1.7], [0, 1], clamp);
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      <g transform={`translate(${x0 + inn} ${y0}) scale(${S}) rotate(${-sag} 196 0)`}>
        <Supercar id="fer" color="#E0242C" dark="#9C1018" light="#FF7A6E" rust={r} door={door} wheelOff={wheelOff} flat={flat} spin={spin} crack={r} />
        {r > 0.55 ? [[-300, 0], [-180, 0], [-40, 0], [90, 0], [250, 0], [320, 0]].map(([x], i) => { const g = (r - 0.55) / 0.45;
          return <path key={i} d={`M ${x} 0 q -10 ${-50 * g} -24 ${-80 * g} M ${x} 0 q 8 ${-44 * g} 22 ${-70 * g} M ${x} 0 q 0 ${-56 * g} 4 ${-90 * g}`}
                       stroke="#3E8E3A" strokeWidth={8} fill="none" strokeLinecap="round" />; }) : null}
        {false ? <g opacity={1 - dust}>{[-120, -40, 60, 160].map((x, i) =>
          <circle key={i} cx={x + dust * (i - 1.5) * 60} cy={-20 - dust * 40} r={30 + dust * 50} fill="#D9C9A8" />)}</g> : null}
      </g>
    </svg>
  );
}

// a price tag swinging on a string over the island + money flowing in (citizenship for sale, to help the economy)
function PriceTag({f, fps, l, emoji}) {
  const t = f / fps;
  const k = pop(f, fps, l.on) * (l.off != null ? interpolate(t, [l.off, l.off + 0.3], [1, 0], clamp) : 1);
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

// Detention camp drawn on the island (Bassel 12-17 16:46: stay on the Nauru map, animate the camp and the people arriving, no zoom out).
// l: {x, y (image px of the camp), on (fence draws), tents_on, boats_on (boats come in from the sea), coast [x, y] (image px where they land), off}
function Camp({f, fps, l, P, S}) {
  const t = f / fps;
  const [X, Y] = P(l.x, l.y), k = Math.min(1.6, Math.max(0.8, S / 0.5));
  const fade = l.off != null ? interpolate(t, [l.off, l.off + 0.4], [1, 0], clamp) : 1;
  const fence = interpolate(t, [l.on, l.on + 0.9], [0, 1], {...clamp, easing: io});
  const w = 300 * k, h = 210 * k;
  const tents = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) tents.push([X - w / 2 + 50 * k + c * 62 * k, Y - h / 2 + 52 * k + r * 58 * k, r * 4 + c]);
  const [CX, CYc] = l.coast_xy || P(...(l.coast || [l.x + 260, l.y + 300]));
  const boats = [[1250, 1500, 0], [1330, 1300, 0.35], [1260, 1700, 0.7]];
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: fade}}>
      <defs><filter id="campsh"><feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#000" floodOpacity="0.55" /></filter></defs>
      {fence > 0 ? <g filter="url(#campsh)">
        <rect x={X - w / 2} y={Y - h / 2} width={w} height={h} rx={10} fill={`rgba(222,214,196,${0.85 * fence})`} />
        <rect x={X - w / 2} y={Y - h / 2} width={w} height={h} rx={10} fill="none" stroke="#F4F4F4" strokeWidth={6} pathLength={1} strokeDasharray={`${fence} 1`} />
        <rect x={X - w / 2 - 12 * k} y={Y - h / 2 - 12 * k} width={w + 24 * k} height={h + 24 * k} rx={14} fill="none" stroke="#C9C9C9" strokeWidth={3} strokeDasharray="10 8" opacity={fence} />
        {fence > 0.9 ? <g transform={`translate(${X + w / 2 - 6 * k} ${Y - h / 2 - 6 * k}) scale(${k})`}>
          <rect x={-9} y={-70} width={18} height={70} fill="#6B6F78" /><rect x={-22} y={-96} width={44} height={30} rx={4} fill="#3F434C" stroke="#F4F4F4" strokeWidth={3} />
          <path d="M -26 -96 L 0 -116 L 26 -96 Z" fill="#2A2D33" /></g> : null}
      </g> : null}
      {tents.map(([x, y, i]) => { const p = pop(f, fps, (l.tents_on ?? l.on + 0.7) + i * 0.06); if (p <= 0.01) return null;
        return <g key={i} transform={`translate(${x} ${y}) scale(${p * k})`}>
          <path d="M -24 14 L 0 -16 L 24 14 Z" fill={i % 3 === 1 ? '#3D7BD9' : '#F2F2F2'} stroke="#2A2D33" strokeWidth={3} strokeLinejoin="round" />
          <path d="M 0 -16 L 0 14" stroke="#2A2D33" strokeWidth={2} /></g>; })}
      {l.boats_on != null ? boats.map(([bx, by, d], i) => { const u = interpolate(t, [l.boats_on + d, l.boats_on + d + 2.2], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
        if (u <= 0) return null; const x = bx + (CX + i * 30 - bx) * u, y = by + (CYc + (i - 1) * 90 - by) * u;
        return <g key={'b' + i} transform={`translate(${x} ${y}) rotate(-24) scale(1.7)`} filter="url(#campsh)">
          <path d={`M 30 6 q 40 10 90 4`} stroke="rgba(255,255,255,0.6)" strokeWidth={4} fill="none" opacity={1 - u} />
          <path d="M -46 -4 L 46 -4 L 34 14 L -36 14 Z" fill="#8B5A2B" stroke="#2A2D33" strokeWidth={3} strokeLinejoin="round" />
          {[-30, -15, 0, 15, 30].map((hx, j) => <circle key={j} cx={hx} cy={-12} r={7} fill={['#6B4A32', '#3A2A1E', '#8A6648', '#4E3424', '#7A5236'][j]} stroke="#2A2D33" strokeWidth={2} />)}</g>; }) : null}
    </svg>);
}

// Bassel 18:51: countries mining the island = rocks with pickaxes and each country's flag; when Nauru takes it back the flags leave by boat.
function Flag({c, w = 150}) {
  const h = w * 0.6;
  const uj = (W2, H2) => (   // a Union Jack in a W2 x H2 box
    <g><rect width={W2} height={H2} fill="#012169" />
      <path d={`M0 0 L${W2} ${H2} M${W2} 0 L0 ${H2}`} stroke="#fff" strokeWidth={H2 * 0.2} />
      <path d={`M0 0 L${W2} ${H2} M${W2} 0 L0 ${H2}`} stroke="#C8102E" strokeWidth={H2 * 0.07} />
      <path d={`M${W2 / 2} 0 V${H2} M0 ${H2 / 2} H${W2}`} stroke="#fff" strokeWidth={H2 * 0.33} />
      <path d={`M${W2 / 2} 0 V${H2} M0 ${H2 / 2} H${W2}`} stroke="#C8102E" strokeWidth={H2 * 0.2} /></g>);
  const star = (x, y, r, fill, n = 5, k = 0.45, stroke) => {
    const pts = []; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r * k : r; pts.push(`${x + rr * Math.cos(a)},${y + rr * Math.sin(a)}`); }
    return <polygon points={pts.join(' ')} fill={fill} stroke={stroke} strokeWidth={stroke ? r * 0.18 : 0} />; };
  let body;
  if (c === 'deu') body = <g><rect width={w} height={h / 3} fill="#111" /><rect y={h / 3} width={w} height={h / 3} fill="#fff" /><rect y={2 * h / 3} width={w} height={h / 3} fill="#D21F26" /></g>;   // German Empire, 1871-1918
  else if (c === 'gbr') body = uj(w, h);
  else if (c === 'aus') body = <g><rect width={w} height={h} fill="#012169" />{uj(w / 2, h / 2)}{star(w / 4, h * 0.75, h * 0.13, '#fff', 7, 0.45)}
    {star(w * 0.75, h * 0.82, h * 0.07, '#fff', 7)}{star(w * 0.62, h * 0.45, h * 0.07, '#fff', 7)}{star(w * 0.75, h * 0.18, h * 0.07, '#fff', 7)}{star(w * 0.88, h * 0.4, h * 0.07, '#fff', 7)}{star(w * 0.81, h * 0.56, h * 0.04, '#fff', 5)}</g>;
  else if (c === 'nzl') body = <g><rect width={w} height={h} fill="#012169" />{uj(w / 2, h / 2)}
    {star(w * 0.75, h * 0.8, h * 0.08, '#C8102E', 5, 0.42, '#fff')}{star(w * 0.75, h * 0.25, h * 0.065, '#C8102E', 5, 0.42, '#fff')}{star(w * 0.64, h * 0.47, h * 0.065, '#C8102E', 5, 0.42, '#fff')}{star(w * 0.86, h * 0.42, h * 0.055, '#C8102E', 5, 0.42, '#fff')}</g>;
  else body = <g><rect width={w} height={h} fill="#002B7F" /><rect y={h * 0.46} width={w} height={h * 0.08} fill="#FFC61E" />{star(w * 0.25, h * 0.73, h * 0.13, '#fff', 12, 0.6)}</g>;   // Nauru
  return <g>{body}<rect width={w} height={h} fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth={2} /></g>;
}
function Mining({f, fps, l}) {
  const t = f / fps, off = l.off != null ? interpolate(t, [l.off, l.off + 0.4], [1, 0], clamp) : 1;
  const rock = (x, y, i) => (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={38} rx={92} ry={20} fill="rgba(0,0,0,0.35)" />
      <path d="M-88 36 L-70 -18 L-40 -52 L-8 -30 L20 -70 L52 -34 L78 -10 L90 36 Z" fill="#D9D4C7" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M-40 -52 L-26 0 L-60 30 M20 -70 L14 -8 L44 28 M-8 -30 L-14 10" fill="none" stroke="#A9A293" strokeWidth={4} strokeLinecap="round" />
    </g>);
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: off}}>
      {l.rocks.map((r, i) => {
        const k = pop(f, fps, r.on);
        if (k <= 0.001) return null;
        const sc = l.scatter_on != null ? interpolate(t, [l.scatter_on + 0.03 * Math.hypot(r.x - 540, r.y - 800) / 100, l.scatter_on + 0.03 * Math.hypot(r.x - 540, r.y - 800) / 100 + 0.75], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)}) : 0;
        const lv = l.leave_on != null ? interpolate(t, [l.leave_on + i * 0.3, l.leave_on + i * 0.3 + 2.2], [0, 1], {...clamp, easing: Easing.in(Easing.quad)}) : 0;
        const sw = Math.sin((t - r.on) * 2 * Math.PI * 1.6);                 // the pickaxe swings, hits the rock at the bottom of the swing
        const hit = Math.max(0, -sw) ** 6;
        const ang = -55 + 60 * (sw * 0.5 + 0.5);
        const bx = r.x + 150 + lv * (r.dx ?? 700), by = r.y + 70 + lv * (r.dy ?? 300);   // the flag's boat: from the rock's shore side out to sea
        return (
          <g key={i}>
            <g transform={`translate(${r.x} ${r.y}) scale(${k}) translate(${-r.x} ${-r.y})`}>{rock(r.x, r.y, i)}
              {[0, 1, 2].map((j) => <circle key={j} cx={r.x - 30 + j * 22} cy={r.y - 30 - hit * (20 + 16 * j)} r={7 - j} fill="#F2EEE3" opacity={hit} />)}
              {lv < 0.05 && sc <= 0 ? <g transform={`translate(${r.x - 10} ${r.y - 40}) rotate(${ang})`}>
                <rect x={-6} y={-140} width={12} height={150} rx={5} fill="#8A5A2B" stroke={INK} strokeWidth={4} />
                <path d="M-70 -150 Q0 -178 70 -150 L60 -136 Q0 -156 -60 -136 Z" fill="#9AA3AD" stroke={INK} strokeWidth={4} strokeLinejoin="round" /></g> : null}
            </g>
            {sc > 0 ? (() => { const vx = r.x + 70 - 540, vy = r.y - 150 - 800, n = Math.hypot(vx, vy) || 1;   // Bassel 20:53: blown out from the centre to the edges
                return <g transform={`translate(${r.x + 70 + vx / n * 900 * sc} ${r.y - 150 + vy / n * 900 * sc}) rotate(${(vx > 0 ? 1 : -1) * 220 * sc}) scale(${1 - 0.3 * sc})`} opacity={1 - Math.max(0, sc - 0.6) / 0.4}>
                <rect x={-5} y={0} width={9} height={190} fill="#5B4636" stroke={INK} strokeWidth={3} /><g transform="translate(4 4)"><Flag c={r.flag} w={140} /></g></g>; })()
              : lv < 0.02 ? <g transform={`translate(${r.x + 70} ${r.y - 150}) scale(${k})`}>
                <rect x={-5} y={0} width={9} height={190} fill="#5B4636" stroke={INK} strokeWidth={3} /><g transform="translate(4 4)"><Flag c={r.flag} w={140} /></g></g>
              : <g transform={`translate(${bx} ${by})`} opacity={1 - Math.max(0, lv - 0.85) / 0.15}>
                <path d="M-80 0 L80 0 L58 34 L-58 34 Z" fill="#8A5A2B" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
                <rect x={-4} y={-150} width={8} height={152} fill="#5B4636" stroke={INK} strokeWidth={3} /><g transform="translate(4 -146)"><Flag c={r.flag} w={120} /></g>
                <path d={`M-90 36 Q-160 40 -230 30`} stroke="rgba(255,255,255,0.7)" strokeWidth={5} fill="none" opacity={Math.min(1, lv * 4)} /></g>}
          </g>);
      })}
      {l.scatter_on != null ? (() => { const u = interpolate(t, [l.scatter_on, l.scatter_on + 0.9], [0, 1], {...clamp, easing: Easing.out(Easing.quad)});
        return u > 0 && u < 1 ? <g><circle cx={540} cy={800} r={40 + 1150 * u} fill="none" stroke="#fff" strokeWidth={26 * (1 - u)} opacity={0.85 * (1 - u)} />
          <circle cx={540} cy={800} r={40 + 900 * u} fill="none" stroke="#FFC61E" strokeWidth={12 * (1 - u)} opacity={0.7 * (1 - u)} /></g> : null; })() : null}
      {l.home ? (() => { const k = pop(f, fps, l.home.on); return k > 0.001 ? <g transform={`translate(${l.home.x} ${l.home.y}) scale(${k})`}>
        <rect x={-5} y={0} width={10} height={230} fill="#5B4636" stroke={INK} strokeWidth={3} /><g transform="translate(5 4)"><Flag c="nru" w={190} /></g></g> : null; })() : null}
    </svg>);
}
