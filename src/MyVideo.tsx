import {AbsoluteFill, interpolate, spring, useCurrentFrame, Easing} from 'remotion';

type P = [number, number];
const OUT = '#141414';
const W = '#FFFFFF';
const SW = 4.5;
const BG = '#3b1f4a';
const DX = 500;
const HIP: P = [DX, 1130];

const kf = (t: number, ts: number[], vs: number[], easing?: (n: number) => number) =>
  interpolate(t, ts, vs, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing});
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const rotP = (p: P, deg: number, c: P): P => {
  const r = (deg * Math.PI) / 180;
  const dx = p[0] - c[0];
  const dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(r) - dy * Math.sin(r), c[1] + dx * Math.sin(r) + dy * Math.cos(r)];
};
const ik = (a: P, b: P, l: number, sign: number): P => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const raw = Math.hypot(dx, dy) || 1;
  const d = Math.min(raw, 2 * l - 1);
  const ux = dx / raw;
  const uy = dy / raw;
  const aa = d / 2;
  const h = Math.sqrt(Math.max(0, l * l - aa * aa));
  return [a[0] + ux * aa - uy * h * sign, a[1] + uy * aa + ux * h * sign];
};
const starPath = (r1: number, r2: number, n = 5) => {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? r2 : r1;
    const a = (Math.PI * i) / n - Math.PI / 2;
    d += (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1);
  }
  return d + 'Z';
};

const Poly: React.FC<{pts: P[]; w: number}> = ({pts, w}) => {
  const s = pts.map((p) => p[0] + ',' + p[1]).join(' ');
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <polyline points={s} stroke={OUT} strokeWidth={w + SW * 2} />
      <polyline points={s} stroke={W} strokeWidth={w} />
    </g>
  );
};
const Hand: React.FC<{p: P; r?: number}> = ({p, r = 18}) => (
  <circle cx={p[0]} cy={p[1]} r={r} fill={W} stroke={OUT} strokeWidth={SW} />
);
const Arm: React.FC<{s: P; h: P; bend: number; lo: number; hi: number; w: number; r: number}> = ({s, h, bend, lo, hi, w, r}) => {
  const d = Math.hypot(h[0] - s[0], h[1] - s[1]);
  const l = Math.min(hi, Math.max(lo, d * 0.56));
  const e1 = ik(s, h, l, 1);
  const e2 = ik(s, h, l, -1);
  const k = (1 - bend) / 2;
  const e: P = [e1[0] * (1 - k) + e2[0] * k, e1[1] * (1 - k) + e2[1] * k];
  return (
    <g>
      <Poly pts={[s, e, h]} w={w} />
      <Hand p={h} r={r} />
    </g>
  );
};

const Chappal: React.FC<{x: number; y: number; rot: number; sole?: string; strap?: string; s?: number}> = ({x, y, rot, sole = '#FF4D8D', strap = '#FFD60A', s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-60 0 Q-62 -22 -30 -24 L40 -24 Q68 -22 66 0 Q64 22 36 24 L-30 24 Q-60 22 -60 0Z" fill={sole} stroke={BG} strokeWidth={4} />
    <path d="M-8 -20 Q14 -62 38 -18" fill="none" stroke={BG} strokeWidth={22} strokeLinecap="round" />
    <path d="M-8 -20 Q14 -62 38 -18" fill="none" stroke={strap} strokeWidth={14} strokeLinecap="round" />
    <circle cx={-36} cy={0} r={7} fill={strap} />
  </g>
);

const Spider: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => (
  <g transform={`translate(${x} ${y})`}>
    {[-1, 1].map((d) =>
      [0, 1, 2, 3].map((i) => (
        <path
          key={d + '-' + i}
          d={`M0 0 Q${d * (28 + i * 6)} ${-30 + i * 6 + Math.sin(w + i) * 6} ${d * (44 + i * 6)} ${6 + i * 10}`}
          fill="none"
          stroke="#0b0b0b"
          strokeWidth={4}
          strokeLinecap="round"
        />
      ))
    )}
    <ellipse cx={0} cy={4} rx={20} ry={17} fill="#0b0b0b" />
    <circle cx={0} cy={-14} r={11} fill="#0b0b0b" />
    <circle cx={-4} cy={-16} r={3} fill="#FF2D2D" />
    <circle cx={4} cy={-16} r={3} fill="#FF2D2D" />
  </g>
);

const Cup: React.FC<{x: number; y: number; rot: number; t: number}> = ({x, y, rot, t}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <ellipse cx={0} cy={36} rx={58} ry={12} fill="#4CC9F0" stroke={BG} strokeWidth={4} />
    <path d="M38 -14 Q74 -12 62 14 Q54 28 30 24" fill="none" stroke={BG} strokeWidth={15} strokeLinecap="round" />
    <path d="M38 -14 Q74 -12 62 14 Q54 28 30 24" fill="none" stroke="#F72585" strokeWidth={7} strokeLinecap="round" />
    <path d="M-40 -28 L40 -28 Q40 30 0 36 Q-40 30 -40 -28Z" fill="#F72585" stroke={BG} strokeWidth={4} />
    <ellipse cx={0} cy={-28} rx={40} ry={9} fill="#9C5B2E" stroke={BG} strokeWidth={4} />
    <path d="M-30 -8 Q0 8 30 -8" stroke="#FFD60A" strokeWidth={6} fill="none" strokeLinecap="round" />
    {[0, 1, 2].map((i) => {
      const x0 = -18 + i * 18;
      const s = 7 * Math.sin(t * 3 + i * 1.7);
      return <path key={i} d={`M${x0} -42 q${s} -14 0 -28 q${-s} -14 0 -28`} fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.8} />;
    })}
  </g>
);

