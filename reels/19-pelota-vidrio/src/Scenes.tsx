// Escenas del reel "La pelota y el vidrio roto" en estilo pop cómic.
import React from "react";
import { staticFile } from "remotion";
import { C, FONT, at, wt, sp, lin, clamp, mouth } from "./lib";
import { Person, Look } from "./Person";
import { Panel, Tag, Burst, Tick, Cross, PopBg, PopTitle } from "./UI";

export const LOGO = staticFile("conafeph-logo.png");
export const CAST: Record<string, Look> = {
  chepe: { skin: "#C98A62", hair: "#BDB8AE", shirt: "#B5473A", pants: "#3B3A40", hairStyle: "short", mustache: true, belly: true, glasses: true },
  keila: { skin: "#A86E4B", hair: "#1E1612", shirt: "#3B6EA8", pants: "#2A2A3A", hairStyle: "ponytail", shoes: "#111111" },
  nino1: { skin: "#A86E4B", hair: "#1E1612", shirt: "#4E9A6A", pants: "#2D3A5C", hairStyle: "short" },
  nino2: { skin: "#D9A07A", hair: "#3A2A22", shirt: "#D9863F", pants: "#2D3A5C", hairStyle: "curly" },
  asesora: { skin: "#C68A64", hair: "#21160F", shirt: C.green, pants: "#26324F", hairStyle: "long", glasses: true },
};
const GY = 600;
const O = { stroke: "#2B3F55", strokeWidth: 3, strokeLinejoin: "round" as const };

// pelota de fútbol
const Ball: React.FC<{ x: number; y: number; r?: number; rot?: number }> = ({ x, y, r = 20, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <circle r={r} fill={C.white} stroke={C.ink} strokeWidth={r * 0.2} />
    <polygon points={Array.from({ length: 5 }).map((_, i) => `${Math.cos(i * 1.2566 - 1.57) * r * 0.38},${Math.sin(i * 1.2566 - 1.57) * r * 0.38}`).join(" ")} fill={C.ink} />
  </g>
);

// ventana: entera, rota o repuesta (con brillo)
const Window: React.FC<{ x: number; y: number; w: number; h: number; broken?: number; fixed?: number; t: number }> = ({ x, y, w, h, broken = 0, fixed = 0, t }) => {
  const cx = x + w * 0.45, cy = y + h * 0.45;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={broken > 0 && fixed < 1 ? "#B9CBD8" : "#D8E9F5"} {...O} />
      {broken > 0 && fixed < 1 && <g opacity={1 - fixed}>
        <polygon points={`${cx - 26},${cy - 10} ${cx + 8},${cy - 30} ${cx + 30},${cy + 4} ${cx + 4},${cy + 30} ${cx - 24},${cy + 18}`} fill="#3A4A58" />
        {Array.from({ length: 8 }).map((_, i) => { const a = i * 0.785 + 0.3; const l = (0.55 + (i % 3) * 0.2) * Math.min(w, h) * 0.6 * clamp(broken); return <path key={i} d={`M${cx} ${cy} L${cx + Math.cos(a) * l} ${cy + Math.sin(a) * l * 0.8}`} stroke={C.ink} strokeWidth={4} />; })}
        {broken < 1 && Array.from({ length: 6 }).map((_, i) => <polygon key={i} points="0,-10 9,6 -8,8" fill="#CFEFFF" stroke={C.ink} strokeWidth={2} transform={`translate(${cx + (i - 3) * 30 * broken} ${cy + 140 * broken * broken + (i % 2) * 20}) rotate(${i * 60 + broken * 300})`} />)}
      </g>}
      {fixed > 0 && <path d={`M${x + 20} ${y + h - 20} L${x + 60} ${y + 20}`} stroke={C.white} strokeWidth={12} opacity={fixed * (0.6 + 0.4 * Math.sin(t * 5))} strokeLinecap="round" />}
      <path d={`M${x + w / 2} ${y} L${x + w / 2} ${y + h} M${x} ${y + h / 2} L${x + w} ${y + h / 2}`} stroke={C.ink} strokeWidth={6} />
    </g>
  );
};

