import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';

/* ------------------------------------------------------------------ *
 *  MyVideo — 1080x1920 · 60 FPS · 2700 frames (45 s)
 *  Style: dark-teal glowing SVG (same helper system as rice_template)
 *  Audio: public/voiceover.mp3
 * ------------------------------------------------------------------ */

const FPS = 60;
const TOTAL = 2700;

const C = {
  bg0: '#021417',
  teal: '#19e6cf',
  cyan: '#3ee7ff',
  ice: '#a8e4ff',
  amber: '#ffb627',
  red: '#ff3d55',
  cream: '#ffe8b5',
  text: '#e8fffb',
  dim: '#0b3a40',
};
const FONT = "'Poppins','Montserrat','Noto Sans Devanagari','Segoe UI',system-ui,sans-serif";
const MONO = "'Roboto Mono','Courier New',monospace";

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lerp = (f: number, a: number[], b: number[]) => interpolate(f, a, b, {...clamp, easing: Easing.inOut(Easing.ease)});
const lin = (f: number, a: number[], b: number[]) => interpolate(f, a, b, clamp);
const pop = (f: number, at: number, damping = 11) => spring({frame: f - at, fps: FPS, config: {damping, stiffness: 140, mass: 0.7}});
const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const mod = (n: number, m: number) => ((n % m) + m) % m;
const pad = (n: number) => String(n).padStart(2, '0');
const polar = (cx: number, cy: number, r: number, deg: number): [number, number] => [
  cx + r * Math.cos((deg * Math.PI) / 180),
  cy + r * Math.sin((deg * Math.PI) / 180),
];
const arcPath = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const [x0, y0] = polar(cx, cy, r, a0);
  const [x1, y1] = polar(cx, cy, r, a1);
  return `M${x0} ${y0} A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} 1 ${x1} ${y1}`;
};

const DROP = 'M0 -26 Q18 0 14 9 A15 15 0 1 1 -14 9 Q-18 0 0 -26Z';
const DOUGH = 'M-270 0 Q-250 -190 0 -200 Q250 -190 270 0 Q0 44 -270 0 Z';

/* ----------------------------- defs ------------------------------ */

const Defs = () => (
  <defs>
    <filter id="glowSoft" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="4" result="b" />
      <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
    <filter id="glow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="8" result="b" />
      <feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
    <filter id="glowBig" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="18" result="b" />
      <feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
    <radialGradient id="bgGrad" cx="50%" cy="42%" r="78%">
      <stop offset="0" stopColor="#0b4f55" />
      <stop offset="0.55" stopColor="#052a2f" />
      <stop offset="1" stopColor="#010b0d" />
    </radialGradient>
    <radialGradient id="tealHalo" cx="50%" cy="50%" r="50%">
      <stop offset="0" stopColor={C.teal} stopOpacity={0.45} />
      <stop offset="1" stopColor={C.teal} stopOpacity={0} />
    </radialGradient>
    <radialGradient id="redHalo" cx="50%" cy="50%" r="50%">
      <stop offset="0" stopColor={C.red} stopOpacity={0.6} />
      <stop offset="1" stopColor={C.red} stopOpacity={0} />
    </radialGradient>
    <radialGradient id="iceHalo" cx="50%" cy="50%" r="50%">
      <stop offset="0" stopColor={C.ice} stopOpacity={0.4} />
      <stop offset="1" stopColor={C.ice} stopOpacity={0} />
    </radialGradient>
    <linearGradient id="doughGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fff3d2" />
      <stop offset="1" stopColor="#efc986" />
    </linearGradient>
    <linearGradient id="topDark" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#1d0e04" stopOpacity={0.95} />
      <stop offset="0.7" stopColor="#3a1f0a" stopOpacity={0.4} />
      <stop offset="1" stopColor="#3a1f0a" stopOpacity={0} />
    </linearGradient>
    <linearGradient id="barGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor={C.teal} />
      <stop offset="1" stopColor={C.red} />
    </linearGradient>
    <clipPath id="doughClip"><path d={DOUGH} /></clipPath>
  </defs>
);

/* --------------------------- background -------------------------- */

