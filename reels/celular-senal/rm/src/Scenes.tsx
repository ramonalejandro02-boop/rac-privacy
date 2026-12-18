import React from "react";
import { AbsoluteFill } from "remotion";
import { AMBER, CYAN, HOT, INK, IN, INOUT, Rings, Tag, W, chip, dur, enterExit, lerp, prog, serif, useSpring, useT } from "./lib";
import { Battery, Chip, Phone, Tower } from "./parts";

const Glow: React.FC<{ color: string; op: number; x?: number; y?: number; size?: number }> = ({ color, op, x = 40, y = 380, size = 1000 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: size, height: size, borderRadius: "50%", opacity: op,
    background: `radial-gradient(closest-side, ${color}66, ${color}18 60%, transparent)` }} />
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>{children}</svg>
);
/** salida común: todo se va rápido al final de la escena */
const outStyle = (t: number, end: number): React.CSSProperties => {
  const o = prog(t, end - 0.28, 0.26, IN);
  return { opacity: 1 - o, scale: `${1 - o * 0.06}`, filter: `blur(${o * 10}px)` };
};

// ======================= GANCHO =======================
export const Hook: React.FC = () => {
  const t = useT(); const sp = useSpring();
  const V = { cal: W("hook", /^calienta$/), ray: W("hook", /^rayita$/), cas: W("hook", /^casualidad$/), gri: W("hook", /^gritando$/), end: dur("hook") };
  const heat = prog(t, V.cal - 0.1, 0.9);
  // cámara: acercamiento a las rayitas y vuelta
  const zin = prog(t, V.ray - 0.25, 0.6, INOUT), zout = prog(t, V.cas - 0.1, 0.6, INOUT);
  const z = 1 + 1.5 * zin * (1 - zout);
  const shake = t > V.gri ? Math.sin(t * 70) * 14 * Math.max(0, 1 - (t - V.gri) / 1.2) : 0;
  const PX = 375, PY = 700, K = 1.1;
  const steam = [0, 1, 2].map((i) => {
    const ph = ((t * 0.8 + i / 3) % 1);
    return <path key={i} d={`M${PX + 90 + i * 60} ${PY - 20 - ph * 160} q -16 -26 0 -52 q 16 -26 0 -52`} stroke={HOT} strokeWidth="8" fill="none" strokeLinecap="round" opacity={heat * (1 - ph) * 0.9 * (1 - zin * (1 - zout))} />;
  });
  return (
    <AbsoluteFill style={outStyle(t, V.end)}>
      <Glow color={HOT} op={heat * 0.9} />
      <AbsoluteFill style={{ scale: `${z}`, transformOrigin: `${PX + 220 * K}px ${PY + 45 * K}px`, translate: `${shake}px 0px` }}>
        <Svg>
          <Rings t={t} x={PX + 150 * K} y={PY - 10} color="#FF453A" n={4} period={0.7} maxR={250} width={12} from={V.gri - 0.05} to={V.end} />
          {steam}
          <g style={{ ...enterExit(t, sp(0), 0, 1e9, 120) }}>
            <g transform={`translate(${PX} ${PY}) scale(${K})`}><Phone t={t} bars={1} heat={heat} batt={0.8} barGlow={zin * (1 - zout)} /></g>
          </g>
        </Svg>
      </AbsoluteFill>
      <div style={{ ...chip(HOT, "#fff"), left: 160, top: 1420, ...enterExit(t, sp(V.cal + 0.2), V.cal + 0.2, V.ray - 0.3) }}>🌡️ se calienta</div>
      <div style={{ ...chip(AMBER), left: 330, top: 1420, ...enterExit(t, sp(V.gri), V.gri) }}>📢 a todo volumen</div>
    </AbsoluteFill>
  );
};

