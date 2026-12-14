import React from 'react';
import {AbsoluteFill, Audio, Composition, Easing, interpolate, registerRoot, spring, staticFile, useCurrentFrame} from 'remotion';

const INK = '#111111';
const FL = 1500; // floor line
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lerp = (f: number, a: number[], b: number[]) => interpolate(f, a, b, {...clamp, easing: Easing.inOut(Easing.ease)});
const pop = (f: number, at: number, damping = 9) => spring({frame: f - at, fps: 60, config: {damping, stiffness: 140, mass: 0.7}});
const line = {stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round', strokeLinecap: 'round'} as const;
type Pt = [number, number];

const Limb = ({d, w = 34}: {d: string; w?: number}) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={INK} strokeWidth={w + 9} />
    <path d={d} stroke="#FFFFFF" strokeWidth={w} />
  </g>
);

type Face = 'calm' | 'grin' | 'wink' | 'shock' | 'hot' | 'laugh' | 'drink' | 'happy' | 'innocent' | 'angry' | 'dizzy';

const Eyes = ({face}: {face: Face}) => (
  <g {...line} strokeWidth={7} fill="none">
    {[-38, 38].map((x) => {
      if (face === 'calm' || face === 'drink' || face === 'happy' || face === 'laugh')
        return <path key={x} d={`M${x - 18} -440 Q${x} -462 ${x + 18} -440`} />;
      if (face === 'wink' && x > 0) return <path key={x} d={`M${x - 18} -445 Q${x} -430 ${x + 18} -445`} />;
      if (face === 'dizzy') return <path key={x} d={`M${x - 15} -460 L${x + 15} -430 M${x + 15} -460 L${x - 15} -430`} />;
      const big = face === 'shock' || face === 'hot' || face === 'innocent';
      return (
        <g key={x}>
          <circle cx={x} cy={-445} r={big ? 28 : 19} fill="#fff" strokeWidth={4.5} />
          <circle cx={x} cy={-443} r={face === 'innocent' ? 17 : 9} fill={INK} stroke="none" />
          {face === 'innocent' && <circle cx={x + 6} cy={-450} r={6} fill="#fff" stroke="none" />}
        </g>
      );
    })}
    {(face === 'grin' || face === 'wink' || face === 'angry') && <path d="M-62 -488 L-20 -470 M62 -488 L20 -470" />}
  </g>
);

const Mouth = ({face, f}: {face: Face; f: number}) => {
  if (face === 'grin' || face === 'wink')
    return <path d="M-55 -395 Q0 -320 55 -395 Q0 -375 -55 -395Z" fill="#7a1020" {...line} />;
  if (face === 'hot' || face === 'dizzy')
    return (
      <g {...line}>
        <ellipse cx={0} cy={-375} rx={36} ry={32 + Math.sin(f * 0.8) * 5} fill="#7a1020" />
        <path d="M-20 -362 Q0 -295 24 -362Z" fill="#ff5a6e" />
      </g>
    );
  if (face === 'laugh') return <path d="M-55 -400 Q0 -300 55 -400Z" fill="#7a1020" {...line} />;
  if (face === 'shock' || face === 'drink') return <circle cx={0} cy={-378} r={face === 'drink' ? 16 : 26} fill="#7a1020" {...line} />;
  if (face === 'angry') return <path d="M-35 -370 Q0 -395 35 -370" fill="none" {...line} strokeWidth={7} />;
  return <path d="M-32 -385 Q0 -355 32 -385" fill="none" {...line} strokeWidth={7} />;
};

type CharProps = {
  x: number; y?: number; sx?: number; sy?: number; rot?: number; face: Face; red?: number;
  hl?: Pt; hr?: Pt; walk?: number; sit?: boolean; granny?: boolean; f: number; children?: React.ReactNode;
};