const Background = ({f}: {f: number}) => (
  <g>
    <rect width={1080} height={1920} fill="url(#bgGrad)" />
    <g stroke={C.teal} strokeWidth={1} opacity={0.07}>
      {Array.from({length: 14}, (_, i) => <path key={`v${i}`} d={`M${i * 80} 0 V1920`} />)}
      {Array.from({length: 25}, (_, i) => <path key={`h${i}`} d={`M0 ${i * 80} H1080`} />)}
    </g>
    <g filter="url(#glowSoft)">
      {Array.from({length: 34}, (_, i) => {
        const sp = 0.25 + rnd(i + 3) * 0.7;
        const y = mod(rnd(i + 40) * 1920 - f * sp, 1920);
        const x = rnd(i + 11) * 1080 + Math.sin(f * 0.01 + i) * 18;
        return <circle key={i} cx={x} cy={y} r={2 + rnd(i + 70) * 3} fill={C.teal} opacity={0.15 + 0.35 * Math.abs(Math.sin(f * 0.03 + i))} />;
      })}
    </g>
    <rect x={0} y={1890} width={1080} height={6} fill={C.dim} />
    <rect x={0} y={1890} width={(1080 * f) / TOTAL} height={6} fill={C.teal} filter="url(#glowSoft)" />
  </g>
);

/* ----------------------------- title ----------------------------- */

const Title = ({lf, lines, accent}: {lf: number; lines: string[]; accent: string}) => (
  <g textAnchor="middle" fontFamily={FONT} fontWeight={800} filter="url(#glow)">
    {lines.map((t, i) => {
      const p = pop(lf, 6 + i * 8, 12);
      return (
        <text key={t} x={540} y={250 + i * 125} fontSize={104} letterSpacing={2}
          fill={i === lines.length - 1 ? accent : C.text} opacity={Math.min(1, p)}
          transform={`translate(0 ${(1 - Math.min(1, p)) * 40})`}>{t}</text>
      );
    })}
  </g>
);

/* ------------------------------ bowl ----------------------------- */

const Bowl = ({x, y, s = 1, darken = 0, children}: {x: number; y: number; s?: number; darken?: number; children?: React.ReactNode}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g filter="url(#glowSoft)">
      <path d="M-300 0 Q-300 340 0 340 Q300 340 300 0 Z" fill="rgba(25,230,207,0.10)" stroke={C.teal} strokeWidth={8} strokeLinejoin="round" />
      <path d="M-215 250 Q0 300 215 250" fill="none" stroke={C.teal} strokeWidth={4} opacity={0.4} />
    </g>
    <path d={DOUGH} fill={C.cream} opacity={0.3} filter="url(#glow)" />
    <path d={DOUGH} fill="url(#doughGrad)" />
    <path d={DOUGH} fill="url(#topDark)" opacity={darken} />
    <g clipPath="url(#doughClip)">{children}</g>
    <ellipse cx={0} cy={0} rx={300} ry={36} fill="none" stroke={C.teal} strokeWidth={8} filter="url(#glowSoft)" />
  </g>
);

/* ---------------------------- scene 1 ---------------------------- */
// 0–5 s : glowing dough bowl + red cross — POISON OR MYTH?

const Scene1 = ({lf}: {lf: number}) => {
  const float = Math.sin(lf * 0.04) * 10;
  const glowP = 0.6 + 0.4 * Math.sin(lf * 0.08);
  const p1 = lin(lf, [70, 100], [0, 1]);
  const p2 = lin(lf, [100, 130], [0, 1]);
  const crossOp = lerp(lf, [210, 270], [1, 0.5]);
  const hit = lf >= 130 ? 1 - pop(lf, 130, 7) : 0;
  const bowlIn = Math.min(1.05, pop(lf, 0, 13));
  return (
    <g>
      <circle cx={540} cy={1060} r={470} fill="url(#tealHalo)" opacity={0.8 * glowP} />
      <circle cx={540} cy={1060} r={430} fill="url(#redHalo)" opacity={lerp(lf, [100, 150], [0, 1]) * glowP} />
      <Bowl x={540} y={1060 + float} s={1.2 * bowlIn * (1 + hit * 0.05)} />
      <g filter="url(#glow)" opacity={crossOp} stroke={C.red} strokeWidth={28} strokeLinecap="round" fill="none">
        <path d="M310 830 L770 1290" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p1} />
        <path d="M770 830 L310 1290" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p2} />
      </g>
      {lf > 150 && (
        <g filter="url(#glow)" fontFamily={FONT} fontWeight={800} fill={C.teal} textAnchor="middle">
          {[[240, 760, 0], [840, 800, 1.6], [700, 640, 3.1]].map(([x, y, ph], i) => (
            <text key={i} x={x} y={y + Math.sin(lf * 0.06 + ph) * 14} fontSize={130} opacity={Math.min(1, pop(lf, 150 + i * 14, 12))}>?</text>
          ))}
        </g>
      )}
      <Title lf={lf} lines={['POISON OR', 'MYTH?']} accent={C.red} />
    </g>
  );
};

