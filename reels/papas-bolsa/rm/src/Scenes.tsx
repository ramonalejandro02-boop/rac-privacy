import React from "react";
import { AbsoluteFill } from "remotion";
import { IN, INOUT, W, dur, enterExit, lerp, prog, serif, useSpring, useT } from "./lib";
import { BLACK, BLUE, Bag, Crisp, GREEN, Mol, PAPER, RED, Truck, YEL } from "./parts";

export const card = (bg = "#fff", fg = BLACK): React.CSSProperties => ({
  position: "absolute", display: "flex", alignItems: "center", gap: 12, padding: "14px 28px", borderRadius: 18,
  background: bg, color: fg, border: `6px solid ${BLACK}`, boxShadow: `10px 10px 0 ${BLACK}`,
  fontFamily: "Nunito", fontWeight: 900, fontSize: 42, whiteSpace: "nowrap",
});
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>{children}</svg>
);
const outStyle = (t: number, end: number): React.CSSProperties => {
  const o = prog(t, end - 0.25, 0.23, IN);
  return { opacity: 1 - o, translate: `0px ${-o * 60}px` };
};
/** sello que cae de golpe */
const stamp = (t: number, a: number, b = 1e9): React.CSSProperties => {
  const p = prog(t, a, 0.22, IN), o = prog(t, b, 0.2, IN);
  return { opacity: Math.min(1, p * 3) * (1 - o), scale: `${lerp(p, 2.4, 1)}`, filter: `blur(${(1 - p) * 8}px)` };
};
/** número de sección gigante de fondo */
const BigNum: React.FC<{ t: number; n: string; color: string }> = ({ t, n, color }) => (
  <div style={{ position: "absolute", right: 70, top: 430, fontFamily: "Nunito", fontWeight: 1000, fontSize: 420, lineHeight: 0.8, letterSpacing: -20,
    color: "transparent", WebkitTextStroke: `5px ${color}`, opacity: 0.35 * prog(t, 0, 0.5), translate: `${(1 - prog(t, 0, 0.9)) * 120}px 0px` }}>{n}</div>
);
const Label: React.FC<{ t: number; children: React.ReactNode; color?: string }> = ({ t, children, color = YEL }) => (
  <div style={{ ...card(color), left: 110, top: 500, fontSize: 32, padding: "8px 20px", borderRadius: 12, boxShadow: `6px 6px 0 ${BLACK}`, border: `4px solid ${BLACK}`,
    fontFamily: "JetBrains Mono", fontWeight: 800, opacity: prog(t, 0.05, 0.3), translate: `${lerp(prog(t, 0.05, 0.6), -220, 0)}px 0px` }}>{children}</div>
);
// papas apiladas en el fondo de la bolsa (coords de la bolsa)
const PILE: [number, number, number][] = [[80, 420, -20], [160, 425, 15], [250, 418, -5], [300, 400, 30], [110, 380, 40], [200, 385, -30], [270, 360, 10], [140, 340, -12], [220, 330, 25], [90, 320, 5]];
const Pile: React.FC<{ broken?: number; burnt?: number }> = ({ broken = 0, burnt = 0 }) => (
  <g>{PILE.map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y})`}><Crisp rot={r} s={0.85} broken={broken > 0.5} burnt={burnt} /></g>)}</g>
);

// ======================= GANCHO =======================
export const Hook: React.FC = () => {
  const t = useT(); const sp = useSpring();
  const V = { vac: W("hook", /^vacias$/), eng: W("hook", /^engano$/), aire: W("hook", /^aire$/, 1), end: dur("hook") };
  const drop = sp(-0.3, 9, 0.8, 170);
  const squash = 1 + 0.25 * Math.sin(Math.min(1, t / 0.6) * Math.PI) * (1 - Math.min(1, t / 0.6));
  const xr = prog(t, V.vac - 0.2, 0.5);
  const BX = 335, BY = 640, K = 1.15;
  const half = prog(t, V.vac + 0.1, 0.5);
  return (
    <AbsoluteFill style={outStyle(t, V.end)}>
      <Svg>
        <g style={{ translate: `0px ${lerp(Math.min(drop, 1.1), -1300, 0)}px` }}>
          <g transform={`translate(${BX} ${BY}) scale(${K})`}>
            <g transform={`translate(180 450) scale(${1 / squash} ${squash}) translate(-180 -450)`}>
              <Bag xray={xr} id="hk"><Pile /></Bag>
            </g>
          </g>
        </g>
        {/* corchete de la parte vacía */}
        <g opacity={half}>
          <path d={`M${BX + 455} ${BY + 70} h 30 v ${320 * half} h -30`} stroke={RED} strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {/* tachado de "aire" */}
        <g opacity={prog(t, V.aire - 0.6, 0.2)}>
          <text x={BX + 207} y={BY + 240} textAnchor="middle" fontFamily="Nunito" fontWeight="1000" fontSize="84" fill={BLACK}>AIRE</text>
          <path d={`M${BX + 80} ${BY + 228} L ${BX + 80 + 250 * prog(t, V.aire - 0.05, 0.25)} ${BY + 205}`} stroke={RED} strokeWidth="14" strokeLinecap="round" />
        </g>
      </Svg>
      <div style={{ ...card(RED, "#fff"), left: 790, top: 800, fontSize: 40, rotate: "6deg", ...enterExit(t, sp(V.vac + 0.3), V.vac + 0.3, V.eng - 0.2) }}>½</div>
      <div style={{ position: "absolute", left: 140, top: 1270, ...stamp(t, V.eng - 0.05) }}>
        <div style={{ padding: "6px 30px", border: `10px solid ${RED}`, borderRadius: 16, color: RED, fontFamily: "Nunito", fontWeight: 1000, fontSize: 104, letterSpacing: -3, rotate: "-7deg", background: "rgba(244,238,227,.85)" }}>¿ENGAÑO?</div>
      </div>
    </AbsoluteFill>
  );
};

// ======================= 01: nitrógeno =======================
export const R1: React.FC = () => {
  const t = useT(); const sp = useSpring();
  const V = { nit: W("r1", /^nitrogeno$/), och: W("r1", /^ochenta$/), res: W("r1", /^respiras$/), sab: W("r1", /^sabor$/), olor: W("r1", /^olor$/), end: dur("r1") };
  const pie = prog(t, V.och - 0.2, 1.1, INOUT);
  const BX = 130, BY = 620, K = 0.85;
  const mols = [[100, 120], [230, 110], [160, 200], [270, 230], [90, 250]].map(([x, y], i) => (
    <g key={i} transform={`translate(${x + Math.sin(t * 2 + i) * 14} ${y + Math.cos(t * 1.7 + i * 2) * 12})`} opacity={prog(t, V.nit - 0.2 + i * 0.08, 0.3)}>
      <Mol kind="N" rot={(t * 40 + i * 70) % 360} s={0.75} />
    </g>
  ));
  return (
    <AbsoluteFill style={outStyle(t, V.end)}>
      <BigNum t={t} n="01" color={BLUE} />
      <Label t={t}>01 · NITRÓGENO</Label>
      <Svg>
        <g style={enterExit(t, sp(0.05), 0.05, 1e9, 90)}>
          <g transform={`translate(${BX} ${BY}) scale(${K})`}><Bag xray={1} id="r1"><Pile />{mols}</Bag></g>
        </g>
        {/* tarta 78 % */}
        <g style={enterExit(t, sp(V.och - 0.3), V.och - 0.3, 1e9, 90)}>
          <circle cx="800" cy="840" r="150" fill={BLACK} transform="translate(12 12)" />
          <circle cx="800" cy="840" r="150" fill="#fff" stroke={BLACK} strokeWidth="7" />
          <circle cx="800" cy="840" r="75" fill="none" stroke={BLUE} strokeWidth="150" pathLength={100} strokeDasharray={`${pie * 78} 200`} transform="rotate(-90 800 840)" />
          <circle cx="800" cy="840" r="150" fill="none" stroke={BLACK} strokeWidth="7" />
          <rect x="690" y="1010" width="220" height="76" rx="14" fill={YEL} stroke={BLACK} strokeWidth="6" />
          <text x="800" y="1064" textAnchor="middle" fontFamily="Nunito" fontWeight="1000" fontSize="50" fill={BLACK}>{Math.round(pie * 78)} %</text>
        </g>
      </Svg>
      <div style={{ ...card(BLUE, "#fff"), left: 640, top: 1110, fontSize: 36, ...enterExit(t, sp(V.res - 0.2), V.res - 0.2) }}>del aire 🫁</div>
      <div style={{ ...card("#fff"), left: 170, top: 1240, ...enterExit(t, sp(V.sab - 0.1), V.sab - 0.1) }}>👅 <span style={{ color: RED }}>✕</span></div>
      <div style={{ ...card("#fff"), left: 420, top: 1240, ...enterExit(t, sp(V.olor - 0.1), V.olor - 0.1) }}>👃 <span style={{ color: RED }}>✕</span></div>
      <div style={{ ...card(GREEN, "#fff"), left: 660, top: 1240, fontSize: 36, ...enterExit(t, sp(V.olor + 0.25), V.olor + 0.25) }}>inofensivo</div>
    </AbsoluteFill>
  );
};

// ======================= 02: el oxígeno =======================
export const R2: React.FC = () => {
  const t = useT(); const sp = useSpring();
  const V = { ox: W("r2", /^oxigeno$/), ene: W("r2", /^enemigo$/), ran: W("r2", /^rancio$/), cru: W("r2", /^crujiente$/), sac: W("r2", /^sacan$/), end: dur("r2") };
  const att = prog(t, V.ene - 0.2, 1.0, INOUT);
  const burnt = prog(t, V.ran - 0.1, 0.8);
  const sw = prog(t, V.sac - 0.4, 0.5, INOUT); // cambia a la bolsa
  const CX = 540, CY = 860;
  const ox = [0, 1, 2, 3, 4].map((i) => {
    const a = (i / 5) * Math.PI * 2 + t * 0.9;
    const r = lerp(att, 330, 150) + Math.sin(t * 6 + i) * 10;
    return <g key={i} transform={`translate(${CX + r * Math.cos(a)} ${CY + r * Math.sin(a) * 0.8})`} opacity={prog(t, V.ox - 0.2 + i * 0.07, 0.3)}><Mol kind="O" face rot={Math.sin(t * 5 + i) * 20} s={0.9} /></g>;
  });
  const stink = [0, 1, 2].map((i) => {
    const ph = (t * 0.9 + i / 3) % 1;
    return <path key={i} d={`M${CX - 60 + i * 60} ${CY - 90 - ph * 120} q -14 -22 0 -44 q 14 -22 0 -44`} stroke={GREEN} strokeWidth="9" fill="none" strokeLinecap="round" opacity={burnt * (1 - ph)} />;
  });
  const BX = 360, BY = 640;
  const outO = prog(t, V.sac - 0.1, 1.2);
  return (
    <AbsoluteFill style={outStyle(t, V.end)}>
      <BigNum t={t} n="02" color={RED} />
      <Label t={t} color={RED}>02 · EL ENEMIGO</Label>
      <AbsoluteFill style={{ opacity: 1 - sw, scale: `${1 - sw * 0.2}` }}>
        <Svg>
          {stink}
          <g transform={`translate(${CX} ${CY}) rotate(${Math.sin(t * 1.5) * 4})`} style={enterExit(t, sp(0.1), 0.1, 1e9, 80)}>
            <circle r="230" fill="#fff" stroke={BLACK} strokeWidth="7" />
            <g transform="scale(2.6)"><Crisp burnt={burnt} /></g>
            {/* gota de aceite */}
            <path d={`M40 -10 q 26 34 0 52 q -26 -18 0 -52 Z`} fill="#C9A227" stroke={BLACK} strokeWidth="5" opacity={burnt} transform={`translate(${-20} ${burnt * 30})`} />
          </g>
          {ox}
        </Svg>
        <div style={{ position: "absolute", left: 600, top: 1110, ...stamp(t, V.cru - 0.05) }}>
          <div style={{ padding: "4px 24px", border: `8px solid ${BLACK}`, borderRadius: 14, fontFamily: "Nunito", fontWeight: 1000, fontSize: 64, color: BLACK, rotate: "8deg", background: YEL, position: "relative" }}>
            ¡CRUNCH!
            <div style={{ position: "absolute", left: -10, right: -10, top: "50%", height: 12, background: RED, rotate: "-8deg", scale: `${prog(t, V.cru + 0.25, 0.2)} 1`, transformOrigin: "0 50%" }} />
          </div>
        </div>
        <div style={{ ...card(GREEN, "#fff"), left: 130, top: 1160, ...enterExit(t, sp(V.ran), V.ran) }}>🤢 rancio</div>
      </AbsoluteFill>
      {/* la bolsa: sale el oxígeno, entra nitrógeno */}
      <AbsoluteFill style={{ opacity: sw }}>
        <Svg>
          <g transform={`translate(${BX} ${BY})`}>
            <Bag xray={1} id="r2"><Pile />
              {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${100 + i * 55 + Math.sin(t * 3 + i) * 10} ${lerp(prog(t, V.sac + i * 0.15, 0.6), 340, 160 + (i % 2) * 60)})`} opacity={prog(t, V.sac + i * 0.15, 0.3)}><Mol kind="N" s={0.7} rot={t * 60 + i * 40} /></g>)}
            </Bag>
            {[0, 1, 2].map((i) => {
              const p = prog(t, V.sac - 0.1 + i * 0.15, 0.9);
              return <g key={i} transform={`translate(${110 + i * 70} ${lerp(p, 200, -260)})`} opacity={(1 - p) * Math.min(1, outO * 3)}><Mol kind="O" face s={0.7} /></g>;
            })}
            <path d="M180 -40 V -200 m -30 30 l 30 -30 l 30 30" stroke={RED} strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={outO * (1 - prog(t, V.end - 0.6, 0.3))} />
          </g>
        </Svg>
        <div style={{ ...card(RED, "#fff"), left: 130, top: 1210, fontSize: 36, ...enterExit(t, sp(V.sac + 0.1), V.sac + 0.1) }}>O₂ fuera</div>
        <div style={{ ...card(BLUE, "#fff"), left: 640, top: 1210, fontSize: 36, ...enterExit(t, sp(V.sac + 0.35), V.sac + 0.35) }}>N₂ dentro</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ======================= 03: almohada =======================