// calle con la casa de don Chepe a la derecha
const Street: React.FC<{ t: number; broken?: number; fixed?: number; split?: number }> = ({ t, broken = 0, fixed = 0, split = 0 }) => (
  <g>
    <rect x={0} y={0} width={940} height={720} fill="#E7EEF5" />
    {/* casa de don Chepe */}
    <rect x={500} y={300} width={420} height={300} fill="#E9D8C4" {...O} />
    <polygon points="480,306 710,170 940,306" fill="#9A6B52" {...O} />
    <Window x={580} y={370} w={170} h={130} broken={broken} fixed={fixed} t={t} />
    <rect x={790} y={420} width={90} height={180} fill="#7A5A44" {...O} />
    {/* casa de doña Keila a la izquierda */}
    <rect x={-10} y={340} width={220} height={260} fill="#CFDCCB" {...O} />
    <polygon points="-30,346 100,250 230,346" fill="#6E8B6A" {...O} />
    <rect x={40} y={410} width={110} height={90} fill="#CFEFFF" {...O} />
    {/* calle */}
    <rect x={0} y={GY} width={940} height={120} fill="#6B7480" {...O} />
    {[40, 220, 400, 580, 760].map((x) => <rect key={x} x={x} y={GY + 56} width={110} height={12} fill={C.white} />)}
    {split > 0 && <path d={`M470 0 L440 120 L500 260 L450 420 L495 560 L460 720`} stroke={C.red} strokeWidth={8} opacity={clamp(split)} fill="none" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp(split)} />}
  </g>
);

// 0. PORTADA (primer cuadro del video)
export const Portada: React.FC<{ t: number }> = () => (
  <div style={{ position: "absolute", inset: 0 }}>
    <PopBg t={0} />
    <div style={{ position: "absolute", left: 100, width: 880, top: 300, display: "flex", justifyContent: "center", alignItems: "center", gap: 14 }}>
      <img src={LOGO} style={{ width: 64, height: 64 }} />
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 30, letterSpacing: 6, color: C.gold }}>CONVIVENCIA VECINAL</div>
    </div>
    <div style={{ position: "absolute", left: 100, width: 880, top: 400, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 112, lineHeight: 1.02, color: C.white, letterSpacing: -2 }}>
      Le rompieron<br /><span style={{ color: C.gold }}>el vidrio</span>
    </div>
    <div style={{ position: "absolute", left: 390, width: 300, top: 660, height: 6, borderRadius: 3, background: C.gold }} />
    <div style={{ position: "absolute", left: 140, top: 730, width: 800, height: 760, borderRadius: 30, background: "#E7EEF5", overflow: "hidden", boxShadow: "0 30px 60px rgba(0,0,0,0.35)" }}>
      <svg width={800} height={760}>
        <rect x={330} y={70} width={400} height={310} fill="#D8E9F5" stroke="#2B3F55" strokeWidth={6} />
        <polygon points="510,180 560,150 600,200 560,250 510,230" fill="#3A4A58" />
        {Array.from({ length: 9 }).map((_, i) => { const a = i * 0.7; return <path key={i} d={`M555 200 L${555 + Math.cos(a) * 180} ${200 + Math.sin(a) * 140}`} stroke="#2B3F55" strokeWidth={4} />; })}
        <path d="M530 70 L530 380 M330 225 L730 225" stroke="#2B3F55" strokeWidth={6} />
        <Ball x={640} y={600} r={50} rot={20} />
        <Person x={210} y={800} s={0.95} look={CAST.chepe} t={0.6} pose="akimbo" mood="angry" seed={1} />
      </svg>
    </div>
    <div style={{ position: "absolute", left: 540, top: 1560, translate: "-50% -50%", fontFamily: FONT, fontWeight: 800, fontSize: 56, color: C.navy, background: C.white, borderRadius: 14, padding: "12px 34px", boxShadow: "0 12px 30px rgba(0,0,0,0.3)", whiteSpace: "nowrap" }}>Y nadie quiere pagar</div>
  </div>
);