const WhiteyFace: React.FC<{mode: string; lk: number}> = ({mode, lk}) => {
  const st = {fill: 'none', stroke: OUT, strokeWidth: SW, strokeLinecap: 'round' as const};
  if (mode === 'laugh')
    return (
      <g>
        <path d="M-44 -336 Q-28 -362 -12 -336 M12 -336 Q28 -362 44 -336" {...st} />
        <path d="M-36 -312 Q0 -252 36 -312 Z" fill={OUT} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
      </g>
    );
  if (mode === 'shock')
    return (
      <g>
        <circle cx={-28} cy={-338} r={22} fill={W} stroke={OUT} strokeWidth={SW} />
        <circle cx={28} cy={-338} r={22} fill={W} stroke={OUT} strokeWidth={SW} />
        <circle cx={-28} cy={-338} r={5} fill={OUT} />
        <circle cx={28} cy={-338} r={5} fill={OUT} />
        <path d="M-50 -374 Q-30 -392 -10 -374 M10 -374 Q30 -392 50 -374" {...st} />
        <ellipse cx={0} cy={-296} rx={14} ry={20} fill={OUT} />
      </g>
    );
  if (mode === 'dizzy')
    return (
      <g>
        <path d="M-42 -352 L-16 -326 M-16 -352 L-42 -326 M16 -352 L42 -326 M42 -352 L16 -326" {...st} strokeWidth={6} />
        <path d="M-30 -298 Q-15 -316 0 -298 T30 -298" {...st} />
      </g>
    );
  return (
    <g>
      <circle cx={-28} cy={-338} r={17} fill={W} stroke={OUT} strokeWidth={SW} />
      <circle cx={28} cy={-338} r={17} fill={W} stroke={OUT} strokeWidth={SW} />
      <circle cx={-28 + lk} cy={-336} r={8} fill={OUT} />
      <circle cx={28 + lk} cy={-336} r={8} fill={OUT} />
      <path d="M-50 -368 L-12 -354 M50 -368 L12 -354" {...st} strokeWidth={6} />
      <path d="M-30 -306 Q0 -284 34 -312" {...st} />
    </g>
  );
};

const Whitey: React.FC<{x: number; y: number; rot: number; sq: number; sw: number; aL: P; aR: P; mode: string; lk: number}> = (p) => (
  <g transform={`translate(${p.x} ${p.y}) rotate(${p.rot})`}>
    <g transform={`scale(1 ${p.sq})`}>
      <Poly pts={[[-22, -125], [-30 + p.sw, -14]]} w={30} />
      <Poly pts={[[22, -125], [30 - p.sw, -14]]} w={30} />
      <ellipse cx={-36 + p.sw} cy={-8} rx={30} ry={14} fill={W} stroke={OUT} strokeWidth={SW} />
      <ellipse cx={36 - p.sw} cy={-8} rx={30} ry={14} fill={W} stroke={OUT} strokeWidth={SW} />
      <ellipse cx={0} cy={-195} rx={62} ry={85} fill={W} stroke={OUT} strokeWidth={SW} />
      <Arm s={[-52, -235]} h={p.aL} bend={1} lo={60} hi={125} w={26} r={17} />
      <Arm s={[52, -235]} h={p.aR} bend={-1} lo={60} hi={125} w={26} r={17} />
      <path d="M-8 -408 Q-16 -452 12 -446 Q2 -432 10 -408" fill={W} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
      <circle cx={0} cy={-335} r={78} fill={W} stroke={OUT} strokeWidth={SW} />
      <WhiteyFace mode={p.mode} lk={p.lk} />
    </g>
  </g>
);