/* ---------------------------- scene 2 ---------------------------- */
// 5–14 s : zoom into dough, cyan water drops, multiplying amber microbes

const MICROBES = Array.from({length: 90}, (_, k) => ({
  tb: k < 40 ? 100 + k * 7 : 380 + (k - 40) * 3,
  x: -200 + rnd(k + 1) * 400,
  y: -165 + rnd(k + 77) * 150,
  r: 8 + rnd(k + 33) * 9,
  rot: rnd(k + 5) * 180,
  rod: k % 2 === 0,
  k,
}));

const Scene2 = ({lf}: {lf: number}) => {
  const s = 1 + 0.6 * lerp(lf, [0, 260], [0, 1]);
  const ty = 1000 + 100 * s;
  const impact = 1000 - 75 * s;
  const water = lerp(lf, [60, 260], [0, 300]);
  const xs = [540, 455, 625, 500, 590, 540];
  return (
    <g>
      <circle cx={540} cy={1050} r={520} fill="url(#tealHalo)" opacity={0.7} />
      <Bowl x={540} y={ty} s={s}>
        <circle cx={0} cy={-100} r={water} fill={C.cyan} opacity={0.16} />
        <g filter="url(#glowSoft)">
          {MICROBES.map((m) => {
            if (lf < m.tb) return null;
            const p = Math.min(1.2, pop(lf, m.tb, 8));
            const wx = Math.sin(lf * 0.07 + m.k) * 4;
            const wy = Math.cos(lf * 0.06 + m.k * 2) * 4;
            return m.rod ? (
              <rect key={m.k} x={-m.r * 1.4} y={-m.r * 0.55} width={m.r * 2.8} height={m.r * 1.1} rx={m.r * 0.55} fill={C.amber}
                transform={`translate(${m.x + wx} ${m.y + wy}) rotate(${m.rot}) scale(${p})`} />
            ) : (
              <g key={m.k} transform={`translate(${m.x + wx} ${m.y + wy}) scale(${p})`}>
                <circle r={m.r} fill={C.amber} />
                <circle cx={m.r * 0.9} cy={-m.r * 0.7} r={m.r * 0.5} fill={C.amber} />
                <circle r={m.r * 0.35} fill="#fff3c4" opacity={0.8} />
              </g>
            );
          })}
        </g>
      </Bowl>
      <g filter="url(#glow)">
        {lf > 40 && lf < 360 && xs.map((x, i) => {
          const ph = lf - 40 - i * 11;
          if (ph < 0) return null;
          const t = mod(ph, 66) / 66;
          if (t < 0.72) {
            const q = t / 0.72;
            return (
              <g key={i} transform={`translate(${x} ${540 + (impact - 540) * q * q}) scale(1.5)`}>
                <path d={DROP} fill={C.cyan} />
              </g>
            );
          }
          const r = (t - 0.72) / 0.28;
          return <ellipse key={i} cx={x} cy={impact} rx={10 + r * 70} ry={3 + r * 12} fill="none" stroke={C.cyan} strokeWidth={4} opacity={1 - r} />;
        })}
      </g>
      <Title lf={lf} lines={['FERMENTATION', 'STARTS']} accent={C.amber} />
    </g>
  );
};

/* ---------------------------- scene 3 ---------------------------- */
// 14–24 s : 4°C icy gauge + 24-hour clock + dough top darkening

const FLAKES = Array.from({length: 9}, (_, i) => ({x: rnd(i + 200) * 1080, sp: 0.5 + rnd(i + 210) * 0.9, r: 18 + rnd(i + 220) * 18, o: rnd(i + 230) * 1920}));