// 1. GANCHO: pelota, vidrio roto, dos vecinos de espaldas
export const Hook: React.FC<{ t: number }> = ({ t }) => {
  const L = at("hook"), pe = wt(L, "pelota"), vi = wt(L, "vidrio"), ve = wt(L, "vecinos");
  const k = (t - pe) / (vi - pe), bx = lin(t, pe, vi, 120, 650), by = 560 - Math.sin(clamp(k) * Math.PI) * 360 + (k > 1 ? 0 : 0) - lin(t, pe, vi, 0, 120);
  return (
    <Panel t={t} t0={0.1} shake={t > vi && t < vi + 0.35 ? 1 : 0} html={<>
      <Tag x={250} y={90} text="UNA PELOTA" t={t} t0={pe - 0.05} />
      <Tag x={700} y={90} text="UN VIDRIO ROTO" t={t} t0={vi} tone="red" rot={2} />
    </>}>
      <Street t={t} broken={lin(t, vi, vi + 0.6)} />
      {t < vi + 0.05 && <Ball x={bx} y={by} r={24} rot={t * 500} />}
      {t > ve - 0.2 && <>
        <Person x={330} y={GY + 40} s={0.32} look={CAST.keila} t={t} mood="angry" seed={4} pose="akimbo" />
        <Person x={620} y={GY + 40} s={0.32} flip look={CAST.chepe} t={t} mood="angry" seed={1} pose="akimbo" />
        <Burst x={470} y={260} text="GRR" t={t} t0={ve} r={80} />
      </>}
    </Panel>
  );
};

// 2. EL CASO: niños juegan en la calle y la pelota entra por la ventana
export const Caso: React.FC<{ t: number }> = ({ t }) => {
  const L = at("caso"), t0 = L.t - 0.2, fu = wt(L, "futbol"), ch = wt(L, "chepe"), ve = wt(L, "ventana");
  const kick = ve - 0.7, k = clamp((t - kick) / 0.7);
  const bx = t < kick ? 300 + Math.sin(t * 3) * 60 : 300 + k * 365, by = t < kick ? 575 - Math.abs(Math.sin(t * 6)) * 50 : 575 - Math.sin(k * Math.PI) * 260 - k * 140;
  return (
    <Panel t={t} t0={t0} shake={t > ve && t < ve + 0.35 ? 1 : 0} html={<>
      <Tag x={250} y={90} text="FÚTBOL EN LA CALLE" t={t} t0={fu - 0.1} />
      <Tag x={720} y={260} text="CASA DE DON CHEPE" t={t} t0={ch - 0.2} tone="white" rot={2} />
    </>}>
      <Street t={t} broken={lin(t, ve, ve + 0.6)} />
      <Person x={220} y={GY + 30} s={0.17} look={CAST.nino1} t={t} pose={t > kick - 0.2 && t < kick + 0.3 ? "cheer" : "idle"} mood="happy" seed={2} />
      <Person x={400} y={GY + 30} s={0.17} flip look={CAST.nino2} t={t} pose="cheer" poseK={0} mood={t > ve ? "worried" : "happy"} seed={5} />
      {t < ve + 0.05 && <Ball x={bx} y={by} r={16} rot={t * 600} />}
      {t > ve && <Burst x={665} y={200} text="¡CRASH!" t={t} t0={ve} r={90} />}
    </Panel>
  );
};

// 3. PLEITO: don Chepe con la pelota, doña Keila defiende a los niños
export const Pleito: React.FC<{ t: number }> = ({ t }) => {
  const A = at("pleito", 0), B = at("pleito", 1), t0 = A.t - 0.2, te = wt(A, "tercera"), ca = wt(B, "cancha");
  const aSpeak = t < B.t - 0.1;
  return (
    <Panel t={t} t0={t0} bg={C.paper} html={<>
      <Tag x={235} y={70} text="DON CHEPE" t={t} t0={t0 + 0.15} tone={aSpeak ? "ink" : "white"} />
      <Tag x={705} y={70} text="DOÑA KEILA" t={t} t0={t0 + 0.15} tone={aSpeak ? "white" : "ink"} rot={2} />
    </>}>
      <Burst x={235} y={230} text="¡3 VECES!" t={t} t0={te} r={95} />
      <Burst x={690} y={230} text="¡SIN CANCHA!" t={t} t0={ca - 0.1} r={100} col="#BFE7FF" />
      <Person x={235} y={930} s={0.68} look={CAST.chepe} t={t} pose={aSpeak ? "point" : "akimbo"} mood="angry" talk={mouth("chepe", t)} seed={1} />
      <Ball x={140} y={640} r={40} />
      <Person x={705} y={930} s={0.68} flip look={CAST.keila} t={t} pose={aSpeak ? "idle" : "shrug"} mood={aSpeak ? "worried" : "angry"} talk={mouth("keila", t)} seed={4} />
    </Panel>
  );
};