const DadiFace: React.FC<{mode: string; lk: P}> = ({mode, lk}) => {
  const cy = 806;
  const st = {fill: 'none', stroke: OUT, strokeWidth: SW, strokeLinecap: 'round' as const};
  const eye = (cx: number) => {
    if (mode === 'happy') return <path key={cx} d={`M${cx - 17} ${cy + 5} Q${cx} ${cy - 15} ${cx + 17} ${cy + 5}`} {...st} />;
    return (
      <g key={cx}>
        <circle cx={cx + lk[0]} cy={cy + lk[1] + (mode === 'smirk' ? 4 : 0)} r={9} fill={OUT} />
        {mode === 'smirk' && <path d={`M${cx - 26} ${cy - 6} L${cx + 26} ${cy - 10}`} stroke={OUT} strokeWidth={8} strokeLinecap="round" />}
      </g>
    );
  };
  let brows;
  if (mode === 'angry' || mode === 'yell') brows = <path d={`M${DX - 76} 772 L${DX - 16} 794 M${DX + 76} 772 L${DX + 16} 794`} {...st} strokeWidth={7} />;
  else if (mode === 'flat') brows = <path d={`M${DX - 72} 766 Q${DX - 44} 752 ${DX - 16} 766 M${DX + 16} 766 Q${DX + 44} 752 ${DX + 72} 766`} {...st} />;
  else if (mode === 'smirk') brows = <path d={`M${DX - 72} 770 L${DX - 18} 770 M${DX + 18} 764 Q${DX + 44} 750 ${DX + 72} 762`} {...st} />;
  else brows = <path d={`M${DX - 72} 770 Q${DX - 44} 760 ${DX - 16} 770 M${DX + 16} 770 Q${DX + 44} 760 ${DX + 72} 770`} {...st} />;
  let mouth;
  if (mode === 'happy') mouth = <path d={`M${DX - 24} 862 Q${DX} 886 ${DX + 24} 862`} {...st} />;
  else if (mode === 'flat') mouth = <path d={`M${DX - 18} 870 L${DX + 18} 870`} {...st} />;
  else if (mode === 'smirk') mouth = <path d={`M${DX - 22} 872 Q${DX + 4} 878 ${DX + 26} 860`} {...st} />;
  else if (mode === 'angry') mouth = <path d={`M${DX - 28} 878 Q${DX} 860 ${DX + 28} 878`} {...st} />;
  else mouth = <ellipse cx={DX} cy={876} rx={32} ry={26} fill={OUT} />;
  return (
    <g>
      <circle cx={DX - 44} cy={cy} r={32} fill={W} stroke={OUT} strokeWidth={SW} />
      <circle cx={DX + 44} cy={cy} r={32} fill={W} stroke={OUT} strokeWidth={SW} />
      <path d={`M${DX - 12} 802 Q${DX} 794 ${DX + 12} 802 M${DX - 76} 802 L${DX - 95} 796 M${DX + 76} 802 L${DX + 95} 796`} {...st} />
      {eye(DX - 44)}
      {eye(DX + 44)}
      {brows}
      <path d={`M${DX} 824 Q${DX + 14} 842 ${DX} 848`} {...st} />
      {mouth}
    </g>
  );
};