const Char = ({x, y = FL, sx = 1, sy = 1, rot = 0, face, red = 0, hl = [-125, -170], hr = [125, -170], walk, sit, granny, f, children}: CharProps) => {
  const s = walk === undefined ? 0 : Math.sin(walk);
  const legs = sit
    ? ['M-30 -150 L-70 -140 L-70 0 L-100 0', 'M30 -150 L75 -140 L75 0 L105 0']
    : [`M-35 -160 L${-45 + s * 55} ${-Math.max(0, s) * 50} l-30 0`, `M35 -160 L${45 - s * 55} ${-Math.max(0, -s) * 50} l30 0`];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sx} ${sy})`}>
      {legs.map((d) => <Limb key={d} d={d} />)}
      <ellipse cx={0} cy={-230} rx={granny ? 100 : 82} ry={108} fill="#fff" {...line} />
      {granny && <circle cx={0} cy={-548} r={48} fill="#fff" {...line} />}
      {!granny && <path d="M-10 -520 Q-5 -590 45 -575 Q15 -560 20 -520" fill="#fff" {...line} />}
      <circle cx={0} cy={-420} r={108} fill="#fff" {...line} />
      {red > 0 && <circle cx={0} cy={-420} r={105} fill="#ff2a1f" opacity={red * 0.9} />}
      <Eyes face={face} />
      {granny && (
        <g fill="none" {...line}>
          <circle cx={-38} cy={-445} r={34} /><circle cx={38} cy={-445} r={34} />
          <path d="M-4 -445 L4 -445" />
        </g>
      )}
      <Mouth face={face} f={f} />
      <Limb w={28} d={`M-70 -285 Q${(hl[0] - 70) / 2 - 35} ${(hl[1] - 285) / 2 + 20} ${hl[0]} ${hl[1]}`} />
      <Limb w={28} d={`M70 -285 Q${(hr[0] + 70) / 2 + 35} ${(hr[1] - 285) / 2 + 20} ${hr[0]} ${hr[1]}`} />
      {children}
    </g>
  );
};

const Bottle = ({x, y, rot = 0, level = 1}: {x: number; y: number; rot?: number; level?: number}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} {...line}>
    <path d="M-12 -80 h24 v25 q22 12 22 35 v75 q0 12 -12 12 h-44 q-12 0 -12 -12 v-75 q0 -23 22 -35Z" fill="#ffd9d6" />
    <rect x={-31} y={64 - 82 * level} width={62} height={82 * level} rx={8} fill="#f5140a" stroke="none" />
    <rect x={-15} y={-100} width={30} height={22} rx={4} fill="#1f9d45" />
    <path d="M-12 0 q10 35 30 25 q-5 -5 -8 -28Z" fill="#c80d05" />
  </g>
);

const Glass = ({x, y, rot = 0, level = 1, color}: {x: number; y: number; rot?: number; level?: number; color: string}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} {...line}>
    <rect x={-27} y={40 - 76 * level} width={54} height={76 * level} fill={color} stroke="none" />
    <path d="M-35 -45 L-28 45 H28 L35 -45" fill="rgba(255,255,255,0.25)" />
  </g>
);

const Cup = ({x, y, rot = 0, steam, f}: {x: number; y: number; rot?: number; steam?: boolean; f: number}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} {...line}>
    <path d="M38 -45 q38 5 0 40" fill="none" strokeWidth={9} />
    <path d="M-45 -60 H45 L34 12 H-34Z" fill="#e8467c" />
    <ellipse cx={0} cy={-60} rx={45} ry={10} fill="#9b5a2c" />
    {steam && [-18, 15].map((d, i) => (
      <path key={d} d={`M${d} -85 q${Math.sin(f * 0.1 + i) * 22} -28 0 -55 q${-Math.sin(f * 0.1 + i) * 22} -28 0 -55`} fill="none" stroke="#fff" strokeWidth={8} opacity={0.85} />
    ))}
  </g>
);

const Steam = ({x, y, f, dir}: {x: number; y: number; f: number; dir: number}) => (
  <g>
    {[0, 1, 2, 3].map((i) => {
      const t = ((f + i * 9) % 36) / 36;
      return <circle key={i} cx={x + dir * t * 190} cy={y - t * t * 110} r={16 + t * 38} fill="#fff" opacity={1 - t} stroke={INK} strokeWidth={3} />;
    })}
  </g>
);

const Stars = ({x, y, f}: {x: number; y: number; f: number}) => (
  <g>
    {[0, 1, 2, 3].map((i) => {
      const a = f * 0.13 + (i * Math.PI) / 2;
      return <path key={i} transform={`translate(${x + Math.cos(a) * 150} ${y + Math.sin(a) * 45}) rotate(${f * 5})`}
        d="M0 -30 L9 -9 L31 -8 L13 7 L19 30 L0 17 L-19 30 L-13 7 L-31 -8 L-9 -9Z" fill="#ffd21f" {...line} />;
    })}
  </g>
);

const Chappal = ({x, y, rot = 0}: {x: number; y: number; rot?: number}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} {...line}>
    <ellipse rx={75} ry={24} fill="#18a999" />
    <path d="M-10 -14 Q20 -55 55 -8" fill="none" strokeWidth={14} />
  </g>
);

const Room = ({f}: {f: number}) => {
  const open = lerp(f, [1590, 1620], [0, 1]);
  return (
    <g {...line}>
      <rect x={-300} y={-300} width={1680} height={2520} fill="#ffd45c" stroke="none" />
      {Array.from({length: 12}, (_, i) => <rect key={i} x={-300 + i * 150} y={120} width={60} height={1200} fill="#ffc93c" stroke="none" />)}
      <rect x={-300} y={-300} width={1680} height={420} fill="#a8643c" />
      <rect x={90} y={300} width={360} height={380} rx={16} fill="#8fd8ff" />
      <circle cx={360} cy={390} r={48} fill="#fff27a" />
      <path d="M100 640 Q200 500 300 640 Q370 560 440 640 V670 H100Z" fill="#4cbb5c" />
      <path d="M270 300 V680 M90 490 H450" fill="none" strokeWidth={14} />
      <path d="M70 270 Q120 450 60 700 H30 V270Z M470 270 Q420 450 480 700 H510 V270Z" fill="#e8467c" />
      <rect x={-20} y={1000} width={790} height={350} fill="#2f7fd1" />
      <rect x={-20} y={975} width={810} height={45} fill="#f4e3c1" />
      {[30, 230, 430, 630].map((x) => (
        <g key={x}><rect x={x} y={1060} width={150} height={240} rx={10} fill="#4a9be8" /><circle cx={x + 125} cy={1175} r={11} fill="#ffd21f" /></g>
      ))}
      <path d="M520 975 q-20 -110 75 -115 q95 5 75 115Z M665 930 l55 -45 M550 870 q45 -75 90 0" fill="#ff7a45" />
      <rect x={780} y={620} width={330} height={730} rx={28} fill="#7fe0cf" />
      <path d="M780 880 H1110" />
      <rect x={810} y={730} width={20} height={110} rx={9} fill="#fff" />
      {open > 0 && (
        <g>
          <rect x={800} y={900} width={290} height={430} fill="#e9fbff" />
          <path d="M800 1050 H1090 M800 1190 H1090" />
          <Glass x={880} y={1002} color="#fff" level={0.9} />
          <path d={`M800 900 l${-130 * open} ${40 * open} v430 l${130 * open} ${-40 * open}Z`} fill="#5ccbb8" />
        </g>
      )}
      <rect x={-300} y={1350} width={1680} height={900} fill="#c9824a" />
      {[1450, 1600, 1780].map((y) => <path key={y} d={`M-300 ${y} H1380`} stroke="#a9652f" />)}
      <ellipse cx={540} cy={1590} rx={510} ry={170} fill="#d93a5b" />
      <ellipse cx={540} cy={1590} rx={390} ry={125} fill="#ffb627" />
      <ellipse cx={540} cy={1590} rx={260} ry={80} fill="#2bb3a3" />
    </g>
  );
};

const Plant = () => (
  <g transform="translate(990 1530)" {...line}>
    {[-70, -35, 0, 35, 70].map((a) => <ellipse key={a} cx={0} cy={-280} rx={55} ry={170} fill={a % 70 ? '#2f9e44' : '#43bf58'} transform={`rotate(${a} 0 -140)`} />)}
    <path d="M-105 -170 H105 L75 20 H-75Z" fill="#e0662f" />
  </g>
);

const Chair = () => (
  <g {...line}>
    <rect x={170} y={1040} width={240} height={320} rx={30} fill="#9b4f2a" />
    <rect x={150} y={1350} width={280} height={38} rx={12} fill="#b8622f" />
    <path d="M175 1388 V1500 M405 1388 V1500" strokeWidth={24} />
  </g>
);

const Table = () => (
  <g {...line}>
    <path d="M620 1245 V1500 M560 1500 H680" strokeWidth={28} />
    <ellipse cx={620} cy={1240} rx={150} ry={32} fill="#b8622f" />
  </g>
);

const Scene = ({f}: {f: number}) => {
  let whitey: React.ReactNode = null;
  let dadi: React.ReactNode = null;
  const extra: React.ReactNode[] = [];
  let cup: React.ReactNode = <Cup x={620} y={1210} f={f} steam={f < 250} />;

  if (f < 240) {
    // HOOK: sneak, three drops, wink
    const x = lerp(f, [0, 85], [1200, 810]);
    const tip = f < 85 ? Math.abs(Math.sin(f * 0.19)) * 40 : 0;
    const pour = pop(f, 80, 13);
    const hand: Pt = [-125 - 45 * pour, -170 - 250 * pour * (f < 170 ? 1 : lerp(f, [170, 190], [1, 0.3]))];
    dadi = <Char x={290} granny sit face="calm" f={f} hr={[110, -200]} hl={[-90, -180]} />;
    whitey = <Char x={x} y={FL - tip} sy={1 + tip / 500} face={f > 195 && f < 228 ? 'wink' : 'grin'} f={f} walk={f < 85 ? f * 0.19 : undefined} hl={hand} />;
    extra.push(<Bottle key="b" x={x + hand[0]} y={FL - tip + hand[1]} rot={-125 * pour * (f < 170 ? 1 : 0)} />);
    [100, 124, 148].forEach((t) => {
      if (f >= t && f < t + 18) {
        const p = (f - t) / 18;
        extra.push(<path key={t} transform={`translate(${lerp(f, [t, t + 18], [x - 250, 620])} ${1085 + p * p * 65}) scale(1.4)`} d="M0 -26 Q18 0 14 9 A15 15 0 1 1 -14 9 Q-18 0 0 -26Z" fill="#f5140a" {...line} />);
      }
    });
  } else if (f < 600) {
    // SIP, pause, heat, spring jump
    const lift = f < 340 ? pop(f, 245, 15) : 1 - pop(f, 340, 15);
    const red = lerp(f, [385, 450], [0, 1]);
    const crouch = lerp(f, [460, 480, 488], [0, 1, 0]);
    const air = f > 480 && f < 560 ? Math.sin(((f - 480) / 80) * Math.PI) : 0;
    const land = f >= 560 ? 1 - pop(f, 560, 7) : 0;
    const up = f >= 480;
    const cx = 620 - 320 * lift;
    const cy = 1210 - 75 * lift;
    cup = up ? <Cup x={620} y={1210} f={f} /> : <Cup x={cx} y={cy} rot={-30 * lift} f={f} />;
    const dy = FL - air * 420;
    dadi = <Char x={290} y={dy} granny sit={!up} sx={1 + crouch * 0.2 + land * 0.3 - air * 0.1} sy={1 - crouch * 0.2 - land * 0.3 + air * 0.18}
      face={f < 330 ? 'drink' : f < 410 ? 'shock' : 'hot'} red={red} f={f}
      hr={up ? [170, -480] : [cx - 290 - 20, cy - FL]} hl={up ? [-170, -480] : [-90, -180]} />;
    if (f > 385 && !up) {
      const h = lerp(f, [385, 465], [0, 250]);
      extra.push(<g key="m" {...line}>
        <rect x={262} y={610} width={56} height={280} rx={28} fill="#fff" />
        <rect x={274} y={878 - h} width={32} height={h} rx={14} fill="#f5140a" stroke="none" />
        <circle cx={290} cy={900} r={40} fill="#f5140a" />
      </g>);
    }
    if (f > 420) extra.push(<Steam key="s1" x={185} y={dy - 420} f={f} dir={-1} />, <Steam key="s2" x={395} y={dy - 420} f={f} dir={1} />);
    whitey = <Char x={990} y={FL - 10} face="grin" f={f} />;
  } else if (f < 1080) {
    // RUN, water, fireball
    const running = f < 810;
    const t = (f - 600) / 210;
    const x = running ? 290 + 300 * (1 - Math.cos(t * Math.PI * 5)) * 0.95 : lerp(f, [810, 850], [860, 340]);
    const drink = pop(f, 885, 15) * (f < 975 ? 1 : 0);
    const fired = f >= 990;
    const wx = lerp(f, [790, 855], [990, 690]);
    const recoil = fired ? 1 - pop(f, 990, 6) : 0;
    const hop = running ? Math.abs(Math.sin(f * 0.3)) * 45 : 0;
    dadi = <Char x={x} y={FL - hop} granny rot={running ? Math.sin(t * Math.PI * 5) * 12 : -recoil * 18}
      walk={f < 850 ? f * 0.3 : undefined} f={f} red={fired ? 0.4 : 1}
      face={f < 870 ? 'hot' : f < 975 ? 'drink' : fired && f > 1035 ? 'angry' : 'shock'}
      hr={running ? [170, -430 + Math.sin(f * 0.4) * 90] : drink ? [50, -370] : [130, -240]}
      hl={running ? [-170, -430 - Math.sin(f * 0.4) * 90] : [-125, -170]} />;
    if (f < 885) extra.push(<Steam key="s" x={x} y={FL - 500} f={f} dir={f % 2 ? 1 : -1} />);
    whitey = <Char x={wx} face="innocent" f={f} walk={f > 790 && f < 855 ? f * 0.22 : undefined}
      sy={fired ? 1 - 0.2 * recoil : 1} hl={f < 872 ? [-150, -270] : [-60, -190]} />;
    if (f >= 790 && f < 872) extra.push(<Glass key="g" x={wx - 150} y={FL - 280} color="#49b6ff" />);
    if (f >= 872 && f < 990) extra.push(<Glass key="g" x={x + 130 - 80 * drink} y={FL - 270 - 100 * drink} rot={-70 * drink} level={lerp(f, [895, 970], [1, 0])} color="#49b6ff" />);
    if (fired) {
      const g = pop(f, 990, 8);
      const fx = x + lerp(f, [990, 1060], [70, 520]);
      extra.push(<g key="fire" transform={`translate(${fx} ${FL - 390}) scale(${g * (1 + Math.sin(f) * 0.07)})`} opacity={lerp(f, [1045, 1075], [1, 0])} {...line}>
        <path d="M-70 0 Q20 -40 40 -150 Q90 -90 130 -140 Q140 -80 230 -80 Q180 -30 250 30 Q170 40 190 120 Q110 90 80 170 Q40 70 -70 0Z" fill="#ff4a12" />
        <path d="M-40 0 Q50 -20 80 -80 Q100 -40 160 -50 Q140 0 180 30 Q110 40 100 100 Q60 30 -40 0Z" fill="#ffd21f" />
      </g>);
    }
  } else if (f < 1500) {
    // LAUGH, slip, bottle pours into mouth
    const laugh = Math.sin(f * 0.45);
    const back = lerp(f, [1250, 1320], [560, 850]);
    const fly = lerp(f, [1320, 1380], [0, 1]);
    const down = f >= 1380;
    dadi = <Char x={190} granny face="angry" red={lerp(f, [1080, 1200], [0.4, 0])} f={f} hl={[-95, -200]} hr={[95, -200]} />;
    whitey = <Char x={back - (f < 1380 ? Math.sin(fly * Math.PI) * 230 : 0)} y={FL - Math.sin(fly * Math.PI) * 480 - fly * 90} rot={f < 1320 ? (f > 1250 ? 8 : laugh * 6) : -450 * fly}
      face={f < 1320 ? 'laugh' : f < 1415 ? 'shock' : 'hot'} red={lerp(f, [1430, 1495], [0, 1])} f={f}
      walk={f > 1250 && f < 1320 ? f * 0.2 : down ? f * 0.3 : undefined}
      sy={f < 1320 ? 1 + laugh * 0.05 : 1} hr={f < 1320 ? [35, -215] : [170, -420]} hl={f < 1320 ? [-35, -215] : [-170, -420]} />;
    extra.push(<Chappal key="c" x={850 + (f > 1320 ? fly * 160 : 0)} y={1500 - (f > 1320 ? Math.sin(fly * Math.PI) * 300 : 0)} rot={f > 1320 ? fly * 720 : 0} />);
    const mouth: Pt = [850 - 375, FL - 90];
    const bf = lerp(f, [1320, 1420], [0, 1]);
    const bx = f < 1320 ? back - 40 : interpolate(bf, [0, 1], [520, mouth[0]]);
    const by = f < 1320 ? FL - 215 : interpolate(bf, [0, 0.55, 1], [FL - 215, 620, mouth[1] - 95]);
    extra.push(<Bottle key="b" x={bx} y={by} rot={f < 1320 ? laugh * 15 : 900 * bf} level={lerp(f, [1422, 1495], [1, 0])} />);
    if (f > 1450) extra.push(<Steam key="s" x={430} y={FL - 190} f={f} dir={-1} />);
  } else {
    // ROCKET, ceiling BONK, fall, milk
    const rise = interpolate(f, [1508, 1530], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
    const fall = interpolate(f, [1575, 1640], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
    const y = FL - (FL - 645) * rise + (FL - 645) * fall;
    const bonk = f >= 1530 && f < 1575 ? 1 - pop(f, 1530, 6) : 0;
    const land = f >= 1640 ? 1 - pop(f, 1640, 7) : 0;
    const shiver = f < 1508 ? Math.sin(f * 2) * 10 : 0;
    const bump = f >= 1532 ? pop(f, 1532, 7) : 0;
    whitey = <Char x={540 + shiver} y={y} sx={1 + bonk * 0.35 + land * 0.35 - (rise && !bonk && f < 1530 ? 0.2 : 0)}
      sy={1 - bonk * 0.3 - land * 0.35 + (f > 1508 && f < 1530 ? 0.3 : 0)}
      face={f < 1530 ? 'hot' : 'dizzy'} red={lerp(f, [1650, 1770], [1, 0.35])} sit={f >= 1640} f={f}
      hl={f >= 1640 ? [-150, -40] : [-150, -200]} hr={f >= 1640 ? [150, -40] : [150, -200]}>
      {bump > 0 && <ellipse cx={45} cy={-525} rx={48 * bump} ry={65 * bump} fill="#f5140a" {...line} />}
    </Char>;
    if (f < 1530) extra.push(<Steam key="s1" x={440} y={y - 420} f={f} dir={-1} />, <Steam key="s2" x={640} y={y - 420} f={f} dir={1} />);
    if (f > 1508 && f < 1530) extra.push(<path key="fl" d={`M480 ${y} Q540 ${y + 420 + Math.sin(f * 3) * 60} 600 ${y}Z`} fill="#ff7a12" {...line} />);
    if (f >= 1530) extra.push(<Stars key="st" x={540} y={y - 570} f={f} />);
    {
      const dx = lerp(f, [1530, 1590, 1620, 1668], [190, 930, 930, 250]);
      const sip = pop(f, 1675, 15) * (f < 1745 ? 1 : 0);
      dadi = <Char x={dx} y={FL} granny f={f} walk={(f > 1530 && f < 1590) || (f > 1620 && f < 1668) ? f * 0.22 : undefined}
        face={f < 1675 ? 'calm' : f < 1745 ? 'drink' : 'happy'} hr={sip ? [50, -370] : [130, -260]} />;
      if (f >= 1605) extra.push(<Glass key="milk" x={dx + 130 - 80 * sip} y={FL - 290 - 80 * sip} rot={-55 * sip} level={lerp(f, [1685, 1740], [0.95, 0.25])} color="#fff" />);
    }
  }

  const behindPlant = f >= 240 && f < 810;
  return (
    <>
      <Room f={f} />
      {f < 1080 && <Chair />}
      {behindPlant && whitey}
      <Plant />
      {f < 240 && whitey}
      {dadi}
      {f < 1080 && <Table />}
      {f < 1080 && cup}
      {!behindPlant && f >= 240 && whitey}
      {extra}
    </>
  );
};

const IMPACTS: [number, number][] = [[560, 22], [990, 30], [1380, 26], [1530, 55], [1640, 32]];

const Ep2 = () => {
  const f = useCurrentFrame();
  const z = f < 240 ? pop(f, 175, 14) : 0;
  const scale = 1 + z * 1.4;
  const cx = 540 + z * 270;
  const cy = 960 + z * 120;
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
    <AbsoluteFill style={{backgroundColor: '#ffd45c'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <g transform={`translate(${540 + dx} ${960 + dy}) scale(${scale}) translate(${-cx} ${-cy})`}>
          <Scene f={f} />
        </g>
      </svg>
      <Audio src={staticFile('ep2_sfx.wav')} />
    </AbsoluteFill>
  );
};

registerRoot(() => <Composition id="Ep2" component={Ep2} durationInFrames={1800} fps={60} width={1080} height={1920} />);