export const R3: React.FC = () => {
  const t = useT(); const sp = useSpring();
  const V = { alm: W("r3", /^almohada$/), apr: W("r3", /^aprieta$/), emp: W("r3", /^empuja$/), col: W("r3", /^colchon$/), cam: W("r3", /^camion$/), mig: W("r3", /^migajas$/), end: dur("r3") };
  const press = prog(t, V.apr - 0.15, 0.45, INOUT);
  const back = sp(V.emp - 0.1, 7, 0.6, 160);
  const sq = 1 + 0.32 * press * (1 - Math.min(back, 1.15));
  const sw = prog(t, V.col - 0.3, 0.5, INOUT);
  const bump = Math.abs(Math.sin(t * 7)) * 18;
  const BX = 360, BY = 700;
  return (
    <AbsoluteFill style={outStyle(t, V.end)}>
      <BigNum t={t} n="03" color={GREEN} />
      <Label t={t} color={GREEN}>03 · LA ALMOHADA</Label>
      <AbsoluteFill style={{ opacity: 1 - sw }}>
        <Svg>
          {/* prensa */}
          <g transform={`translate(0 ${lerp(press, -150, 0) - (sq - 1) * 0 + lerp(Math.min(back, 1), 0, -50) * press})`} opacity={prog(t, V.apr - 0.4, 0.2)}>
            <rect x="430" y="590" width="420" height="110" rx="14" fill={BLACK} transform="translate(12 12)" />
            <rect x="430" y="590" width="420" height="110" rx="14" fill={YEL} stroke={BLACK} strokeWidth="7" />
            <text x="640" y="665" textAnchor="middle" fontFamily="Nunito" fontWeight="1000" fontSize="54" fill={BLACK}>⬇ PRESIÓN</text>
          </g>
          <g style={enterExit(t, sp(0.05), 0.05, 1e9, 90)}>
            <g transform={`translate(${BX} ${BY})`}>
              <g transform={`translate(180 460) scale(${1 + (sq - 1) * 0.6} ${1 / sq}) translate(-180 -460)`}><Bag squash={sq} id="r3" /></g>
            </g>
          </g>
          {[0, 1].map((i) => <path key={i} d={`M${i ? 870 : 210} 1000 v -${120 * prog(t, V.emp, 0.4)} m -22 30 l 22 -30 l 22 30`} stroke={BLUE} strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={prog(t, V.emp, 0.2)} />)}
        </Svg>
        <div style={{ ...card("#fff"), left: 150, top: 1220, ...enterExit(t, sp(V.alm), V.alm, V.apr - 0.2) }}>🛏️ una <span style={{ ...serif, fontSize: 60 }}>almohada</span></div>
        <div style={{ ...card(BLUE, "#fff"), left: 300, top: 1220, ...enterExit(t, sp(V.emp + 0.1), V.emp + 0.1) }}>el gas empuja ⬆</div>
      </AbsoluteFill>
      {/* camión: con gas vs sin gas */}
      <AbsoluteFill style={{ opacity: sw }}>
        <Svg>
          <path d={`M100 1010 ${Array.from({ length: 18 }, (_, i) => `Q ${130 + i * 50} ${i % 2 ? 990 : 1030} ${150 + i * 50} 1010`).join(" ")}`} stroke={BLACK} strokeWidth="7" fill="none" />
          <g transform={`translate(${lerp(sw, -600, 220)} ${720 - bump})`}><Truck>
            <g transform="translate(40 20) scale(.38)"><Bag id="tr" /></g>
            <g transform="translate(180 20) scale(.38)"><Bag id="tr2" /></g>
          </Truck></g>
          <g opacity={prog(t, V.mig - 0.3, 0.3)}>
            <rect x="140" y="1100" width="360" height="200" rx="18" fill={BLACK} transform="translate(10 10)" /><rect x="140" y="1100" width="360" height="200" rx="18" fill="#fff" stroke={BLACK} strokeWidth="6" />
            <text x="320" y="1150" textAnchor="middle" fontFamily="JetBrains Mono" fontWeight="800" fontSize="30" fill={RED}>SIN GAS</text>
            {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${200 + i * 80} ${1230 + (i % 2) * 20})`}><Crisp broken s={0.45} rot={i * 50} /></g>)}
            <rect x="580" y="1100" width="360" height="200" rx="18" fill={BLACK} transform="translate(10 10)" /><rect x="580" y="1100" width="360" height="200" rx="18" fill="#fff" stroke={BLACK} strokeWidth="6" />
            <text x="760" y="1150" textAnchor="middle" fontFamily="JetBrains Mono" fontWeight="800" fontSize="30" fill={GREEN}>CON GAS</text>
            {[0, 1, 2].map((i) => <g key={i} transform={`translate(${660 + i * 95} ${1235})`}><Crisp s={0.6} rot={i * 25 - 20} /></g>)}
          </g>
        </Svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ======================= CIERRE =======================
export const Cierre: React.FC = () => {
  const t = useT(); const sp = useSpring();
  const V = { pro: W("cierre", /^protegida$/), fab: W("cierre", /^fabrica$/), man: W("cierre", /^manos$/), mn: W("cierre", /^manana$/), end: dur("cierre") };
  const lift = prog(t, V.mn - 0.45, 0.6, INOUT);
  const route = prog(t, V.fab - 0.2, V.man - V.fab + 0.3, INOUT);
  const icons: [string, number][] = [["🏭", 0], ["🚚", 0.5], ["🖐️", 1]];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ translate: `0px ${-lift * 230}px`, scale: `${1 - lift * 0.3}` }}>
        <Svg>
          <g style={enterExit(t, sp(0.05), 0.05, 1e9, 90)}>
            <g transform={`translate(360 560) rotate(${Math.sin(t * 2) * 2} 180 250)`}><Bag id="ci" /></g>
          </g>
          <g opacity={prog(t, V.fab - 0.4, 0.3)}>
            <path d="M200 1150 H 880" stroke="#CFC6B5" strokeWidth="10" strokeLinecap="round" strokeDasharray="2 22" />
            <path d="M200 1150 H 880" stroke={BLACK} strokeWidth="10" strokeLinecap="round" pathLength={100} strokeDasharray={`${route * 100} 200`} />
          </g>
        </Svg>
        {icons.map(([ic, at], i) => (
          <div key={i} style={{ ...card(route >= at - 0.02 ? YEL : "#fff"), left: 200 + at * 680 - 55, top: 1095, width: 110, height: 110, justifyContent: "center", padding: 0, fontSize: 56,
            ...enterExit(t, sp(V.fab - 0.4 + i * 0.1), V.fab - 0.4 + i * 0.1) }}>{ic}</div>
        ))}
        <div style={{ position: "absolute", left: 250, top: 860, ...stamp(t, V.pro - 0.05) }}>
          <div style={{ padding: "6px 30px", border: `10px solid ${GREEN}`, borderRadius: 16, color: GREEN, fontFamily: "Nunito", fontWeight: 1000, fontSize: 96, rotate: "-8deg", background: "rgba(244,238,227,.9)" }}>PROTEGIDA</div>
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 1060, textAlign: "center", ...enterExit(t, sp(V.mn), V.mn) }}>
        <div style={{ ...serif, fontSize: 150, color: RED, lineHeight: 1 }}>mañana,</div>
        <div style={{ fontFamily: "Nunito", fontWeight: 900, fontSize: 46, color: BLACK, marginTop: 8 }}>otra cosa que ves todos los días</div>
      </div>
    </AbsoluteFill>
  );
};

export { PAPER };