const Background: React.FC = () => (
  <g>
    <rect x={-30} y={-30} width={1140} height={1340} fill="#FFD166" />
    {Array.from({length: 10}).map((_, i) => (
      <rect key={'s' + i} x={i * 120} y={0} width={60} height={1300} fill="#FFC24B" />
    ))}
    {Array.from({length: 36}).map((_, i) => (
      <circle key={'d' + i} cx={(i * 197 + 40) % 1080} cy={110 + ((i * 131) % 1000)} r={9} fill="#FF8FAB" opacity={0.55} />
    ))}
    <rect x={-30} y={-30} width={1140} height={100} fill="#EF476F" />
    {Array.from({length: 13}).map((_, i) => (
      <circle key={'c' + i} cx={i * 90} cy={70} r={45} fill="#EF476F" />
    ))}
    <rect x={-30} y={1150} width={1140} height={150} fill="#06D6A0" />
    {Array.from({length: 7}).map((_, i) => (
      <rect key={'p' + i} x={i * 180 - 70} y={1172} width={140} height={110} rx={12} fill="#05B88A" />
    ))}
    <rect x={-30} y={1300} width={1140} height={700} fill="#D98B55" />
    {Array.from({length: 10}).map((_, i) => (
      <g key={'f' + i}>
        <rect x={-30} y={1300 + i * 70} width={1140} height={3} fill="#B9672F" />
        {Array.from({length: 6}).map((_, j) => (
          <rect key={j} x={j * 210 + (i % 2) * 105} y={1300 + i * 70} width={3} height={70} fill="#B9672F" />
        ))}
      </g>
    ))}
    <rect x={-30} y={1290} width={1140} height={20} fill="#8338EC" />
    <ellipse cx={540} cy={1620} rx={620} ry={200} fill="#EF476F" />
    <ellipse cx={540} cy={1620} rx={560} ry={170} fill="#FFD166" />
    <ellipse cx={540} cy={1620} rx={500} ry={145} fill="#118AB2" />
    <ellipse cx={540} cy={1620} rx={400} ry={105} fill="#0B6E94" />
    {Array.from({length: 16}).map((_, i) => (
      <circle key={'r' + i} cx={540 + Math.cos((i / 16) * Math.PI * 2) * 530} cy={1620 + Math.sin((i / 16) * Math.PI * 2) * 157} r={9} fill="#EF476F" />
    ))}
    <ellipse cx={500} cy={1415} rx={340} ry={26} fill="#000" opacity={0.18} />
    {/* window */}
    <rect x={90} y={215} width={470} height={14} rx={7} fill="#FFB703" />
    <rect x={140} y={250} width={380} height={450} rx={14} fill="#FB5607" />
    <rect x={160} y={270} width={340} height={410} fill="#8ECAE6" />
    <circle cx={400} cy={360} r={52} fill="#FFD60A" />
    <ellipse cx={250} cy={350} rx={60} ry={24} fill="#F1FAFF" />
    <ellipse cx={290} cy={334} rx={40} ry={22} fill="#F1FAFF" />
    <path d="M160 600 Q260 520 340 590 T500 560 L500 680 L160 680Z" fill="#52B788" />
    <rect x={322} y={270} width={16} height={410} fill="#FB5607" />
    <rect x={160} y={462} width={340} height={16} fill="#FB5607" />
    <path d="M100 232 L200 232 Q170 480 215 700 L100 700Z" fill="#FF006E" />
    <path d="M560 232 L460 232 Q490 480 445 700 L560 700Z" fill="#3A86FF" />
    <path d="M140 240 Q125 480 150 700 M520 240 Q535 480 510 700" stroke="#00000022" strokeWidth={5} fill="none" />
    <rect x={120} y={700} width={420} height={24} rx={8} fill="#8338EC" />
    {/* lamp */}
    <line x1={620} y1={60} x2={620} y2={205} stroke={BG} strokeWidth={4} />
    <path d="M565 290 L595 205 L645 205 L675 290Z" fill="#FF9F1C" stroke={BG} strokeWidth={4} />
    <path d="M580 250 L660 250" stroke="#FFD60A" strokeWidth={8} />
    <ellipse cx={620} cy={300} rx={90} ry={22} fill="#FFF3B0" opacity={0.45} />
    {/* picture */}
    <clipPath id="pic">
      <rect x={748} y={318} width={214} height={204} />
    </clipPath>
    <rect x={730} y={300} width={250} height={240} rx={12} fill="#8338EC" />
    <rect x={748} y={318} width={214} height={204} fill="#A0E7E5" />
    <g clipPath="url(#pic)">
      <ellipse cx={855} cy={540} rx={150} ry={90} fill="#38B000" />
      <circle cx={915} cy={370} r={28} fill="#FFD60A" />
      <line x1={820} y1={520} x2={820} y2={440} stroke="#2D6A4F" strokeWidth={6} />
      <circle cx={820} cy={430} r={24} fill="#FF006E" />
      <circle cx={820} cy={430} r={9} fill="#FFD60A" />
    </g>
    {/* side table + teapot */}
    <rect x={20} y={1160} width={230} height={28} rx={10} fill="#8D5524" />
    <rect x={45} y={1188} width={24} height={215} fill="#6F4518" />
    <rect x={200} y={1188} width={24} height={215} fill="#6F4518" />
    <path d="M178 1100 Q222 1082 232 1056 Q218 1104 188 1128 Z" fill="#3A86FF" stroke={BG} strokeWidth={4} />
    <path d="M80 1090 Q38 1090 44 1125 Q50 1146 86 1140" fill="none" stroke={BG} strokeWidth={14} strokeLinecap="round" />
    <path d="M80 1090 Q38 1090 44 1125 Q50 1146 86 1140" fill="none" stroke="#FFD60A" strokeWidth={7} strokeLinecap="round" />
    <ellipse cx={135} cy={1114} rx={58} ry={46} fill="#3A86FF" stroke={BG} strokeWidth={4} />
    <path d="M85 1110 Q135 1135 185 1110" fill="none" stroke="#FFD60A" strokeWidth={7} />
    <ellipse cx={135} cy={1070} rx={32} ry={10} fill="#FFD60A" stroke={BG} strokeWidth={4} />
    <circle cx={135} cy={1058} r={8} fill="#FF006E" stroke={BG} strokeWidth={3} />
    {/* stray slippers */}
    <Chappal x={170} y={1780} rot={-25} sole="#06D6A0" strap="#FF9F1C" s={1.3} />
    <Chappal x={310} y={1830} rot={15} sole="#06D6A0" strap="#FF9F1C" s={1.3} />
  </g>
);