// ======================= 01: susurrar =======================
export const R1: React.FC = () => {
  const t = useT(); const sp = useSpring();
  const V = { ant: W("r1", /^antena$/), km: W("r1", /^kilometros$/), cer: W("r1", /^cerca$/), sus: W("r1", /^susurrar$/), end: dur("r1") };
  const near = prog(t, V.cer - 0.15, 0.9, INOUT);
  const TX = lerp(near, 790, 520), TY = lerp(near, 520, 700), TS = lerp(near, 0.75, 0.9);
  const ph = { x: 170, y: 930 }, k = 0.6;
  const a = { x: ph.x + 150 * k, y: ph.y }, b = { x: TX + 100 * TS, y: TY + 22 * TS };
  const line = prog(t, V.ant + 0.1, 0.8);
  return (
    <AbsoluteFill style={outStyle(t, V.end)}>
      <Glow color={CYAN} op={0.7 * prog(t, 0.1, 0.5)} />
      <Tag t={t}>01 · SUSURRA</Tag>
      <Svg>
        <path d="M110 1290 H 970" stroke="rgba(255,255,255,.12)" strokeWidth="4" />
        <line x1={a.x} y1={a.y} x2={lerp(line, a.x, b.x)} y2={lerp(line, a.y, b.y)} stroke={AMBER} strokeWidth="6" strokeDasharray="4 18" strokeLinecap="round" opacity={1 - near * 0.6} />
        <g style={enterExit(t, sp(V.ant - 0.15), V.ant - 0.15, 1e9, 140)}>
          <g transform={`translate(${TX} ${TY}) scale(${TS})`}><Tower t={t} /></g>
        </g>
        <Rings t={t} x={a.x} y={a.y - 10} color="#7CF0C8" n={3} period={1.4} maxR={near > 0.5 ? 150 : 0} width={6} from={V.sus - 0.2} to={V.end} dir={-60} />
        <g style={enterExit(t, sp(0.1), 0.1, 1e9, 100)}>
          <g transform={`translate(${ph.x} ${ph.y}) scale(${k})`}><Phone t={t} bars={near > 0.6 ? 4 : 1} batt={0.8} /></g>
        </g>
      </Svg>
      <div style={{ ...chip("#1A1E27", "#F4F5F7"), border: "2px solid rgba(255,255,255,.16)", left: 470, top: 840, ...enterExit(t, sp(V.km), V.km, V.cer - 0.2) }}>
        📍 a varios <span style={{ ...serif, fontSize: 56, color: AMBER }}>km</span>
      </div>
      <div style={{ ...chip("#7CF0C8"), left: 300, top: 1200, ...enterExit(t, sp(V.sus), V.sus) }}>🤫 le basta un susurro</div>
    </AbsoluteFill>
  );
};

// ======================= 02: sube el volumen + busca =======================
export const R2: React.FC = () => {
  const t = useT(); const sp = useSpring();
  const V = { deb: W("r2", /^debil$/), vol: W("r2", /^volumen$/), cien: W("r2", /^cien$/), bus: W("r2", /^buscar$/), end: dur("r2") };
  const P = { x: 412, y: 640 }, k = 0.72, cx = P.x + 150 * k, cy = P.y + 300 * k;
  const pw = prog(t, V.cien - 0.3, 1.1, INOUT);
  const mult = Math.round(lerp(pw, 1, 100));
  const radar = prog(t, V.bus - 0.2, 0.5);
  const sweep = (t - V.bus) * 260;
  const blips = [[-140, 0.0], [-30, 0.35], [110, 0.7], [200, 1.0]].map(([ang, d], i) => {
    const a0 = V.bus + 0.3 + (d as number);
    const op = prog(t, a0, 0.15) * (1 - prog(t, a0 + 0.45, 0.3));
    const r = 330, A = ((ang as number) * Math.PI) / 180;
    return <g key={i} opacity={op}><circle cx={cx + r * Math.cos(A)} cy={cy + r * Math.sin(A)} r="16" fill={AMBER} /><circle cx={cx + r * Math.cos(A)} cy={cy + r * Math.sin(A)} r={16 + 30 * prog(t, a0, 0.45)} fill="none" stroke={AMBER} strokeWidth="4" opacity={1 - prog(t, a0, 0.45)} /></g>;
  });
  const shake = t > V.vol && t < V.bus ? Math.sin(t * 55) * 5 : 0;
  return (
    <AbsoluteFill style={outStyle(t, V.end)}>
      <Glow color="#FF453A" op={0.75 * prog(t, V.vol - 0.2, 0.5) * (1 - radar * 0.6)} />
      <Tag t={t}>02 · GRITA Y BUSCA</Tag>
      {/* radar */}
      <div style={{ position: "absolute", left: cx - 380, top: cy - 380, width: 760, height: 760, borderRadius: "50%", opacity: radar * 0.9,
        background: `conic-gradient(from ${sweep}deg, rgba(63,224,255,.0) 0deg, rgba(63,224,255,.0) 290deg, rgba(63,224,255,.45) 360deg)`,
        border: "3px solid rgba(63,224,255,.35)" }} />
      <Svg>
        <g opacity={radar * 0.5}>{[130, 250].map((r) => <circle key={r} cx={cx} cy={cy} r={r} fill="none" stroke={CYAN} strokeWidth="2" strokeDasharray="6 10" />)}</g>
        {blips}
        <g opacity={0.55 * prog(t, 0.1, 0.4) * (1 - radar)}><g transform="translate(870 560) scale(.42)"><Tower t={t} /></g></g>
        <Rings t={t} x={cx} y={P.y} color="#FF453A" n={5} period={0.8} maxR={220} width={lerp(pw, 8, 16)} from={V.vol - 0.1} to={V.bus - 0.3} />
        <g style={{ ...enterExit(t, sp(0.05), 0.05, 1e9, 100), translate: `${shake}px 0px` }}>
          <g transform={`translate(${P.x} ${P.y}) scale(${k})`}><Phone t={t} bars={1} heat={0.35 * pw} batt={0.7} /></g>
        </g>
      </Svg>
      {/* medidor de potencia */}
      <div style={{ position: "absolute", left: 150, width: 780, top: 1150, ...enterExit(t, sp(V.vol), V.vol, V.bus - 0.2) }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "Nunito", fontWeight: 900, fontSize: 38, color: "#F4F5F7", marginBottom: 14 }}>
          <span>potencia</span>
          <span style={{ ...serif, fontSize: 84, color: AMBER, lineHeight: 0.8 }}>×{mult}</span>
        </div>
        <div style={{ height: 34, borderRadius: 17, background: "#1E222B", overflow: "hidden" }}>
          <div style={{ width: `${lerp(pw, 2, 100)}%`, height: "100%", borderRadius: 17, background: `linear-gradient(90deg, ${AMBER}, #FF453A)`, boxShadow: "0 0 30px rgba(255,69,58,.6)" }} />
        </div>
      </div>
      <div style={{ ...chip(CYAN), left: 330, top: 1420, ...enterExit(t, sp(V.bus + 0.1), V.bus + 0.1) }}>📡 buscando antena…</div>
    </AbsoluteFill>
  );
};