// 4. LOS DOS TIENEN RAZÓN: vidrio vs. cancha
export const Lados: React.FC<{ t: number }> = ({ t }) => {
  const L = at("lados"), t0 = L.t - 0.2, cu = wt(L, "cuesta"), ju = wt(L, "jugar");
  return (
    <Panel t={t} t0={t0} html={<>
      <Tag x={235} y={580} text="EL VIDRIO CUESTA" t={t} t0={cu - 0.3} />
      <Tag x={705} y={580} text="LOS NIÑOS JUEGAN" t={t} t0={ju - 0.6} rot={2} />
    </>}>
      <rect x={0} y={0} width={470} height={720} fill="#F6E9E6" />
      <rect x={470} y={0} width={470} height={720} fill="#E6F0E9" />
      <g opacity={sp(t, cu - 0.5)}><Window x={140} y={180} w={190} h={160} broken={1} t={t} /></g>
      <g opacity={sp(t, ju - 0.8)}>
        <rect x={560} y={200} width={290} height={170} fill="#8DB87A" {...O} />
        <path d="M705 200 L705 370" stroke={C.white} strokeWidth={5} /><circle cx={705} cy={285} r={36} fill="none" stroke={C.white} strokeWidth={5} />
        <Ball x={760} y={330} r={18} rot={t * 200} />
      </g>
      <Tick x={235} y={450} r={40} p={sp(t, cu)} />
      <Tick x={705} y={450} r={40} p={sp(t, ju)} />
      <circle cx={470} cy={360} r={56} fill={C.navy} />
      <text x={470} y={378} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={42} fill={C.gold}>VS</text>
    </Panel>
  );
};

// 5. LA REGLA: lista de sí / no
export const Regla: React.FC<{ t: number }> = ({ t }) => {
  const L = at("regla"), t0 = L.t - 0.2, da = wt(L, "dano"), pa = wt(L, "papas"), pe = wt(L, "pelota"), am = wt(L, "amenazar");
  const row = (y: number, text: string, t1: number, good: boolean) => {
    const p = sp(t, t1 - 0.15, 12);
    return p <= 0 ? null : (
      <div style={{ position: "absolute", left: 50, top: y, width: 840, height: 120, display: "flex", alignItems: "center", gap: 24, padding: "0 26px", boxSizing: "border-box", borderRadius: 18, background: good ? "#E6F0E9" : "#F6E9E6", opacity: clamp(p * 2), translate: `${(1 - p) * 120}px 0px` }}>
        <svg width={64} height={64} viewBox="-34 -34 68 68" style={{ flexShrink: 0 }}>{good ? <Tick x={0} y={0} r={30} p={sp(t, t1)} /> : <Cross x={0} y={0} r={30} p={sp(t, t1)} />}</svg>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 42, color: C.ink, lineHeight: 1.05 }}>{text}</div>
      </div>
    );
  };
  return (
    <Panel t={t} t0={t0} html={<>
      {row(40, "Quien causa el daño, lo repara", da, true)}
      {row(200, "Si es un niño, responden sus papás", pa, true)}
      {row(380, "Quedarse con la pelota", pe, false)}
      {row(540, "Amenazar a los niños", am, false)}
    </>}>
      <rect x={0} y={0} width={940} height={720} fill={C.white} />
    </Panel>
  );
};

