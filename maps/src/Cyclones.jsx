// Bassel's cyclone Short (12-07/08): "start by mapping every cyclone ever recorded on a globe showing their trajectory, then the
// projection for this cyclone". Data = NOAA IBTrACS v04r01 (public domain), made compact by ibtracs_prep (public/fs/cyclones.json:
// tracks [[season, cat, lon0, lat0, lon1, lat1, ...]], 12-hourly). One FactShort anim shot ({anim: 'cyclones'}). Pure function of the frame.
// v3 (his notes 12-07 23:59-00:02): start on the Atlantic, turn WEST (America, Pacific, Asia; never Africa) during the narration and
// stop on the Indian Ocean; every storm as a faint background, and only the storms that came within NEAR degrees of the equator drawn
// clearly, each from its start (A) to its end (B) as the globe brings it round; the Coriolis effect (spin markers both sides, zero on
// the line); Agni 2004 (0.7 N, the closest in the archive's Indian Ocean); the two storms of Dec 2026; one model run's crossing, dashed.
// Cues (seconds inside the shot): all (background drawn), equator, coriolis, agni, now, forecast.
import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, Easing} from 'remotion';
import {geoOrthographic, geoPath, geoGraticule10} from 'd3-geo';
import geo from './geo.json';

const W = 1080, H = 1920;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
const LAND_FC = geo.world, GRAT = geoGraticule10();
const NEAR = 3;   // degrees: the storms drawn clearly (39 of tropical-storm strength or more)
let DATA = null, CLOSE = [], AGNI = null;
const ease = (x, a, b) => interpolate(x, [a, b], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
// Dec 2026 (Meteo-France 12-07: Bertrand 4.6 S 83.4 E; IMD 12-07: a depression 4.3 N 82.9 E, slowly WSW)
const NOW = [{name: 'BERTRAND', lon: 83.4, lat: -4.6, side: 1}, {name: 'NEW STORM', lon: 82.9, lat: 4.3, side: -1}];
const FORECAST = [[82.9, 4.3], [81.6, 3.4], [80.4, 2.2], [79.3, 1.0], [78.4, -0.2], [77.6, -1.3], [76.9, -2.3]];
const LAM0 = 40, LAM1 = 278;   // rotate[0] = -lon of the centre: 40 W (Atlantic) -> turning west -> 82 E (Indian Ocean)

const coordsOf = (tr) => { const c = []; for (let k = 2; k < tr.length; k += 2) c.push([tr[k], tr[k + 1]]); return c; };

export function Cyclones({s, fps}) {
  const f = useCurrentFrame(), t = f / fps;
  const c = s.cues || {};
  const tAll = c.all ?? 6, tEq = c.equator ?? tAll + 1, tCo = c.coriolis ?? tEq + 6, tAg = c.agni ?? tCo + 5;
  const tNow = c.now ?? tAg + 4, tFc = c.forecast ?? tNow + 4;
  const ref = useRef(null);
  const [handle] = useState(() => (DATA ? null : delayRender('cyclone tracks')));
  const [ready, setReady] = useState(!!DATA);
  useLayoutEffect(() => {
    if (DATA) return;
    fetch(staticFile('fs/cyclones.json')).then((r) => r.json()).then((d) => {
      CLOSE = d.tracks.filter((tr) => tr[1] >= 0 && Math.min(...tr.filter((_, k) => k >= 3 && k % 2 === 1).map(Math.abs)) < NEAR).map((tr) => {
        const cs = coordsOf(tr);
        let lam = (-cs[Math.floor(cs.length / 2)][0] + 360) % 360;   // when the turning globe faces it
        if (lam < LAM0) lam += 360;
        if (lam > LAM1 + 40) lam = LAM0;   // the east Atlantic / Africa side: drawn at the start
        return {cs, lam: Math.min(lam, LAM1), season: tr[0]};
      });
      AGNI = d.tracks.find((tr) => tr[0] === 2004 && tr.some((v, k) => k >= 3 && k % 2 === 1 && Math.abs(v) < 0.8) && tr[2] > 60 && tr[2] < 95);
      DATA = d; setReady(true); continueRender(handle);
    }).catch((e) => { console.error(e); continueRender(handle); });
  }, []);

  // camera: on the Atlantic while the storms draw in, then one long turn west to the Indian Ocean, then closer
  // to the west Pacific (130 E) while the closest storms draw, then on to the Indian Ocean before Agni
  const kNow = ease(t, tNow - 0.4, tNow + 2.2);
  const lam = LAM0 + 190 * ease(t, tEq - 0.5, tCo) + (LAM1 - LAM0 - 190) * ease(t, tCo + 1, tAg + 0.5);
  const R = 500 * (1 + 1.0 * kNow), C = [540, 900];
  const proj = geoOrthographic().rotate([lam, 0, 0]).scale(R).translate(C).clipAngle(90);
  const years = DATA ? [DATA.years[0], Math.min(2026, DATA.years[1])] : [1842, 2026];   // IBTrACS lists the southern 2027 season (from July 2026) as 2027
  const yr = years[0] + (years[1] - years[0]) * ease(t, 0.3, tAll);
  const nShown = DATA ? (yr >= years[1] ? DATA.n : DATA.tracks.reduce((n, tr) => n + (tr[0] <= yr ? 1 : 0), 0)) : 0;
  const drawOf = (cl) => (t < tEq + 0.8 ? 0 : interpolate(lam, [cl.lam - 70, cl.lam - 30], [0, 1], clamp));   // A -> B as it comes round
  const kG = ease(t, tEq + 0.4, tEq + 2.2);

  useLayoutEffect(() => {
    const g = ref.current && ref.current.getContext('2d');
    if (!g) return;
    g.clearRect(0, 0, W, H);
    const path = geoPath(proj, g);
    g.beginPath(); g.arc(C[0], C[1], R + 18, 0, 2 * Math.PI); g.fillStyle = 'rgba(80,160,255,0.10)'; g.fill();
    const grd = g.createRadialGradient(C[0] - R * 0.3, C[1] - R * 0.35, R * 0.1, C[0], C[1], R);
    grd.addColorStop(0, '#163f73'); grd.addColorStop(1, '#06142c');
    g.beginPath(); g.arc(C[0], C[1], R, 0, 2 * Math.PI); g.fillStyle = grd; g.fill();
    g.beginPath(); path(GRAT); g.strokeStyle = 'rgba(150,200,255,0.10)'; g.lineWidth = 1.2; g.stroke();
    g.beginPath(); path(LAND_FC); g.fillStyle = '#26364a'; g.fill(); g.strokeStyle = '#4b6584'; g.lineWidth = 1.2; g.stroke();
    if (!DATA) return;
    // every storm: bright while they draw in, then a faint background so the near-equator ones read
    const fadeBg = ease(t, tEq, tEq + 1.6);
    g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; g.lineCap = 'round';
    g.lineWidth = 1.3 * (R / 500) ** 0.5;
    for (const tr of DATA.tracks) {
      if (tr[0] > yr && yr < years[1]) break;
      const fresh = Math.max(0, 1 - (yr - tr[0]) / 6);
      const a = (0.06 + 0.22 * fresh) * (1 - fadeBg) + 0.018 * fadeBg;
      g.beginPath(); path({type: 'LineString', coordinates: coordsOf(tr)});
      g.strokeStyle = fadeBg > 0.99 ? `rgba(140,190,255,${a.toFixed(3)})` : `rgba(${tr[1] >= 3 ? '255,70,60' : tr[1] >= 1 ? '255,170,40' : '255,235,120'},${a.toFixed(3)})`;
      g.stroke();
    }
    g.globalCompositeOperation = 'source-over';
    // the equator glows
    if (kG > 0) {
      const eq = {type: 'LineString', coordinates: Array.from({length: 73}, (_, i) => [-180 + i * 5, 0])};
      for (const [w, a] of [[26, 0.12], [12, 0.3], [5, 1]]) {
        g.beginPath(); path(eq); g.strokeStyle = `rgba(255,210,63,${a * kG})`; g.lineWidth = w; g.stroke();
      }
    }
    // the storms that came closest, each drawn from A to B: a green start dot, the line, a red end dot
    const dimC = 1 - 0.55 * ease(t, tAg, tAg + 1);
    for (const cl of CLOSE) {
      const k = drawOf(cl);
      if (k <= 0) continue;
      const n = Math.max(2, Math.ceil(cl.cs.length * k));
      const part = cl.cs.slice(0, n);
      g.beginPath(); path({type: 'LineString', coordinates: part});
      g.strokeStyle = `rgba(255,255,255,${0.9 * dimC})`; g.lineWidth = 4; g.stroke();
      const a = proj(cl.cs[0]);
      if (a && geoPath(proj)({type: 'Point', coordinates: cl.cs[0]})) {
        g.beginPath(); g.arc(a[0], a[1], 8, 0, 2 * Math.PI); g.fillStyle = `rgba(80,230,120,${dimC})`; g.fill();
      }
      if (k >= 1) {
        const b = proj(cl.cs[cl.cs.length - 1]);
        const vis = geoPath(proj)({type: 'Point', coordinates: cl.cs[cl.cs.length - 1]});
        if (b && vis) { g.beginPath(); g.arc(b[0], b[1], 8, 0, 2 * Math.PI); g.fillStyle = `rgba(255,80,80,${dimC})`; g.fill(); }
      }
    }
    // Agni 2004
    const kA = ease(t, tAg + 0.4, tAg + 1.6) * (1 - 0.6 * ease(t, tNow, tNow + 1.5));
    if (AGNI && kA > 0) {
      g.beginPath(); path({type: 'LineString', coordinates: coordsOf(AGNI)});
      g.strokeStyle = `rgba(255,210,63,${kA})`; g.lineWidth = 8; g.stroke();
    }
    // one model run's crossing, dashed, drawn on from its cue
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
  const small = {fontFamily: 'Montserrat', fontWeight: 800, fill: '#fff', stroke: '#0a0f1a', strokeWidth: 7, paintOrder: 'stroke', textAnchor: 'middle'};
  const at = (lon, lat) => { const vis = geoPath(proj)({type: 'Point', coordinates: [lon, lat]}); return vis ? proj([lon, lat]) : null; };
  const shownClose = CLOSE.filter((cl) => drawOf(cl) > 0).length;
  const kCl = ease(t, tEq + 1.2, tEq + 2.2) * (1 - ease(t, tCo, tCo + 0.8));
  const kCo = ease(t, tCo, tCo + 1) * (1 - ease(t, tAg, tAg + 0.8));
  const kA = ease(t, tAg + 0.8, tAg + 2) * (1 - ease(t, tNow, tNow + 1.2));
  const ap = AGNI ? (() => { let best = null; for (let k = 2; k < AGNI.length; k += 2) if (!best || Math.abs(AGNI[k + 1]) < Math.abs(best[1])) best = [AGNI[k], AGNI[k + 1]]; return best; })() : null;
  const apx = ap ? at(ap[0], ap[1]) : null;
  const kN = ease(t, tNow + 1.4, tNow + 2.4), kF = ease(t, tFc + 2.2, tFc + 3);
  const spinOf = (k, sp = 160) => (t * sp * k) % 360;
  const spinner = (x, y, dir, size, key) => (
    <g key={key} transform={`translate(${x},${y}) rotate(${spinOf(dir, 120)}) scale(${size})`}>
      {[0, 120, 240].map((a) => <path key={a} transform={`rotate(${a})`} d="M0,0 C26,-6 46,10 50,34" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" />)}
    </g>);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 42%, #0b1d3a 0%, #03070f 72%)'}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {Array.from({length: 80}, (_, i) => <circle key={i} cx={(i * 397) % W} cy={(i * 631) % H} r={i % 5 === 0 ? 2.2 : 1.2} fill="#fff" opacity={0.25 + 0.2 * Math.sin(i + t * 1.5)} />)}
      </svg>
      <canvas ref={ref} width={W} height={H} style={{position: 'absolute', left: 0, top: 0}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {/* the counter while the storms draw in */}
        <g opacity={1 - ease(t, tEq, tEq + 1.2)}>
          <text x={540} y={250} fontSize={100} {...lbl} fill="#FFD23F">{Math.round(yr)}</text>
          <text x={540} y={325} fontSize={50} {...lbl}>{nShown.toLocaleString('en-US')} STORMS</text>
        </g>
        <text x={540} y={868} fontSize={62} {...lbl} fill="#FFD23F" opacity={ease(t, tEq + 1.2, tEq + 2.2) * (1 - ease(t, tEq + 4, tEq + 5))}>EQUATOR</text>
        {/* the closest storms: what the dots mean, and how many so far */}
        <g opacity={kCl}>
          <text x={540} y={250} fontSize={52} {...lbl}>THE CLOSEST STORMS</text>
          <text x={540} y={318} fontSize={36} {...small} fill="#FFD23F">{`${shownClose} OF THEM · NONE CROSSED`}</text>
          <g transform="translate(300, 372)"><circle r={11} fill="rgb(80,230,120)" /><text x={22} y={11} fontSize={30} {...small} textAnchor="start">START</text></g>
          <g transform="translate(610, 372)"><circle r={11} fill="rgb(255,80,80)" /><text x={22} y={11} fontSize={30} {...small} textAnchor="start">END</text></g>
        </g>
        {/* Coriolis: storms spin one way north, the other way south, and not at all on the line */}
        <g opacity={kCo}>
          <text x={540} y={250} fontSize={60} {...lbl} fill="#FFD23F">CORIOLIS EFFECT</text>
          {spinner(400, 650, -1, 1.1, 'n')}{spinner(680, 1150, 1, 1.1, 's')}
          <text x={400} y={560} fontSize={34} {...small}>NORTH: ANTICLOCKWISE</text>
          <text x={680} y={1270} fontSize={34} {...small}>SOUTH: CLOCKWISE</text>
          <rect x={360} y={870} width={360} height={60} rx={12} fill="rgba(10,15,26,0.85)" />
          <text x={540} y={912} fontSize={36} {...small} stroke="none" fill="#FFD23F">EQUATOR: NO SPIN</text>
        </g>
        {apx && kA > 0 ? <g opacity={kA}>
          <circle cx={apx[0]} cy={apx[1]} r={18} fill="none" stroke="#fff" strokeWidth={5} />
          <text x={apx[0]} y={apx[1] - 50} fontSize={46} {...lbl}>AGNI 2004</text>
          <text x={apx[0]} y={apx[1] + 88} fontSize={36} {...lbl} fill="#FFD23F">0.7° NORTH · ~80 KM</text>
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
          <text x={540} y={1320} fontSize={28} fontFamily="Montserrat" fontWeight={700} fill="#fff" textAnchor="middle">ONE MODEL RUN (ECMWF, DEC 4) · NOT THE OFFICIAL FORECAST</text>
        </g>
      </svg>
      <div style={{position: 'absolute', right: 30, bottom: 60, fontFamily: 'Montserrat', fontSize: 20, color: 'rgba(255,255,255,0.55)'}}>Data: NOAA IBTrACS</div>
    </AbsoluteFill>
  );
}