const Scene3 = ({lf}: {lf: number}) => {
  const gcx = 540;
  const gcy = 720;
  const gr = 250;
  const temp = lerp(lf, [30, 130], [30, 4]) + (lf > 130 ? Math.sin(lf * 0.12) * 0.25 : 0);
  const ang = 180 + (temp / 40) * 180;
  const [nx, ny] = polar(gcx, gcy, gr - 30, ang);
  const gIn = Math.min(1, pop(lf, 10, 14));
  const cp = lin(lf, [330, 560], [0, 1]);
  const clockIn = Math.min(1.05, pop(lf, 200, 12));
  const handAng = -90 + cp * 360;
  const [hx, hy] = polar(540, 1230, 120, handAng);
  const darken = lerp(lf, [450, 590], [0, 1]);
  return (
    <g>
      <rect width={1080} height={1920} fill={C.ice} opacity={0.04 + 0.02 * Math.sin(lf * 0.05)} />
      <circle cx={gcx} cy={gcy} r={420} fill="url(#iceHalo)" opacity={0.8} />
      <g filter="url(#glowSoft)" opacity={0.7}>
        {FLAKES.map((fl, i) => {
          const y = mod(fl.o + lf * fl.sp, 1920);
          return (
            <g key={i} transform={`translate(${fl.x + Math.sin(lf * 0.02 + i) * 30} ${y}) rotate(${lf * 0.8 + i * 20})`} stroke={C.ice} strokeWidth={3} strokeLinecap="round">
              {[0, 60, 120].map((a) => <path key={a} d={`M0 ${-fl.r} V${fl.r}`} transform={`rotate(${a})`} />)}
            </g>
          );
        })}
      </g>
      <g opacity={gIn}>
        <path d={arcPath(gcx, gcy, gr, 180, 360)} fill="none" stroke={C.dim} strokeWidth={30} strokeLinecap="round" />
        <path d={arcPath(gcx, gcy, gr, 180, Math.max(181, ang))} fill="none" stroke={C.ice} strokeWidth={30} strokeLinecap="round" filter="url(#glow)" />
        <g stroke={C.ice} strokeWidth={4} opacity={0.8}>
          {Array.from({length: 9}, (_, i) => {
            const a = 180 + (i / 8) * 180;
            const [x0, y0] = polar(gcx, gcy, gr + 24, a);
            const [x1, y1] = polar(gcx, gcy, gr + 44, a);
            return <path key={i} d={`M${x0} ${y0} L${x1} ${y1}`} />;
          })}
        </g>
        <g fontFamily={FONT} fontWeight={600} fontSize={34} fill={C.ice} textAnchor="middle" opacity={0.75}>
          {[0, 10, 20, 30, 40].map((t) => {
            const [x, y] = polar(gcx, gcy, gr + 80, 180 + (t / 40) * 180);
            return <text key={t} x={x} y={y + 12}>{t}</text>;
          })}
        </g>
        <path d={`M${gcx} ${gcy} L${nx} ${ny}`} stroke={C.text} strokeWidth={10} strokeLinecap="round" filter="url(#glowSoft)" />
        <circle cx={gcx} cy={gcy} r={20} fill={C.ice} filter="url(#glow)" />
        <g fontFamily={FONT} fontWeight={800} textAnchor="middle" filter="url(#glow)">
          <text x={gcx} y={gcy + 135} fontSize={130} fill={C.ice}>{Math.round(temp)}°C</text>
        </g>
        <text x={gcx} y={gcy + 190} fontFamily={FONT} fontWeight={600} fontSize={38} fill={C.ice} textAnchor="middle" opacity={0.8} letterSpacing={6}>FRIDGE</text>
      </g>
      <g transform={`translate(540 1230) scale(${clockIn}) translate(-540 -1230)`} opacity={Math.min(1, clockIn)}>
        <circle cx={540} cy={1230} r={170} fill="rgba(62,231,255,0.06)" stroke={C.dim} strokeWidth={14} />
        <g transform="rotate(-90 540 1230)" fill="none" strokeWidth={14} strokeLinecap="round" filter="url(#glowSoft)">
          <circle cx={540} cy={1230} r={170} stroke={C.cyan} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cp} />
          <circle cx={540} cy={1230} r={170} stroke={C.amber} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cp} opacity={cp} />
        </g>
        <g stroke={C.ice} strokeWidth={3} opacity={0.7}>
          {Array.from({length: 24}, (_, i) => {
            const [x0, y0] = polar(540, 1230, 140, i * 15 - 90);
            const [x1, y1] = polar(540, 1230, i % 6 === 0 ? 118 : 128, i * 15 - 90);
            return <path key={i} d={`M${x0} ${y0} L${x1} ${y1}`} />;
          })}
        </g>
        <path d={`M540 1230 L${hx} ${hy}`} stroke={C.text} strokeWidth={9} strokeLinecap="round" filter="url(#glowSoft)" />
        <circle cx={540} cy={1230} r={12} fill={C.text} />
        <g fontFamily={FONT} fontWeight={800} textAnchor="middle" fill={C.text} filter="url(#glowSoft)">
          <text x={540} y={1310} fontSize={46}>{Math.floor(cp * 24)}h</text>
        </g>
        <text x={540} y={1450} fontFamily={FONT} fontWeight={700} fontSize={40} fill={C.cyan} textAnchor="middle" letterSpacing={6}>24 HOURS</text>
      </g>
      <Bowl x={540} y={1580} s={0.48 * Math.min(1, pop(lf, 300, 14))} darken={darken} />
      <Title lf={lf} lines={['4°C = SLOW,', 'NOT STOP']} accent={C.ice} />
    </g>
  );
};