// 6. EL ERROR: la guerra divide la colonia
export const Errar: React.FC<{ t: number }> = ({ t }) => {
  const L = at("error"), t0 = L.t - 0.2, gu = wt(L, "guerra"), gr = wt(L, "gritos"), de = wt(L, "decomisadas"), di = wt(L, "dividida");
  const st = sp(t, di + 0.3, 10);
  return (
    <Panel t={t} t0={t0} shake={t > gu && t < gu + 0.3 ? 1 : 0} html={st > 0 ? (
      <div style={{ position: "absolute", left: 470, top: 360, translate: "-50% -50%", scale: `${1.2 - 0.2 * st}`, opacity: clamp(st * 1.5), rotate: "0deg", fontFamily: FONT, fontWeight: 800, fontSize: 56, letterSpacing: 3, color: C.white, background: C.red, borderRadius: 14, padding: "10px 34px", boxShadow: "0 12px 30px rgba(0,0,0,0.25)" }}>ASÍ NO SE RESUELVE</div>
    ) : null}>
      <Street t={t} broken={1} split={lin(t, di - 0.2, di + 0.6)} />
      <Burst x={230} y={200} text="¡GRITOS!" t={t} t0={gr - 0.1} r={90} />
      {t > de - 0.2 && <g transform={`translate(700 520) scale(${sp(t, de - 0.2)})`}>
        <rect x={-80} y={-50} width={160} height={110} fill="#B07A45" {...O} />
        <Ball x={-30} y={-58} r={24} /><Ball x={25} y={-62} r={24} />
        <rect x={-24} y={-6} width={48} height={40} rx={6} fill="#777" {...O} /><path d="M-14 -6 L-14 -24 Q0 -40 14 -24 L14 -6" stroke={C.ink} strokeWidth={6} fill="none" />
      </g>}
      <Person x={200} y={GY + 40} s={0.26} look={CAST.keila} t={t} pose="point" mood="angry" seed={4} />
      <Person x={660} y={GY + 40} s={0.26} flip look={CAST.chepe} t={t} pose="point" mood="angry" seed={1} />
    </Panel>
  );
};

// 7. LA SOLUCIÓN: reponer el vidrio + espacio seguro para jugar
export const Solucion: React.FC<{ t: number }> = ({ t }) => {
  const L = at("solucion"), t0 = L.t - 0.2, re = wt(L, "reponen"), pa = wt(L, "patronato"), es = wt(L, "espacio");
  const field = sp(t, es - 0.2, 14);
  return (
    <Panel t={t} t0={t0} html={<>
      <Tag x={250} y={80} text="1 · REPONER EL VIDRIO" t={t} t0={re - 0.3} tone="green" />
      <Tag x={690} y={150} text="2 · ESPACIO PARA JUGAR" t={t} t0={es - 0.4} tone="green" rot={2} />
    </>}>
      <Street t={t} broken={1} fixed={lin(t, re, re + 1)} />
      {t > re && t < pa && <Tick x={665} y={330} r={34} p={sp(t, re + 0.6)} />}
      {field > 0 && <g transform={`translate(0 ${(1 - field) * 400})`}>
        <rect x={60} y={260} width={820} height={420} rx={20} fill="#8DB87A" {...O} />
        <path d="M470 260 L470 680" stroke={C.white} strokeWidth={6} /><circle cx={470} cy={470} r={70} fill="none" stroke={C.white} strokeWidth={6} />
        <rect x={60} y={400} width={70} height={140} fill="none" stroke={C.white} strokeWidth={6} /><rect x={810} y={400} width={70} height={140} fill="none" stroke={C.white} strokeWidth={6} />
        <Person x={300} y={600} s={0.2} look={CAST.nino1} t={t} pose="cheer" mood="happy" seed={2} />
        <Person x={620} y={600} s={0.2} flip look={CAST.nino2} t={t} pose="cheer" mood="happy" seed={5} />
        <Ball x={470 + Math.sin(t * 2.4) * 120} y={560 - Math.abs(Math.sin(t * 4.8)) * 80} r={18} rot={t * 400} />
      </g>}
    </Panel>
  );
};