// ======================= 03: calor en el chip =======================
export const R3: React.FC = () => {
  const t = useT(); const sp = useSpring();
  const V = { ene: W("r3", /^energia$/), sen: W("r3", /^senal$/), chip: W("r3", /^chip$/), cal: W("r3", /^calor$/), bat: W("r3", /^bateria$/), rap: W("r3", /^rapido$/), end: dur("r3") };
  const Y = 920, X0 = 330, XC = 540, X1 = 860;
  const flow = prog(t, V.ene - 0.2, 0.4);
  const hot = prog(t, V.cal - 0.2, 0.7);
  const level = lerp(prog(t, V.bat - 0.1, 1.6, INOUT), 0.85, 0.22);
  const parts = [];
  for (let i = 0; i < 22; i++) {
    const L = X1 - X0;
    const x = X0 + (((t - V.ene) * 420 + i * (L / 22)) % L + L) % L;
    const div = i % 2 === 0 && hot > 0;
    if (div && x > XC) {
      const up = (x - XC) / (X1 - XC);
      parts.push(<circle key={i} cx={XC + Math.sin(up * 9 + i) * 40} cy={Y - 130 - up * 330} r={13 - up * 6} fill={HOT} opacity={flow * hot * (1 - up)} style={{ filter: `drop-shadow(0 0 10px ${HOT})` }} />);
      if (hot < 1) parts.push(<circle key={`b${i}`} cx={x} cy={Y} r="11" fill={CYAN} opacity={flow * (1 - hot)} />);
    } else {
      parts.push(<circle key={i} cx={x} cy={Y} r="11" fill={x > XC && !div ? CYAN : "#9EF7B5"} opacity={flow * Math.min(1, (x - X0) / 40) * Math.min(1, (X1 - x) / 40)} style={{ filter: `drop-shadow(0 0 8px ${CYAN})` }} />);
    }
  }
  return (
    <AbsoluteFill style={outStyle(t, V.end)}>
      <Glow color={HOT} op={hot * 0.85} x={40} y={300} />
      <Tag t={t}>03 · EL CALOR</Tag>
      <Svg>
        <path d={`M${X0} ${Y} H ${X1}`} stroke="rgba(255,255,255,.12)" strokeWidth="26" strokeLinecap="round" />
        {parts}
        <g style={enterExit(t, sp(0.1), 0.1, 1e9, 80)}><g transform={`translate(110 ${Y - 55})`}><Battery level={level} /></g></g>
        <g style={enterExit(t, sp(V.ene - 0.1), V.ene - 0.1, 1e9, 80)}><g transform={`translate(${XC - 110} ${Y - 110})`}><Chip hot={hot} /></g></g>
        <g style={enterExit(t, sp(V.sen - 0.2), V.sen - 0.2, 1e9, 80)}><g transform={`translate(${X1 - 10} ${Y - 200}) scale(.42)`}><Tower t={t} /></g></g>
        <Rings t={t} x={X1 + 32} y={Y - 200} n={3} period={1} maxR={110} width={6} from={V.sen} to={V.end} />
      </Svg>
      <div style={{ ...chip(CYAN), left: 690, top: 1030, fontSize: 34, ...enterExit(t, sp(V.sen), V.sen) }}>📶 señal</div>
      <div style={{ ...chip(HOT, "#fff"), left: 420, top: 470, ...enterExit(t, sp(V.cal), V.cal) }}>🔥 calor</div>
      <div style={{ ...chip("#FF453A", "#fff"), left: 110, top: 1030, fontSize: 34, ...enterExit(t, sp(V.rap - 0.2), V.rap - 0.2) }}>🔋 se gasta</div>
    </AbsoluteFill>
  );
};