const ChairBack: React.FC = () => (
  <g>
    <rect x={330} y={668} width={340} height={46} rx={23} fill="#F72585" stroke={BG} strokeWidth={4} />
    <rect x={270} y={690} width={460} height={480} rx={100} fill="#7B2CBF" stroke={BG} strokeWidth={4} />
    <rect x={305} y={730} width={390} height={410} rx={70} fill="#9D4EDD" />
    {[0, 1, 2].map((i) =>
      [0, 1, 2].map((j) => <circle key={i + '-' + j} cx={360 + i * 140} cy={770 + j * 130} r={11} fill="#FF6EB4" />)
    )}
    <rect x={235} y={1000} width={80} height={190} rx={40} fill="#F72585" stroke={BG} strokeWidth={4} />
    <rect x={685} y={1000} width={80} height={190} rx={40} fill="#F72585" stroke={BG} strokeWidth={4} />
  </g>
);

const ChairFront: React.FC = () => (
  <g>
    <rect x={285} y={1250} width={40} height={150} rx={10} fill="#6F4518" />
    <rect x={675} y={1250} width={40} height={150} rx={10} fill="#6F4518" />
    <rect x={262} y={1226} width={476} height={44} rx={14} fill="#E85D04" stroke={BG} strokeWidth={4} />
    <rect x={250} y={1128} width={500} height={120} rx={45} fill="#FF7B00" stroke={BG} strokeWidth={4} />
    <path d="M290 1150 Q500 1178 710 1150" fill="none" stroke="#FFD60A" strokeWidth={8} strokeLinecap="round" />
  </g>
);

const Plant: React.FC = () => (
  <g>
    {[-14, 4, 20, 36].map((a, i) => (
      <ellipse key={i} cx={1035} cy={1330} rx={40} ry={140} transform={`rotate(${a} 1035 1470)`} fill={['#2DC653', '#52B788', '#38B000', '#80ED99'][i]} stroke={BG} strokeWidth={3} />
    ))}
    <path d="M965 1470 L1105 1470 L1085 1640 L985 1640 Z" fill="#E76F51" stroke={BG} strokeWidth={4} />
    <rect x={955} y={1452} width={160} height={34} rx={10} fill="#F4A261" stroke={BG} strokeWidth={4} />
  </g>
);

// ===== ANIM =====
type Cfg = {damping: number; stiffness: number; mass: number};
type Key = [number, number, Cfg?];
const S: Cfg = {damping: 18, stiffness: 90, mass: 0.8};
const B: Cfg = {damping: 10, stiffness: 150, mass: 0.7};
const SNAP: Cfg = {damping: 7, stiffness: 320, mass: 0.5};
const WHIP: Cfg = {damping: 20, stiffness: 450, mass: 0.8};
const SQC: Cfg = {damping: 30, stiffness: 900, mass: 0.5};
const BNC: Cfg = {damping: 6, stiffness: 160, mass: 0.5};
const FALL: Cfg = {damping: 9, stiffness: 60, mass: 0.8};
const BUMP: Cfg = {damping: 7, stiffness: 260, mass: 0.6};

const cache = new WeakMap<Key[], number[]>();
const segVal = (keys: Key[], st: number[], upto: number, tt: number) => {
  let v = keys[0][1];
  for (let i = 1; i <= upto; i++) {
    const [ts, target, cfg] = keys[i];
    if (tt < ts) break;
    const p = spring({frame: (tt - ts) * 60, fps: 60, config: cfg ?? S});
    v = st[i] + (target - st[i]) * p;
  }
  return v;
};
const track = (t: number, keys: Key[]) => {
  let st = cache.get(keys);
  if (!st) {
    st = [keys[0][1]];
    for (let i = 1; i < keys.length; i++) st[i] = segVal(keys, st, i - 1, keys[i][0]);
    cache.set(keys, st);
  }
  return segVal(keys, st, keys.length - 1, t);
};