// 8. QUÉ HACER: lista estilo cómic
export const Pasos: React.FC<{ t: number }> = ({ t }) => {
  const P = [at("pasos", 0), at("pasos", 1), at("pasos", 2)], t0 = P[0].t - 0.2;
  const steps = [
    { title: "Hablar con calma", sub: "y acordar quién repara", t1: wt(P[0], "hablar") },
    { title: "Espacio para jugar", sub: "gestionado por el patronato", t1: wt(P[1], "patronato") },
    { title: "Orientación en CONAFEPH", sub: "antes de que crezca", t1: wt(P[2], "orientacion") },
  ];
  const cur = t >= P[2].t - 0.15 ? 2 : t >= P[1].t - 0.15 ? 1 : 0;
  return (
    <Panel t={t} t0={t0} html={<>
      {steps.map((s, i) => {
        const p = sp(t, s.t1 - 0.4, 12), on = i === cur;
        return p <= 0 ? null : (
          <div key={i} style={{ position: "absolute", left: 40, top: 36 + i * 152, width: 860, height: 128, display: "flex", alignItems: "center", gap: 24, padding: "0 24px", boxSizing: "border-box", borderRadius: 18, background: on ? "#FFF4DC" : C.paper, borderLeft: on ? `10px solid ${C.gold}` : "10px solid transparent", opacity: clamp(p * 2) * (on ? 1 : 0.75), translate: `${(1 - p) * 120}px 0px`, scale: on ? "1.02" : "0.98" }}>
            <div style={{ width: 82, height: 82, borderRadius: 999, background: C.navy, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 800, fontSize: 46, flexShrink: 0 }}>{i + 1}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: C.ink, lineHeight: 1.05 }}>{s.title}</div>
              <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 30, color: C.sub, marginTop: 4 }}>{s.sub}</div>
            </div>
          </div>
        );
      })}
      {cur === 2 && <img src={LOGO} style={{ position: "absolute", left: 610, top: 510, width: 180, height: 180, scale: `${sp(t, P[2].t)}` }} />}
    </>}>
      <rect x={0} y={0} width={940} height={720} fill={C.white} />
      {cur === 2 && <Person x={330} y={950} s={0.62} look={CAST.asesora} t={t} pose="present" mood="happy" seed={5} />}
    </Panel>
  );
};

// 9. FINAL: vidrio nuevo, don Chepe devuelve la pelota
export const Final: React.FC<{ t: number }> = ({ t }) => {
  const L = at("final"), t0 = L.t - 0.2, k = lin(t, t0 + 0.6, t0 + 1.6);
  return (
    <Panel t={t} t0={t0}>
      <Street t={t} fixed={1} broken={1} />
      <Person x={620} y={GY + 40} s={0.27} flip look={CAST.chepe} t={t} pose="present" mood="happy" seed={1} />
      <Person x={250} y={GY + 40} s={0.17} look={CAST.nino1} t={t} pose="cheer" mood="happy" seed={2} />
      <Person x={160} y={GY + 40} s={0.27} look={CAST.keila} t={t} pose="wave" mood="happy" seed={4} />
      <Ball x={560 - k * 290} y={470 - Math.sin(k * Math.PI) * 160 + k * 60} r={18} rot={t * 300} />
    </Panel>
  );
};

// 10. CIERRE con logo
export const Cierre: React.FC<{ t: number }> = ({ t }) => {
  const L = at("cierre"), t0 = L.t - 0.2, p = sp(t, t0, 12), q = lin(t, t0 + 0.4, t0 + 1);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", left: 540, top: 820, width: 560, height: 560, translate: "-50% -50%", scale: `${p}`, borderRadius: 999, background: C.white, boxShadow: "0 30px 60px rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <img src={LOGO} style={{ width: 480, height: 480 }} />
      </div>
      <div style={{ position: "absolute", left: 100, width: 880, top: 1150, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 92, color: C.white, letterSpacing: 3, opacity: q }}>CONAFEPH</div>
      <div style={{ position: "absolute", left: 100, width: 880, top: 1265, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 40, color: C.gold, opacity: q }}>Orientación para patronatos y comunidades</div>
    </div>
  );
};