// ======================= CIERRE =======================
export const Cierre: React.FC = () => {
  const t = useT(); const sp = useSpring();
  const V = { ray: W("cierre", /^rayita$/), tra: W("cierre", /^trabajando$/), man: W("cierre", /^manana$/), end: dur("cierre") };
  const g = prog(t, V.tra - 0.2, 1.0, INOUT);
  const lift = prog(t, V.man - 0.45, 0.6, INOUT);
  const needle = lerp(g, -80, 70) + (g > 0.99 ? Math.sin(t * 30) * 3 : 0);
  const blink = 0.5 + 0.5 * Math.abs(Math.sin(t * 5));
  return (
    <AbsoluteFill>
      <Glow color={AMBER} op={0.8 * prog(t, 0.1, 0.5)} />
      <AbsoluteFill style={{ translate: `0px ${-lift * 260}px`, scale: `${1 - lift * 0.25}` }}>
        <Svg>
          <g style={enterExit(t, sp(0.05), 0.05, 1e9, 100)}>
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={330 + i * 115} y={1000 - (i + 1) * 95} width="85" height={(i + 1) * 95} rx="16"
                fill={i === 0 ? HOT : "rgba(255,255,255,.13)"} opacity={i === 0 ? blink : 1}
                style={i === 0 ? { filter: `drop-shadow(0 0 24px ${HOT})` } : undefined} />
            ))}
          </g>
          <g opacity={prog(t, V.tra - 0.3, 0.4)}>
            <path d="M330 1250 A 210 210 0 0 1 750 1250" stroke="#1E222B" strokeWidth="34" fill="none" strokeLinecap="round" />
            <path d="M330 1250 A 210 210 0 0 1 750 1250" stroke={`url(#ci-g)`} strokeWidth="34" fill="none" strokeLinecap="round" pathLength={100} strokeDasharray={`${g * 100} 200`} />
            <defs><linearGradient id="ci-g"><stop offset="0" stopColor="#34D399" /><stop offset=".55" stopColor={AMBER} /><stop offset="1" stopColor="#FF453A" /></linearGradient></defs>
            <g transform={`translate(540 1250) rotate(${needle})`}><path d="M-10 0 L 0 -175 L 10 0 Z" fill="#F4F5F7" /></g>
            <circle cx="540" cy="1250" r="22" fill="#F4F5F7" />
          </g>
        </Svg>
      </AbsoluteFill>
      <div style={{ ...chip(AMBER), left: 285, top: 1300, ...enterExit(t, sp(V.tra + 0.3), V.tra + 0.3, V.man - 0.4) }}>
        cuánto está <span style={{ ...serif, fontSize: 58 }}>trabajando</span>
      </div>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 1020, textAlign: "center", ...enterExit(t, sp(V.man), V.man) }}>
        <div style={{ ...serif, fontSize: 140, color: AMBER, lineHeight: 1 }}>mañana,</div>
        <div style={{ fontFamily: "Nunito", fontWeight: 900, fontSize: 46, color: "#F4F5F7", marginTop: 8 }}>otra cosa que ves todos los días</div>
      </div>
    </AbsoluteFill>
  );
};

export const INKC = INK;