/* ---------------------------- scene 4 ---------------------------- */
// 24–34 s : open bowl + red warning glow + 48h timer + stomach warning

const FUNGI = Array.from({length: 14}, (_, k) => ({
  k,
  tb: 240 + k * 16,
  x: -210 + rnd(k + 300) * 420,
  y: -150 + rnd(k + 400) * 130,
  r: 10 + rnd(k + 500) * 12,
  green: k % 3 !== 0,
}));

const Warn = ({x, y, s, lf}: {x: number; y: number; s: number; lf: number}) => (
  <g transform={`translate(${x} ${y}) scale(${s * (1 + 0.06 * Math.sin(lf * 0.2))})`} filter="url(#glow)">
    <path d="M0 -60 L56 40 H-56 Z" fill="rgba(255,61,85,0.2)" stroke={C.red} strokeWidth={9} strokeLinejoin="round" />
    <path d="M0 -26 V8" stroke={C.red} strokeWidth={10} strokeLinecap="round" />
    <circle cx={0} cy={26} r={6} fill={C.red} />
  </g>
);

const Scene4 = ({lf}: {lf: number}) => {
  const pulse = 0.7 + 0.3 * Math.sin(lf * 0.1);
  const hours = lerp(lf, [120, 420], [0, 48]);
  const hh = Math.floor(hours);
  const mm = Math.floor((hours - hh) * 60);
  const ss = Math.floor((((hours - hh) * 60) - mm) * 60);
  const done = lf >= 420;
  const blink = done && Math.floor(lf / 15) % 2 === 0;
  const barP = lin(lf, [120, 420], [0, 1]);
  const stIn = Math.min(1.05, pop(lf, 400, 11));
  const throb = lf > 400 ? 1 + 0.04 * Math.sin(lf * 0.25) : 1;
  return (
    <g>
      <circle cx={540} cy={820} r={560} fill="url(#redHalo)" opacity={lerp(lf, [60, 200], [0, 1]) * pulse} />
      <Bowl x={540} y={800} s={0.9 * Math.min(1, pop(lf, 0, 13))} darken={0.55}>
        <g filter="url(#glowSoft)">
          {FUNGI.map((fg) => {
            if (lf < fg.tb) return null;
            const p = Math.min(1.15, pop(lf, fg.tb, 9));
            return (
              <g key={fg.k} transform={`translate(${fg.x} ${fg.y}) scale(${p})`}>
                <circle r={fg.r * 1.7} fill={fg.green ? '#8dff7a' : C.red} opacity={0.25} />
                <circle r={fg.r} fill={fg.green ? '#8dff7a' : C.red} opacity={0.9} />
              </g>
            );
          })}
        </g>
      </Bowl>
      <g filter="url(#glowSoft)">
        {Array.from({length: 14}, (_, i) => {
          const ph = mod(lf * 1.6 + i * 37, 200) / 200;
          return <circle key={i} cx={280 + rnd(i + 9) * 520} cy={430 + ph * 330} r={3 + rnd(i) * 4} fill={C.ice} opacity={(1 - ph) * 0.7 * lin(lf, [10, 60], [0, 1])} />;
        })}
      </g>
      {lf > 120 && <g opacity={Math.min(1, pop(lf, 120, 10))}><Warn x={900} y={560} s={0.9} lf={lf} /></g>}
      <g opacity={lin(lf, [100, 130], [0, 1])}>
        <rect x={140} y={1150} width={800} height={220} rx={36} fill="rgba(255,61,85,0.08)" stroke={C.red} strokeWidth={7} filter="url(#glow)" />
        <text x={540} y={1200} fontFamily={FONT} fontWeight={600} fontSize={32} fill={C.ice} textAnchor="middle" letterSpacing={5} opacity={0.85}>OUT OF FRIDGE</text>
        <g filter="url(#glow)" textAnchor="middle" fontWeight={800} fill={done ? C.red : C.text} opacity={done ? (blink ? 0.25 : 1) : 1}>
          <text x={540} y={1315} fontFamily={MONO} fontSize={done ? 130 : 120}>
            {done ? '48H+' : `${pad(hh)}:${pad(mm)}:${pad(ss)}`}
          </text>
        </g>
        <rect x={140} y={1410} width={800} height={18} rx={9} fill={C.dim} />
        <rect x={140} y={1410} width={800 * barP} height={18} rx={9} fill="url(#barGrad)" filter="url(#glowSoft)" />
        <text x={940} y={1470} fontFamily={FONT} fontWeight={700} fontSize={34} fill={C.red} textAnchor="end">48H</text>
      </g>
      {lf >= 400 && (
        <g transform={`translate(540 1600) scale(${stIn * throb})`} opacity={Math.min(1, stIn)}>
          <path d="M-30 -120 C-30 -150 30 -150 30 -115 L30 -60 C100 -50 130 10 110 70 C90 130 20 140 -30 110 C-80 80 -90 10 -60 -30 C-40 -55 -30 -80 -30 -120 Z"
            fill="rgba(255,122,69,0.18)" stroke="#ff7a45" strokeWidth={9} strokeLinejoin="round" filter="url(#glow)" />
          <g filter="url(#glowSoft)" fill={C.amber}>
            {[0, 1, 2, 3].map((i) => {
              const t = mod(lf * 0.012 + i * 0.25, 1);
              return <circle key={i} cx={-10 + i * 25 + Math.sin(lf * 0.1 + i) * 8} cy={90 - t * 140} r={8 + (i % 2) * 5} opacity={1 - t} />;
            })}
          </g>
          {lf > 460 && (
            <g stroke={C.red} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#glowSoft)" opacity={Math.abs(Math.sin(lf * 0.2))}>
              <path d="M-150 -40 L-125 -10 L-160 10 L-130 45" />
              <path d="M215 40 L190 70 L225 90 L195 125" />
            </g>
          )}
          <Warn x={190} y={-90} s={0.75} lf={lf} />
        </g>
      )}
      <Title lf={lf} lines={['48+ HRS', '= RISK']} accent={C.red} />
    </g>
  );
};