const T_LEAN: Key[] = [[0, 0], [4.6, -16, SNAP], [5.2, 0, S], [6.0, 22, B], [7.4, -4, B], [8.5, -12, B], [9.0, 20, WHIP], [10.9, 0, S]];
const T_HR: Key[] = [[0, 0], [3.6, 10, S], [4.6, -14, SNAP], [5.4, 8, S], [6.2, 0, S], [8.7, 10, B], [10.9, 6, S], [11.8, 0, S]];
const T_CU: Key[] = [[0, 1], [3.2, 0, S], [11.8, 1, S]];
const T_AX: Key[] = [[0, 500 + 232], [6.1, 500 + 300, B], [7.2, 500 + 232, B]];
const T_AY: Key[] = [[0, 1370], [6.1, 1230, B], [7.2, 1370, B]];
const T_RHX: Key[] = [[0, 590], [6.1, 824, B], [7.2, 740, S], [8.65, 650, B], [9.0, 815, WHIP], [10.9, 590, S]];
const T_RHY: Key[] = [[0, 1115], [6.1, 1256, B], [7.2, 1050, S], [8.65, 770, B], [9.0, 1135, WHIP], [10.9, 1115, S]];
const T_CH: Key[] = [[0, 0], [6.1, -25, B], [7.3, 75, B], [8.5, 80, S], [8.7, 150, B], [9.0, 60, WHIP], [11.0, 85, S]];
const T_DHOP: Key[] = [[0, 0], [4.6, -34, SNAP], [4.8, 0, B], [9.2, -10, SNAP], [9.35, 0, B]];
const T_SQ: Key[] = [[0, 1], [9.2, 0.66, SQC], [9.27, 1, BNC]];
const T_HOP: Key[] = [[0, 0], [1.95, -38, SNAP], [2.9, 0, B]];
const T_FALL: Key[] = [[0, 0], [11.88, -90, FALL]];
const T_BUMP: Key[] = [[0, 0], [9.22, 1, BUMP]];
const T_ALX: Key[] = [[0, -88], [1.6, -191, B], [2.9, -88, B], [3.5, -46, B], [8.9, -96, B], [9.3, -92, S], [9.9, -84, S]];
const T_ALY: Key[] = [[0, -40], [1.6, -421, B], [2.9, -40, B], [3.5, -172, B], [8.9, -330, B], [9.3, -300, S], [9.9, -110, S]];
const T_ARX: Key[] = [[0, 88], [3.5, 46, B], [8.9, 96, B], [9.9, 84, S]];
const T_ARY: Key[] = [[0, -40], [3.5, -172, B], [8.9, -330, B], [9.9, -110, S]];

const SIPS = [[0.55, 1.4], [1.55, 2.45], [13.5, 14.4], [14.3, 14.9]];
const KNEE: P = [640, 1068];

