// Bassel's cyclone Short (12-07): "start by mapping every cyclone ever recorded on a globe showing their trajectory, then the
// projection for this cyclone". Data = NOAA IBTrACS v04r01 (public domain), made compact by ibtracs_prep (public/fs/cyclones.json:
// tracks [[season, cat, lon0, lat0, lon1, lat1, ...]], 12-hourly). One FactShort anim shot ({anim: 'cyclones'}); cues (seconds inside
// the shot): all (tracks finished drawing), equator (the globe turns to the equator, which glows), vamei (2001, 1.4 N), now (the two
// storms of Dec 2026 at their real positions), forecast (one model's run, dashed, labelled FORECAST). Pure function of the frame.
import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, Easing} from 'remotion';
import {geoOrthographic, geoPath, geoGraticule10} from 'd3-geo';
import geo from './geo.json';

const W = 1080, H = 1920;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
const LAND_FC = geo.world, GRAT = geoGraticule10();
const CAT_COL = (c) => (c >= 3 ? '255,70,60' : c >= 1 ? '255,170,40' : c >= 0 ? '255,235,120' : '120,200,255');
let DATA = null;
const ease = (x, a, b) => interpolate(x, [a, b], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
const VAMEI = {season: 2001, lon: 106.2, lat: 1.4};
// Dec 2026 (JTWC/IMD/MFR bulletins of 12-07): Bertrand ~4.8 S 86 E; a depression ~4.3 N 82.9 E heading WSW
const NOW = [{name: 'BERTRAND', lon: 86.0, lat: -4.8, side: 1}, {name: 'NEW STORM', lon: 82.9, lat: 4.3, side: -1}];
const FORECAST = [[82.9, 4.3], [81.6, 3.4], [80.4, 2.2], [79.3, 1.0], [78.4, -0.2], [77.6, -1.3], [76.9, -2.3]];

export function Cyclones({s, fps}) {
  const f = useCurrentFrame(), t = f / fps;
  const c = s.cues || {};
  const tAll = c.all ?? 6, tEq = c.equator ?? tAll + 1, tVa = c.vamei ?? tEq + 4, tNow = c.now ?? tVa + 4, tFc = c.forecast ?? tNow + 3;
  const ref = useRef(null);
  const [handle] = useState(() => (DATA ? null : delayRender('cyclone tracks')));
  const [ready, setReady] = useState(!!DATA);
  useLayoutEffect(() => {
    if (DATA) return;
    fetch(staticFile('fs/cyclones.json')).then((r) => r.json()).then((d) => {
      d.tracks.forEach((tr, i) => { tr.i = i; });
      DATA = d; setReady(true); continueRender(handle);
    }).catch((e) => { console.error(e); continueRender(handle); });
  }, []);

  // camera: slow spin while the storms draw in, then turn to the Indian Ocean on the equator, then close in
  // Bassel 12-07 17:02: always on the equator, turning from America across the Pacific to Asia (never Africa), slower, closer.
  // rotate[0] = -lon of the centre, increasing = turning west: 100 (100 W) -> 210 (150 E) while they draw, 254 (Vamei, 106 E), 276 (82 E)
  const kEq = ease(t, tEq, tEq + 2.4), kVa = ease(t, tVa - 0.4, tVa + 1.8), kNow = ease(t, tNow - 0.4, tNow + 2.2);
  const lam = 100 + 110 * ease(t, 0, tAll + 0.5) + 44 * kVa + 22 * kNow;
  const phi = 0;
  const R = 500 * (1 + 1.0 * kNow), C = [540, 900];
  const proj = geoOrthographic().rotate([lam, phi, 0]).scale(R).translate(C).clipAngle(90);
  const years = DATA ? [DATA.years[0], Math.min(2026, DATA.years[1])] : [1842, 2026];   // IBTrACS lists the southern 2027 season (from July 2026) as 2027
  const yr = years[0] + (years[1] - years[0]) * ease(t, 0.3, tAll);
  const nShown = DATA ? (yr >= years[1] ? DATA.n : DATA.tracks.reduce((n, tr) => n + (tr[0] <= yr ? 1 : 0), 0)) : 0;

  useLayoutEffect(() => {
    const g = ref.current && ref.current.getContext('2d');
    if (!g) return;
    g.clearRect(0, 0, W, H);
    const path = geoPath(proj, g);
    // ocean + glow
    g.beginPath(); g.arc(C[0], C[1], R + 18, 0, 2 * Math.PI); g.fillStyle = 'rgba(80,160,255,0.10)'; g.fill();
    const grd = g.createRadialGradient(C[0] - R * 0.3, C[1] - R * 0.35, R * 0.1, C[0], C[1], R);
    grd.addColorStop(0, '#163f73'); grd.addColorStop(1, '#06142c');
    g.beginPath(); g.arc(C[0], C[1], R, 0, 2 * Math.PI); g.fillStyle = grd; g.fill();
    g.beginPath(); path(GRAT); g.strokeStyle = 'rgba(150,200,255,0.10)'; g.lineWidth = 1.2; g.stroke();
    g.beginPath(); path(LAND_FC); g.fillStyle = '#26364a'; g.fill(); g.strokeStyle = '#4b6584'; g.lineWidth = 1.2; g.stroke();
    if (!DATA) return;
    // every track up to the year shown; the newest ones brighter; all dim once the story moves on
    const dim = 1 - 0.5 * ease(t, tEq, tEq + 2) - 0.25 * ease(t, tNow, tNow + 2);
    g.globalCompositeOperation = 'lighter';
    g.lineWidth = 1.3 * (R / 500) ** 0.5; g.lineJoin = 'round'; g.lineCap = 'round';
    for (const tr of DATA.tracks) {
      if (tr[0] > yr && yr < years[1]) break;
      const fresh = Math.max(0, 1 - (yr - tr[0]) / 6);
      const coords = [];
      for (let k = 2; k < tr.length; k += 2) coords.push([tr[k], tr[k + 1]]);
      g.beginPath(); path({type: 'LineString', coordinates: coords});
      g.strokeStyle = `rgba(${CAT_COL(tr[1])},${((0.06 + 0.22 * fresh) * dim).toFixed(3)})`;
      g.stroke();
    }
    g.globalCompositeOperation = 'source-over';
    // the equator glows from its cue on
    const kG = ease(t, tEq + 0.4, tEq + 2.2);
    if (kG > 0) {
      const eq = {type: 'LineString', coordinates: Array.from({length: 73}, (_, i) => [-180 + i * 5, 0])};
      for (const [w, a] of [[26, 0.12], [12, 0.3], [5, 1]]) {
        g.beginPath(); path(eq); g.strokeStyle = `rgba(255,210,63,${a * kG})`; g.lineWidth = w; g.stroke();
      }
    }
    // Vamei 2001
    const kV = ease(t, tVa + 0.6, tVa + 2) * (1 - 0.6 * ease(t, tNow, tNow + 1.5));
    const va = DATA.tracks.find((tr) => tr[0] === VAMEI.season && Math.abs(tr[2] - VAMEI.lon) < 0.2 && Math.abs(tr[3] - VAMEI.lat) < 0.2);
    if (va && kV > 0) {
      const coords = []; for (let k = 2; k < va.length; k += 2) coords.push([va[k], va[k + 1]]);
      g.beginPath(); path({type: 'LineString', coordinates: coords});
      g.strokeStyle = `rgba(255,255,255,${kV})`; g.lineWidth = 7; g.stroke();
    }
    // the forecast, dashed, drawn on from its cue
    const kF = ease(t, tFc, tFc + 3.2);
    if (kF > 0) {
      const n = 1 + (FORECAST.length - 1) * kF, pts = FORECAST.slice(0, Math.floor(n) + 1);
      const last = Math.min(FORECAST.length - 1, Math.floor(n));
      if (last < FORECAST.length - 1) {
        const u = n - Math.floor(n), A = FORECAST[last], B = FORECAST[last + 1];
        pts[pts.length - 1] = [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u];
      }
      g.setLineDash([22, 16]); g.beginPath(); path({type: 'LineString', coordinates: pts});
      g.strokeStyle = 'rgba(255,90,90,0.95)'; g.lineWidth = 8; g.stroke(); g.setLineDash([]);
    }
  }, [f, ready]);

  const lbl = {fontFamily: 'Archivo Black', fill: '#fff', stroke: '#0a0f1a', strokeWidth: 10, paintOrder: 'stroke', textAnchor: 'middle'};
  const at = (lon, lat) => proj([lon, lat]);
  const kV = ease(t, tVa + 0.8, tVa + 2) * (1 - ease(t, tNow, tNow + 1.2));
  const vp = at(VAMEI.lon, VAMEI.lat);
  const kN = ease(t, tNow + 1.4, tNow + 2.4), kF = ease(t, tFc + 2.2, tFc + 3);
  const spinOf = (k) => (t * 160 * k) % 360;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 42%, #0b1d3a 0%, #03070f 72%)'}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {Array.from({length: 80}, (_, i) => <circle key={i} cx={(i * 397) % W} cy={(i * 631) % H} r={i % 5 === 0 ? 2.2 : 1.2} fill="#fff" opacity={0.25 + 0.2 * Math.sin(i + t * 1.5)} />)}
      </svg>
      <canvas ref={ref} width={W} height={H} style={{position: 'absolute', left: 0, top: 0}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {/* the counter while the storms draw in */}
        <g opacity={1 - ease(t, tEq, tEq + 0.8)}>
          <text x={540} y={250} fontSize={100} {...lbl} fill="#FFD23F">{Math.round(yr)}</text>
          <text x={540} y={325} fontSize={50} {...lbl}>{nShown.toLocaleString('en-US')} STORMS</text>
        </g>
        {/* the legend, small, under the globe */}
        <g opacity={ease(t, 0.5, 1.2) * (1 - ease(t, tEq, tEq + 1.2))} fontFamily="Montserrat" fontWeight={700} fontSize={26} fill="#dfe8f5">
          {[['TROPICAL STORM', '255,235,120'], ['CAT 1-2', '255,170,40'], ['CAT 3-5', '255,70,60']].map(([n, col], i) => (
            <g key={n} transform={`translate(${110 + i * 330}, 140)`}>
              <rect x={-14} y={-14} width={28} height={8} fill={`rgb(${col})`} rx={4} /><text x={24} y={-2}>{n}</text>
            </g>))}
        </g>
        <text x={540} y={868} fontSize={62} {...lbl} fill="#FFD23F" opacity={ease(t, tEq + 1.2, tEq + 2.2) * (1 - ease(t, tVa, tVa + 0.6))}>EQUATOR</text>
        {vp && kV > 0 ? <g opacity={kV}>
          <circle cx={vp[0]} cy={vp[1]} r={18} fill="none" stroke="#fff" strokeWidth={5} />
          <text x={vp[0]} y={vp[1] - 46} fontSize={46} {...lbl}>VAMEI 2001</text>
          <text x={vp[0]} y={vp[1] + 84} fontSize={36} {...lbl} fill="#FFD23F">1.4° NORTH</text>
        </g> : null}
        {NOW.map((n) => { const p = at(n.lon, n.lat); if (!p || kN <= 0) return null; return (
          <g key={n.name} opacity={kN}>
            <g transform={`translate(${p[0]},${p[1]}) rotate(${spinOf(n.lat > 0 ? -1 : 1)}) scale(${0.6 + 0.4 * kN})`}>
              {[0, 120, 240].map((a) => <path key={a} transform={`rotate(${a})`} d="M0,0 C26,-6 46,10 50,34" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" />)}
              <circle r={11} fill="#ff5a5a" stroke="#fff" strokeWidth={4} />
            </g>
            <text x={p[0] + n.side * 30} y={p[1] + (n.lat > 0 ? -78 : 104)} fontSize={40} {...lbl} textAnchor={n.side > 0 ? 'start' : 'end'}>{n.name}</text>
          </g>); })}
        <g opacity={kF}>
          <rect x={300} y={1190} width={480} height={84} rx={14} fill="rgba(255,90,90,0.92)" />
          <text x={540} y={1248} fontSize={44} {...lbl} stroke="none">FORECAST</text>
          <text x={540} y={1320} fontSize={30} fontFamily="Montserrat" fontWeight={700} fill="#fff" textAnchor="middle">ONE MODEL RUN (ECMWF, DEC 4) · NOT CONFIRMED</text>
        </g>
      </svg>
      <div style={{position: 'absolute', right: 30, bottom: 60, fontFamily: 'Montserrat', fontSize: 20, color: 'rgba(255,255,255,0.55)'}}>Data: NOAA IBTrACS</div>
    </AbsoluteFill>
  );
}