/* ---------------------------- scene 5 ---------------------------- */
// 34–45 s : 3 glowing checklist cards + comment bubble

const OilIcon = () => (
  <g filter="url(#glow)">
    <g transform="scale(2.3)"><path d={DROP} fill={C.amber} /></g>
    <ellipse cx={-14} cy={4} rx={6} ry={12} fill="#fff3c4" opacity={0.8} transform="rotate(20 -14 4)" />
  </g>
);

const BoxIcon = () => (
  <g filter="url(#glowSoft)" fill="rgba(62,231,255,0.12)" stroke={C.cyan} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
    <rect x={-55} y={-26} width={110} height={78} rx={10} />
    <rect x={-63} y={-54} width={126} height={30} rx={9} />
    <path d="M-30 -54 V-26 M30 -54 V-26" />
    <circle cx={0} cy={14} r={9} fill={C.cyan} />
  </g>
);

const ClockIcon = ({lf}: {lf: number}) => (
  <g filter="url(#glowSoft)" fill="none" stroke={C.ice} strokeWidth={6} strokeLinecap="round">
    <circle r={52} fill="rgba(168,228,255,0.1)" />
    <path d={`M0 0 L${Math.cos(lf * 0.05) * 36} ${Math.sin(lf * 0.05) * 36}`} />
    <path d="M0 0 V-26" />
  </g>
);