export const MyVideo: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 60;
  const HIT = 552;
  const ez = Easing.inOut(Easing.quad);

  // ---------------- Whitey ----------------
  const wxAt = (s: number) => kf(s, [0, 1.9, 3.0, 3.8, 6.2, 8.4, 15], [1250, 785, 785, 1010, 1010, 850, 850], ez);
  const wyAt = (s: number) => kf(s, [0, 3.0, 3.8, 6.2, 8.4, 15], [1400, 1400, 1480, 1480, 1560, 1560], ez);
  const moving = Math.abs(wxAt(t + 0.03) - wxAt(t - 0.03)) > 0.8;
  const fq = t < 2 ? 12 : 18;
  const sw = moving ? Math.sin(t * fq) * 20 : 0;
  const laughing = t >= 3.3 && t < 8.9;
  const bob = moving ? -Math.abs(Math.sin(t * fq)) * 10 : laughing ? -Math.abs(Math.sin(t * 26)) * 9 : 0;
  const hop = Math.min(0, track(t, T_HOP));
  const fallAng = track(t, T_FALL);
  const fallP = Math.min(1, Math.max(0, -fallAng / 90));
  const dizzy = kf(t, [9.2, 10.5], [0, 1]) * kf(t, [11.4, 11.9], [1, 0]);
  const wRot = Math.sin((t - 9.2) * 6.5) * 14 * dizzy + fallAng;
  const sq = track(t, T_SQ) * (1 + 0.012 * Math.sin(t * 6));
  const shakeX = laughing && !moving ? Math.sin(t * 55) * 4 : 0;
  const wx = wxAt(t) + shakeX + Math.sin((t - 9.2) * 5) * 26 * dizzy;
  const wy = wyAt(t) + bob + hop + 45 * fallP;
  const wMode = t < 3.2 ? 'sneak' : t < 8.9 ? 'laugh' : t < 9.2 ? 'shock' : 'dizzy';
  const belly = laughing ? Math.sin(t * 50) * 4 : 0;
  const aL: P = [track(t, T_ALX), track(t, T_ALY) + belly];
  const aR: P = [track(t, T_ARX), track(t, T_ARY) - belly];
  const bump = track(t, T_BUMP);
  const whiteyEl = (
    <g>
      <ellipse cx={wx - 200 * fallP} cy={wyAt(t) + 6 + 40 * fallP} rx={70 + 170 * fallP} ry={14 + 8 * fallP} fill="#000" opacity={0.2} />
      <Whitey x={wx} y={wy} rot={wRot} sq={sq} sw={sw} aL={aL} aR={aR} mode={wMode} lk={-7} />
      {t >= 9.2 && (
        <g transform={`translate(${wx} ${wy}) rotate(${wRot}) scale(1 ${sq})`}>
          <circle cx={28} cy={-402} r={Math.max(0.1, 25 * bump)} fill="#E63946" stroke={OUT} strokeWidth={SW} />
          <path d="M18 -410 Q26 -418 34 -411" fill="none" stroke="#FF9AA2" strokeWidth={5} strokeLinecap="round" opacity={bump > 0.3 ? 1 : 0} />
        </g>
      )}
    </g>
  );

  // ---------------- Dadi ----------------
  const leanV = track(t, T_LEAN) + (t > 9.2 && t < 10.4 ? Math.sin(t * 45) * 1.2 : 0);
  const hr = track(t, T_HR);
  const dHop = Math.min(0, track(t, T_DHOP));
  const dMode = t < 3.3 ? 'happy' : t < 4.6 ? 'flat' : t < 5.3 ? 'shock' : t < 9.2 ? 'angry' : t < 10.9 ? 'yell' : t < 12.0 ? 'angry' : 'happy';
  const dLk: P = t < 3.3 ? [0, 0] : t < 9.0 ? [10, 12] : t < 12 ? [14, 6] : [0, 0];

  const cu = track(t, T_CU);
  let sip = 0;
  for (const [a, b] of SIPS) if (t >= a && t < b) sip = Math.max(sip, Math.sin((Math.PI * (t - a)) / (b - a)));
  if (cu < 0.9) sip = 0;
  const cupX = lerp(455, 505, cu);
  const cupY = lerp(1085, 905, cu) - sip * 14;
  const shL = rotP([DX - 92, 958], leanV, HIP);
  const shR = rotP([DX + 92, 958], leanV, HIP);
  const lhand: P = [cupX - 44, cupY + 10];

  const ankle: P = [track(t, T_AX), track(t, T_AY)];
  const footC: P = [ankle[0] + 24, ankle[1] + 26];
  const rhand: P = [track(t, T_RHX), track(t, T_RHY)];
  const bendR = kf(t, [0, 6.2, 7.4, 11.0, 11.8], [-1, -1, 1, 1, -1]);
  const chRot = track(t, T_CH);
  const chInHand = t >= 6.7;
  const s2 = kf(t, [6.7, 7.3], [0, 1]);
  const cr = (chRot * Math.PI) / 180;
  const chPos: P = chInHand
    ? [rhand[0] + lerp(10, 50 * Math.cos(cr), s2), rhand[1] + lerp(14, 50 * Math.sin(cr), s2)]
    : [footC[0] + 10, footC[1] + 14];

  // ---------------- Spider ----------------
  const anchorL: P = [DX + 94, 944];
  const handL: P = [DX + 104, 1092];
  const wxy: P = [wx + aL[0], wy + aL[1]];
  let spP: P;
  let spW = 0;
  if (t < 2.3) {
    spP = wxy;
  } else if (t < 3.0) {
    const b = kf(t, [2.3, 2.6], [0, 1]);
    const shN = rotP(anchorL, leanV, HIP);
    spP = [lerp(wxy[0], shN[0], b), lerp(wxy[1], shN[1], b)];
  } else if (t < 5.1) {
    const c = kf(t, [3.0, 4.5], [0, 1], ez);
    const loc: P = [lerp(anchorL[0], handL[0], c) + Math.sin(c * 30) * 4, lerp(anchorL[1], handL[1], c)];
    spP = rotP(loc, leanV, HIP);
    spW = c > 0 && c < 1 ? t * 28 : t * 6;
  } else if (t < 5.9) {
    const c = kf(t, [5.1, 5.9], [0, 1], ez);
    const from = rotP(handL, leanV, HIP);
    spP = [lerp(from[0], KNEE[0], c), lerp(from[1], KNEE[1], c)];
    spW = t * 32;
  } else if (t < 8.9) {
    spP = [KNEE[0] + Math.sin(t * 37) * 1.2, KNEE[1]];
    spW = Math.sin(t * 14) * 3;
  } else {
    const jt = t - 8.9;
    if (jt < 0.4) {
      const u = jt / 0.4;
      spP = [lerp(KNEE[0], 560, u), lerp(KNEE[1], 1480, u) - 4 * 240 * u * (1 - u)];
      spW = t * 40;
    } else {
      spP = [560 - (t - 9.3) * 280, 1480];
      spW = t * 45;
    }
  }

  // ---------------- Effects ----------------
  const k = f >= HIT && f < HIT + 12 ? 1 - (f - HIT) / 12 : 0;
  const shx = Math.sin(f * 2.9) * 26 * k;
  const shy = Math.cos(f * 3.7) * 20 * k;
  const shr = Math.sin(f * 2.3) * 1.8 * k;
  const shs = 1 + 0.045 * k;
  const camT = `translate(${shx} ${shy}) translate(540 960) rotate(${shr}) scale(${shs}) translate(-540 -960)`;
  const flash = kf(f, [HIT - 1, HIT, HIT + 3, HIT + 10], [0, 0.9, 0.45, 0]);
  const bs = kf(t, [9.2, 9.27, 9.45, 9.8], [0.1, 1.15, 0.95, 0]);
  const hc = rotP([wx, wy - 445], wRot, [wx, wy]);
  const starAlpha = kf(t, [9.25, 9.4], [0, 1]);

  return (
    <AbsoluteFill style={{backgroundColor: '#FFD166'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <g transform={camT}>
          <Background />
          <ChairBack />
          {t < 3.4 && whiteyEl}
          <ChairFront />
          {t >= 3.4 && whiteyEl}
          <Plant />

          <g transform={`translate(0 ${dHop})`}>
            <Poly pts={[[DX - 20, 1112], [DX + 185, 1105], [DX + 195, 1345]]} w={64} />
            <Chappal x={DX + 232} y={1398} rot={0} />
            <ellipse cx={DX + 220} cy={1372} rx={46} ry={19} fill={W} stroke={OUT} strokeWidth={SW} />
            <Poly pts={[[DX - 10, 1145], [DX + 215, 1152], ankle]} w={70} />
            {!chInHand && <Chappal x={chPos[0]} y={chPos[1]} rot={chRot} />}
            <ellipse cx={footC[0]} cy={footC[1]} rx={46} ry={19} fill={W} stroke={OUT} strokeWidth={SW} />

            <g transform={`rotate(${leanV} ${HIP[0]} ${HIP[1]})`}>
              <Poly pts={[[DX, 880], [DX, 925]]} w={50} />
              <rect x={DX - 108} y={918} width={216} height={240} rx={78} fill={W} stroke={OUT} strokeWidth={SW} />
              <path d={`M${DX - 70} 944 L${DX + 95} 1104 M${DX - 36} 930 L${DX + 100} 1062`} fill="none" stroke={OUT} strokeWidth={SW} strokeLinecap="round" />
              <g transform={`rotate(${hr} ${DX} 905)`}>
                <circle cx={DX} cy={692} r={46} fill={W} stroke={OUT} strokeWidth={SW} />
                <path d={`M${DX - 30} 726 Q${DX} 740 ${DX + 30} 726`} fill="none" stroke={OUT} strokeWidth={SW} strokeLinecap="round" />
                <circle cx={DX - 96} cy={806} r={18} fill={W} stroke={OUT} strokeWidth={SW} />
                <circle cx={DX + 96} cy={806} r={18} fill={W} stroke={OUT} strokeWidth={SW} />
                <circle cx={DX} cy={800} r={95} fill={W} stroke={OUT} strokeWidth={SW} />
                <path d={`M${DX - 88} 770 Q${DX} 690 ${DX + 88} 770`} fill="none" stroke={OUT} strokeWidth={SW} strokeLinecap="round" />
                <DadiFace mode={dMode} lk={dLk} />
              </g>
            </g>

            <Cup x={cupX} y={cupY} rot={sip * 10} t={t} />
            <Arm s={shL} h={lhand} bend={1} lo={95} hi={175} w={46} r={22} />
            {chInHand && <Chappal x={chPos[0]} y={chPos[1]} rot={chRot} />}
            <Arm s={shR} h={rhand} bend={bendR} lo={95} hi={175} w={46} r={22} />

            <g transform={`translate(${spP[0]} ${spP[1]}) scale(1.35)`}>
              <Spider x={0} y={0} w={spW} />
            </g>
          </g>

          {t >= 9.2 && t < 9.8 && (
            <g transform={`translate(850 1150) rotate(${(t - 9.2) * 40}) scale(${bs})`}>
              <path d={starPath(170, 90, 12)} fill="#FFE600" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
              <path d={starPath(110, 60, 12)} fill="#FF7A00" stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
            </g>
          )}

          {t >= 9.25 &&
            [0, 1, 2, 3, 4].map((i) => {
              const a = t * 6 + (i * Math.PI * 2) / 5;
              const sc = 0.9 + 0.3 * Math.sin(a);
              return (
                <g key={i} transform={`translate(${hc[0] + Math.cos(a) * 105} ${hc[1] + Math.sin(a) * 30}) rotate(${t * 120}) scale(${sc})`} opacity={starAlpha}>
                  <path d={starPath(28, 12)} fill="#FFD60A" stroke="#FF7A00" strokeWidth={4} strokeLinejoin="round" />
                </g>
              );
            })}
        </g>
        <rect x={0} y={0} width={1080} height={1920} fill="#FFFFFF" opacity={flash} />
      </svg>
    </AbsoluteFill>
  );
};