const Card = ({lf, y, at, n, label, icon}: {lf: number; y: number; at: number; n: number; label: string; icon: React.ReactNode}) => {
  const p = pop(lf, at, 12);
  const ck = lin(lf, [at + 40, at + 58], [0, 1]);
  return (
    <g transform={`translate(${(1 - Math.min(1, p)) * 700} 0)`} opacity={Math.min(1, p * 1.5)}>
      <rect x={90} y={y - 130} width={900} height={260} rx={44} fill="rgba(25,230,207,0.08)" stroke={C.teal} strokeWidth={6} filter="url(#glow)" />
      <circle cx={190} cy={y} r={62} fill="rgba(25,230,207,0.15)" stroke={C.teal} strokeWidth={5} />
      <text x={190} y={y + 27} fontFamily={FONT} fontWeight={800} fontSize={76} fill={C.teal} textAnchor="middle" filter="url(#glowSoft)">{n}</text>
      <g transform={`translate(375 ${y})`}>{icon}</g>
      <text x={470} y={y + 18} fontFamily={FONT} fontWeight={700} fontSize={48} fill={C.text}>{label}</text>
      <g transform={`translate(945 ${y})`} opacity={ck > 0 ? 1 : 0}>
        <circle r={28} fill={C.teal} filter="url(#glowSoft)" />
        <path d="M-12 0 L-3 10 L14 -10" fill="none" stroke={C.bg0} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ck} />
      </g>
    </g>
  );
};

const Scene5 = ({lf}: {lf: number}) => {
  const bub = Math.min(1.05, pop(lf, 480, 11));
  const pulse = lf > 520 ? 1 + 0.03 * Math.sin(lf * 0.15) : 1;
  return (
    <g>
      <circle cx={540} cy={900} r={600} fill="url(#tealHalo)" opacity={0.55} />
      <Card lf={lf} y={480} at={80} n={1} label="Light Oil" icon={<OilIcon />} />
      <Card lf={lf} y={790} at={210} n={2} label="Airtight Box" icon={<BoxIcon />} />
      <Card lf={lf} y={1100} at={340} n={3} label="Use in 24 Hrs" icon={<ClockIcon lf={lf} />} />
      <g transform={`translate(540 1520) scale(${bub * pulse})`} opacity={Math.min(1, bub)}>
        <path d="M-260 -90 H260 Q300 -90 300 -50 V50 Q300 90 260 90 H-40 L-110 150 L-100 90 H-260 Q-300 90 -300 50 V-50 Q-300 -90 -260 -90 Z"
          fill="rgba(62,231,255,0.1)" stroke={C.cyan} strokeWidth={6} strokeLinejoin="round" filter="url(#glow)" />
        <text x={0} y={20} fontFamily={FONT} fontWeight={800} fontSize={52} fill={C.text} textAnchor="middle" filter="url(#glowSoft)">COMMENT BELOW!</text>
        <g fill={C.cyan}>
          {[0, 1, 2].map((i) => <circle key={i} cx={-40 + i * 40} cy={-52 + Math.sin(lf * 0.2 + i) * -6} r={7} opacity={0.8} />)}
        </g>
      </g>
      <Title lf={lf} lines={['3 SAFE RULES']} accent={C.teal} />
    </g>
  );
};

/* ----------------------------- captions --------------------------- */
// [start s, end s, text, highlighted word(s)] — timed to the 44.85 s voiceover.
// Tweak any start/end here if a beat feels early or late.

type Beat = [number, number, string, string?];
const CAPTIONS: Beat[] = [
  // 0–5 s hook
  [0.0, 1.6, 'FRIDGE DOUGH', 'DOUGH'],
  [1.6, 2.9, 'BECOMES POISON?', 'POISON?'],
  [2.9, 4.2, 'MOST PEOPLE THINK SO', 'MOST'],
  [4.2, 5.0, 'THE REAL TRUTH', 'TRUTH'],
  // 5–14 s fermentation
  [5.0, 6.4, 'ADD WATER', 'WATER'],
  [6.4, 7.6, 'NATURAL YEAST', 'YEAST'],
  [7.6, 8.8, '& BACTERIA', 'BACTERIA'],
  [8.8, 10.2, 'WAKE UP!', 'WAKE'],
  [10.2, 11.4, 'LEFT OUTSIDE', 'OUTSIDE'],
  [11.4, 12.6, 'IT STARTS', 'STARTS'],
  [12.6, 14.0, 'FERMENTING FAST', 'FERMENTING'],
  // 14–24 s fridge
  [14.0, 15.6, 'FRIDGE = 4°C', '4°C'],
  [15.6, 17.3, 'COLD SLOWS IT', 'SLOWS'],
  [17.3, 19.0, 'BUT NEVER', 'NEVER'],
  [19.0, 20.8, 'FULLY STOPS IT', 'STOPS'],
  [20.8, 22.6, 'AFTER 24 HOURS', '24'],
  [22.6, 24.0, 'TOP TURNS DARK', 'DARK'],
  // 24–34 s risk
  [24.0, 26.0, 'NOT REALLY POISON', 'POISON'],
  [26.0, 28.0, 'BUT LEFT OPEN', 'OPEN'],
  [28.0, 30.2, 'OR OVER 2 DAYS', '2 DAYS'],
  [30.2, 31.5, 'BAD BACTERIA', 'BACTERIA'],
  [31.5, 32.6, '& FUNGUS GROW', 'FUNGUS'],
  [32.6, 34.0, 'STOMACH PAIN, GAS', 'PAIN, GAS'],
  // 34–45 s rules
  [34.0, 35.3, 'SO, WHAT TO DO?', 'DO?'],
  [35.3, 37.6, 'LIGHT OIL ON TOP', 'OIL'],
  [37.6, 39.8, 'AIRTIGHT BOX', 'AIRTIGHT'],
  [39.8, 42.2, 'USE IN 24 HOURS', '24'],
  [42.2, 43.6, 'DAYS IN FRIDGE?', 'FRIDGE?'],
  [43.6, 45.0, 'COMMENT BELOW!', 'COMMENT'],
];

const Caption = ({f}: {f: number}) => {
  const beat = CAPTIONS.find(([a, b]) => f >= Math.round(a * FPS) && f < Math.round(b * FPS));
  if (!beat) return null;
  const [a, b, text, hl = ''] = beat;
  const start = Math.round(a * FPS);
  const end = Math.round(b * FPS);
  const p = pop(f - start, 0, 14);
  const out = lin(f, [end - 5, end], [1, 0]);
  const hlSet = hl.split(' ').filter(Boolean);
  const words = text.split(' ');
  const n = text.length;
  const fs = Math.min(80, 880 / (n * 0.68));
  const w = n * fs * 0.68 + 100;
  const h = fs + 56;
  return (
    <g transform={`translate(540 1800) scale(${0.88 + 0.12 * Math.min(1.08, p)})`} opacity={Math.min(1, p * 1.6) * out}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill="rgba(2,20,23,0.92)" stroke={C.cyan} strokeOpacity={0.35} strokeWidth={3} />
      <text textAnchor="middle" y={fs * 0.35} fontFamily={FONT} fontWeight={800} fontSize={fs} letterSpacing={1}>
        {words.map((wd, i) => (
          <tspan key={i} fill={hlSet.includes(wd) ? C.cyan : C.text}>{wd}{i < words.length - 1 ? ' ' : ''}</tspan>
        ))}
      </text>
    </g>
  );
};

/* ------------------------------ main ----------------------------- */

const Fade = ({f, s, e, children}: {f: number; s: number; e: number; children: React.ReactNode}) => {
  if (f < s || f > e) return null;
  const inO = s === 0 ? 1 : lerp(f, [s, s + 18], [0, 1]);
  const outO = e === TOTAL ? 1 : lerp(f, [e - 18, e], [1, 0]);
  return <g opacity={Math.min(inO, outO)}>{children}</g>;
};

const IMPACTS: [number, number][] = [[130, 16], [300, 10], [960, 14], [1440, 8]];

export const MyVideo: React.FC = () => {
  const f = useCurrentFrame();
  let dx = 0;
  let dy = 0;
  IMPACTS.forEach(([t, a]) => {
    const n = f - t;
    if (n >= 0 && n < 12) {
      const k = a * (1 - n / 12);
      dx = Math.sin(n * 2.6) * k;
      dy = Math.cos(n * 3.3) * k;
    }
  });
  return (
    <AbsoluteFill style={{backgroundColor: C.bg0}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <Defs />
        <Background f={f} />
        <g transform={`translate(${dx} ${dy})`}>
          <Fade f={f} s={0} e={300}><Scene1 lf={f} /></Fade>
          <Fade f={f} s={300} e={840}><Scene2 lf={f - 300} /></Fade>
          <Fade f={f} s={840} e={1440}><Scene3 lf={f - 840} /></Fade>
          <Fade f={f} s={1440} e={2040}><Scene4 lf={f - 1440} /></Fade>
          <Fade f={f} s={2040} e={TOTAL}><Scene5 lf={f - 2040} /></Fade>
        </g>
        <Caption f={f} />
      </svg>
      <Audio src={staticFile('voiceover.mp3')} />
    </AbsoluteFill>
  );
};
