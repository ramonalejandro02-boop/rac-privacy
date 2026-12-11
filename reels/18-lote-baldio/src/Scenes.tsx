// Escenas del reel "El lote baldío" en estilo ficha didáctica (encabezado fijo + tarjeta).
import React from "react";
import { staticFile } from "remotion";
import { C, FONT, at, wt, sp, lin, clamp, mouth } from "./lib";
import { Person, Look } from "./Person";
import { Card, Tag, Tick, Cross } from "./UI";

export const LOGO = staticFile("conafeph-logo.png");
export const CAST: Record<string, Look> = {
  lidia: { skin: "#C4875F", hair: "#8F8A82", shirt: "#7B5EA7", pants: "#3A2A4A", hairStyle: "bun", dress: true, glasses: true, shoes: "#4A2A3A" },
  nieto: { skin: "#C4875F", hair: "#1E1612", shirt: "#F2A93B", pants: "#2F4B7C", hairStyle: "short" },
  wilmer: { skin: "#9A6444", hair: "#1F1814", shirt: "#2E7D8C", pants: "#3B3A40", hairStyle: "short", mustache: true },
  vecina: { skin: "#E0AE88", hair: "#5A3A22", shirt: "#D9604A", pants: "#2F3E5C", hairStyle: "ponytail" },
  asesor: { skin: "#B97A55", hair: "#2B211E", shirt: C.acc, pants: "#26324F", hairStyle: "short", glasses: true, beard: true },
};
const GY = 600; // suelo dentro de la tarjeta

// zancudo
const Mosq: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={-5} cy={-6} rx={9} ry={4 + 3 * Math.abs(Math.sin(t * 60))} fill="rgba(160,170,190,0.7)" />
    <ellipse cx={5} cy={-6} rx={9} ry={4 + 3 * Math.abs(Math.sin(t * 60 + 1))} fill="rgba(160,170,190,0.7)" />
    <ellipse cx={0} cy={0} rx={10} ry={4} fill="#2A2A35" />
    <path d="M-10 0 L-18 3" stroke="#2A2A35" strokeWidth={2} />
  </g>
);
const Swarm: React.FC<{ t: number; n: number; cx?: number; cy?: number; rx?: number; ry?: number }> = ({ t, n, cx = 470, cy = 430, rx = 220, ry = 90 }) => (
  <g>{Array.from({ length: Math.round(n) }).map((_, i) => (
    <Mosq key={i} t={t + i} x={cx + Math.sin(t * (0.9 + (i % 5) * 0.2) + i * 1.7) * rx * (0.4 + (i % 3) * 0.3)} y={cy + Math.cos(t * (1.1 + (i % 4) * 0.25) + i) * ry * (0.5 + (i % 2) * 0.5)} />
  ))}</g>
);

// el lote entre dos casas: monte, llantas, basura y agua estancada
const Lot: React.FC<{ t: number; grass?: number; junk?: number; water?: number; mosq?: number; fire?: number; smoke?: number; clean?: number; plants?: number }> = ({ t, grass = 1, junk = 1, water = 0, mosq = 0, fire = 0, smoke = 0, clean = 0, plants = 0 }) => (
  <g>
    <rect x={0} y={GY} width={940} height={120} fill="#E6DCC8" />
    <rect x={200} y={GY} width={540} height={120} fill="#D8CBAE" />
    {/* casa de la izquierda (doña Lidia) y de la derecha */}
    <rect x={0} y={380} width={190} height={220} fill="#E8DDF2" />
    <rect x={-10} y={366} width={210} height={18} rx={4} fill="#6A4E8E" />
    <rect x={40} y={440} width={90} height={74} rx={6} fill="#CFC0E6" stroke="#6A4E8E" strokeWidth={6} />
    <rect x={750} y={392} width={190} height={208} fill="#DCEEF0" />
    <rect x={740} y={378} width={210} height={18} rx={4} fill="#2E7D8C" />
    <rect x={810} y={450} width={90} height={74} rx={6} fill="#BFE0E4" stroke="#2E7D8C" strokeWidth={6} />
    {/* llantas y bolsas */}
    {junk > 0 && <g opacity={clamp(junk)} transform={`translate(${(1 - clamp(junk)) * 200} 0)`}>
      <ellipse cx={330} cy={588} rx={46} ry={18} fill="#2A2A30" /><ellipse cx={330} cy={586} rx={24} ry={8} fill={water > 0 ? "#6FB7E8" : "#4A4A52"} />
      <ellipse cx={590} cy={592} rx={42} ry={16} fill="#2A2A30" /><ellipse cx={590} cy={590} rx={22} ry={7} fill={water > 0 ? "#6FB7E8" : "#4A4A52"} />
      <path d="M440 600 Q430 560 455 552 Q480 545 488 575 Q495 600 440 600 Z" fill="#3E5A3A" />
      <path d="M492 600 Q490 572 510 570 Q530 572 528 600 Z" fill="#2F4A2C" />
      <rect x={640} y={572} width={30} height={28} rx={4} fill="#C9C2B4" />
    </g>}
    {/* charcos */}
    {water > 0 && <g opacity={clamp(water)}><ellipse cx={400} cy={608} rx={50 * water} ry={7} fill="#6FB7E8" /><ellipse cx={660} cy={612} rx={40 * water} ry={6} fill="#6FB7E8" /></g>}
    {/* monte */}
    {grass > 0.02 && Array.from({ length: 62 }).map((_, i) => {
      const x = 205 + i * 8.6, h = (70 + ((i * 37) % 80)) * grass, b = i % 2 ? 10 : -8;
      return <path key={i} d={`M${x - 5} ${GY} Q${x} ${GY - h * 0.6} ${x + b} ${GY - h} Q${x + 3} ${GY - h * 0.5} ${x + 5} ${GY} Z`} fill={i % 3 ? "#6E9B3A" : "#4F7A2A"} />;
    })}
    {/* plantas y grama cortada */}
    {clean > 0 && <rect x={200} y={GY - 10 * clean} width={540} height={10 * clean} fill="#8DBB52" />}
    {plants > 0 && [280, 470, 660].map((x, k) => (
      <g key={k} transform={`translate(${x} ${GY - 8}) scale(${clamp(plants)})`}>
        <path d="M0 0 L0 -50" stroke="#5E8C34" strokeWidth={6} /><ellipse cx={-14} cy={-40} rx={16} ry={8} fill="#7FB24A" transform="rotate(-30 -14 -40)" /><ellipse cx={14} cy={-52} rx={16} ry={8} fill="#7FB24A" transform="rotate(30 14 -52)" />
        <circle cx={0} cy={-58} r={9} fill={["#F2C230", "#E86A8E", "#F2C230"][k]} />
      </g>
    ))}
    {/* fuego y humo */}
    {fire > 0 && [260, 340, 420, 500, 580, 660].map((x, k) => {
      const f = clamp(fire * 1.6 - k * 0.12), h = (70 + 30 * Math.sin(t * 13 + k * 2)) * f;
      return f <= 0 ? null : <g key={k}><path d={`M${x - 26} ${GY} Q${x - 20} ${GY - h * 0.6} ${x} ${GY - h} Q${x + 22} ${GY - h * 0.55} ${x + 26} ${GY} Z`} fill="#F26B1D" /><path d={`M${x - 13} ${GY} Q${x - 8} ${GY - h * 0.4} ${x} ${GY - h * 0.6} Q${x + 10} ${GY - h * 0.35} ${x + 13} ${GY} Z`} fill="#FFC94A" /></g>;
    })}
    {smoke > 0 && Array.from({ length: 12 }).map((_, i) => {
      const ph = (t * 0.35 + i / 12) % 1;
      return <circle key={i} cx={300 + (i % 6) * 70 - ph * 260} cy={GY - 90 - ph * 420} r={30 + ph * 60} fill="#8A8A92" opacity={(1 - ph) * 0.55 * clamp(smoke)} />;
    })}
    {mosq > 0 && <Swarm t={t} n={mosq} />}
  </g>
);

// 1. EL CASO: el nieto con dengue y el criadero al lado
export const Hook: React.FC<{ t: number }> = ({ t }) => {
  const L = at("hook"), de = wt(L, "dengue"), cr = wt(L, "criadero"), lo = wt(L, "lote");
  return (
    <Card t={t} t0={0} html={<>
      <Tag x={130} y={320} text="DOÑA LIDIA" t={t} t0={0.3} />
      <Tag x={190} y={665} text="NIETO CON DENGUE" t={t} t0={de - 0.1} tone="red" />
      <Tag x={470} y={290} text="CRIADERO DE ZANCUDOS" t={t} t0={cr} tone="red" />
      <Tag x={560} y={665} text="LOTE BALDÍO" t={t} t0={lo - 0.1} tone="soft" />
    </>}>
      <Lot t={t} mosq={lin(t, cr - 0.3, cr + 1.2, 0, 14)} water={1} />
      <Person x={110} y={GY} s={0.22} look={CAST.lidia} t={t} pose="idle" mood="worried" seed={3} />
      <Person x={165} y={GY} s={0.13} flip look={CAST.nieto} t={t} pose="idle" mood="worried" seed={6} />
    </Card>
  );
};

// 2. Monte, llantas y basura que juntan agua
export const Caso: React.FC<{ t: number }> = ({ t }) => {
  const L = at("caso"), t0 = L.t - 0.25, ci = wt(L, "ciudad"), mo = wt(L, "monte"), ll = wt(L, "llantas"), ba = wt(L, "basura"), ag = wt(L, "agua");
  const rain = clamp(lin(t, ag - 1.2, ag - 0.6));
  return (
    <Card t={t} t0={t0} html={<>
      <Tag x={470} y={70} text="DUEÑO: VIVE EN OTRA CIUDAD" t={t} t0={ci - 0.3} tone="soft" />
      <Tag x={290} y={420} text="MONTE" t={t} t0={mo - 0.1} />
      <Tag x={330} y={665} text="LLANTAS" t={t} t0={ll - 0.1} />
      <Tag x={540} y={665} text="BASURA" t={t} t0={ba - 0.1} />
      <Tag x={640} y={420} text="AGUA ESTANCADA" t={t} t0={ag - 0.1} tone="red" />
    </>}>
      <Lot t={t} water={lin(t, ag - 0.6, ag + 0.6)} mosq={lin(t, ag, ag + 1.5, 0, 10)} />
      {rain > 0 && <g opacity={0.7 * rain}>{Array.from({ length: 40 }).map((_, i) => { const x = (i * 97) % 940, y = ((t * 900 + i * 173) % 720) - 60; return y > GY ? null : <path key={i} d={`M${x} ${y} l-8 34`} stroke="#8FBEDF" strokeWidth={4} strokeLinecap="round" />; })}</g>}
    </Card>
  );
};

// 3. Las dos posturas: plano cercano frente al monte
export const Pleito: React.FC<{ t: number }> = ({ t }) => {
  const A = at("pleito", 0), B = at("pleito", 1), t0 = A.t - 0.25, fu = wt(A, "fuego"), hu = wt(B, "humo");
  const lSpeak = t < B.t - 0.1;
  return (
    <Card t={t} t0={t0} html={<>
      <Tag x={235} y={70} text="DOÑA LIDIA" t={t} t0={t0 + 0.2} tone={lSpeak ? "ink" : "soft"} />
      <Tag x={705} y={70} text="DON WILMER" t={t} t0={t0 + 0.2} tone={lSpeak ? "soft" : "ink"} />
    </>}>
      <rect x={0} y={0} width={940} height={720} fill="#F3F6EC" />
      {Array.from({ length: 70 }).map((_, i) => { const x = i * 14, h = 150 + ((i * 53) % 140); return <path key={i} d={`M${x - 8} 720 Q${x} ${720 - h * 0.6} ${x + (i % 2 ? 14 : -10)} ${720 - h} Q${x + 4} ${720 - h * 0.5} ${x + 8} 720 Z`} fill={i % 3 ? "#9CC06A" : "#86AE55"} />; })}
      <Swarm t={t} n={6} cx={470} cy={260} rx={300} ry={80} />
      {/* fósforo encendido en la mano de doña Lidia */}
      {t > fu - 0.1 && lSpeak && <g transform={`translate(380 ${560}) scale(${sp(t, fu - 0.1)})`}><rect x={-4} y={0} width={8} height={60} rx={3} fill="#E8D7B0" /><path d={`M0 -36 Q16 -12 0 4 Q-16 -12 0 -36 Z`} fill="#F26B1D" /><path d="M0 -20 Q7 -8 0 2 Q-7 -8 0 -20 Z" fill="#FFC94A" /></g>}
      {t > hu - 0.1 && [0, 1, 2].map((k) => { const ph = (t * 0.4 + k / 3) % 1; return <circle key={k} cx={470 + Math.sin(k + t) * 40} cy={420 - ph * 300} r={40 + ph * 60} fill="#8A8A92" opacity={(1 - ph) * 0.35 * sp(t, hu - 0.1)} />; })}
      <Person x={235} y={900} s={0.66} look={CAST.lidia} t={t} pose={lSpeak ? "point" : "idle"} mood={lSpeak ? "angry" : "worried"} talk={mouth("lidia", t)} seed={3} />
      <Person x={705} y={900} s={0.66} flip look={CAST.wilmer} t={t} pose={lSpeak ? "idle" : "stop"} mood={lSpeak ? "worried" : "angry"} talk={mouth("wilmer", t)} seed={2} />
    </Card>
  );
};

// 4. Tres partes: ella, él y el dueño ausente
export const Lados: React.FC<{ t: number }> = ({ t }) => {
  const L = at("lados"), t0 = L.t - 0.25, fa = wt(L, "familia"), ai = wt(L, "aire"), du = wt(L, "dueno");
  const col = (i: number, head: string, body: string, t1: number, look: Look | null) => {
    const p = sp(t, t1, 14), x = 157 + i * 313;
    return p <= 0 ? null : (
      <g key={i} opacity={p} transform={`translate(0 ${(1 - p) * 40})`}>
        <rect x={x - 135} y={60} width={270} height={600} rx={28} fill={i === 2 ? "#F6F3EE" : "#F3F7EE"} />
        {look ? <Person x={x} y={470} s={0.5} flip={i === 1} look={look} t={t} mood={i === 0 ? "worried" : "neutral"} seed={i * 3} />
          : <g><circle cx={x} cy={210} r={56} fill="none" stroke={C.sub} strokeWidth={6} strokeDasharray="12 10" /><rect x={x - 70} y={278} width={140} height={190} rx={50} fill="none" stroke={C.sub} strokeWidth={6} strokeDasharray="12 10" /><text x={x} y={232} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={64} fill={C.sub}>?</text></g>}
        <text x={x} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} letterSpacing={3} fill={C.sub}>{head}</text>
        <text x={x} y={592} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={38} fill={C.ink}>{body}</text>
      </g>
    );
  };
  return (
    <Card t={t} t0={t0}>
      <rect x={0} y={0} width={940} height={720} fill={C.card} />
      {col(0, "ELLA DEFIENDE", "Su familia", fa - 0.6, CAST.lidia)}
      {col(1, "ÉL DEFIENDE", "El aire", ai - 0.5, CAST.wilmer)}
      {col(2, "EL DUEÑO", "Ausente", du - 0.3, null)}
    </Card>
  );
};

// 5. LA REGLA: lo que debe el dueño y lo que no pueden los vecinos
export const Regla: React.FC<{ t: number }> = ({ t }) => {
  const L = at("regla"), t0 = L.t - 0.25, li = wt(L, "limpio"), qu = wt(L, "quemarlo"), ce = wt(L, "cercarlo"), ad = wt(L, "aduenarse");
  const row = (y: number, text: string, t1: number, good: boolean) => {
    const p = sp(t, t1 - 0.1, 14);
    return p <= 0 ? null : (
      <div style={{ position: "absolute", left: 60, top: y, width: 820, height: 92, display: "flex", alignItems: "center", gap: 28, padding: "0 30px", boxSizing: "border-box", borderRadius: 20, background: good ? C.accSoft : C.redSoft, opacity: p, translate: `${(1 - p) * 60}px 0px` }}>
        <svg width={56} height={56} viewBox="-30 -30 60 60" style={{ flexShrink: 0 }}>{good ? <Tick x={0} y={0} r={28} p={sp(t, t1 + 0.1)} /> : <Cross x={0} y={0} r={28} p={sp(t, t1 + 0.1)} />}</svg>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: C.ink }}>{text}</div>
      </div>
    );
  };
  const sub = (y: number, text: string, t1: number, col: string) => sp(t, t1, 14) <= 0 ? null : (
    <div style={{ position: "absolute", left: 64, top: y, fontFamily: FONT, fontWeight: 800, fontSize: 28, letterSpacing: 3, color: col, opacity: sp(t, t1, 14) }}>{text}</div>
  );
  return (
    <Card t={t} t0={t0} html={<>
      {sub(46, "EL DUEÑO DEBE", li - 1.2, C.acc)}
      {row(92, "Mantener limpio su lote", li, true)}
      {sub(232, "NINGÚN VECINO PUEDE, POR SU CUENTA", qu - 0.6, C.red)}
      {row(278, "Quemarlo", qu, false)}
      {row(386, "Cercarlo", ce, false)}
      {row(494, "Adueñarse de él", ad, false)}
    </>}>
      <rect x={0} y={0} width={940} height={720} fill={C.card} />
    </Card>
  );
};

// 6. EL ERROR: quemar el monte
export const Errar: React.FC<{ t: number }> = ({ t }) => {
  const L = at("error"), t0 = L.t - 0.25, qu = wt(L, "quemar"), ca = wt(L, "casas"), hu = wt(L, "humo"), ni = wt(L, "ninos");
  const st = sp(t, qu + 0.4, 11);
  return (
    <Card t={t} t0={t0} html={<>
      {st > 0 && <div style={{ position: "absolute", left: 470, top: 120, translate: "-50% -50%", scale: `${2 - st}`, opacity: clamp(st * 1.5), rotate: "-8deg", fontFamily: FONT, fontWeight: 800, fontSize: 64, letterSpacing: 4, color: C.red, border: `8px solid ${C.red}`, borderRadius: 18, padding: "6px 28px", background: "rgba(255,255,255,0.88)" }}>NO QUEMAR</div>}
      <Tag x={120} y={330} text="CASAS" t={t} t0={ca - 0.1} tone="red" />
      <Tag x={110} y={665} text="NIÑOS" t={t} t0={ni - 0.2} tone="red" />
    </>}>
      <Lot t={t} fire={lin(t, t0 + 0.2, qu + 0.6)} smoke={lin(t, qu, hu)} grass={1 - 0.5 * lin(t, qu, ni)} />
      {/* el fuego se acerca a la casa */}
      {t > ca - 0.2 && <path d={`M200 ${GY} Q195 ${GY - 60 - 20 * Math.sin(t * 12)} 215 ${GY - 90} Q230 ${GY - 50} 228 ${GY} Z`} fill="#F26B1D" opacity={sp(t, ca - 0.2)} />}
      <Person x={150} y={GY} s={0.13} look={CAST.nieto} t={t} pose="idle" mood="worried" seed={6} />
    </Card>
  );
};

// 7. LA SOLUCIÓN: aviso por escrito + limpieza con el patronato
export const Solucion: React.FC<{ t: number }> = ({ t }) => {
  const L = at("solucion"), t0 = L.t - 0.25, es = wt(L, "escrito"), li = wt(L, "limpieza"), ll = wt(L, "llantas"), ag = wt(L, "agua");
  const fly = lin(t, es - 0.3, es + 0.9);
  const work = t > li - 0.2;
  return (
    <Card t={t} t0={t0} html={<>
      <Tag x={470} y={60} text="1 · AVISO POR ESCRITO" t={t} t0={es - 0.4} tone={t < li - 0.2 ? "ink" : "soft"} />
      <Tag x={470} y={130} text="2 · LIMPIEZA CON EL PATRONATO" t={t} t0={li - 0.2} tone={t < ll - 0.2 ? "ink" : "soft"} />
      <Tag x={470} y={200} text="3 · CERO AGUA ESTANCADA" t={t} t0={ll - 0.2} tone="acc" />
    </>}>
      <Lot t={t} grass={1 - lin(t, li, li + 2.4)} clean={lin(t, li + 1.2, li + 2.4)} junk={1 - lin(t, ll, ll + 1)} water={1 - lin(t, ag, ag + 0.8)} mosq={10 * (1 - lin(t, ll, ag + 0.8))} />
      {/* carta que viaja al dueño */}
      {fly > 0 && fly < 1 && <g transform={`translate(${470 + fly * 520} ${330 - Math.sin(fly * Math.PI) * 120}) rotate(${fly * 20})`}><rect x={-44} y={-30} width={88} height={60} rx={6} fill={C.white} stroke={C.ink} strokeWidth={5} /><path d="M-44 -30 L0 6 L44 -30" stroke={C.ink} strokeWidth={5} fill="none" /></g>}
      {work && <>
        <Person x={300} y={GY} s={0.22} look={CAST.wilmer} t={t} pose="present" mood="happy" seed={2} />
        <Person x={470} y={GY} s={0.22} look={CAST.vecina} t={t} pose="thumb" mood="happy" seed={7} />
        <Person x={640} y={GY} s={0.22} flip look={CAST.lidia} t={t} pose="present" mood="happy" seed={3} />
      </>}
      {lin(t, ag, ag + 0.8) > 0.95 && <Tick x={470} y={300} r={34} p={sp(t, ag + 0.8)} />}
    </Card>
  );
};

// 8. QUÉ HACER: lista numerada
export const Pasos: React.FC<{ t: number }> = ({ t }) => {
  const P = [at("pasos", 0), at("pasos", 1), at("pasos", 2)], t0 = P[0].t - 0.25;
  const steps = [
    { title: "Localizar al dueño", sub: "y pedirle por escrito que limpie", t1: wt(P[0], "localizar") },
    { title: "Limpieza con el patronato", sub: "con permiso y sin fuego", t1: wt(P[1], "organizar") },
    { title: "Orientación en CONAFEPH", sub: "antes de que crezca", t1: wt(P[2], "orientacion") },
  ];
  const cur = t >= P[2].t - 0.2 ? 2 : t >= P[1].t - 0.2 ? 1 : 0;
  return (
    <Card t={t} t0={t0} html={<>
      {steps.map((s, i) => {
        const p = sp(t, s.t1 - 0.5, 14), on = i === cur;
        return p <= 0 ? null : (
          <div key={i} style={{ position: "absolute", left: 50, top: 50 + i * 150, width: 840, height: 126, display: "flex", alignItems: "center", gap: 26, padding: "0 28px", boxSizing: "border-box", borderRadius: 24, background: on ? C.accSoft : "#F6F3EE", opacity: p * (on ? 1 : 0.6), translate: `${(1 - p) * 60}px 0px` }}>
            <div style={{ width: 80, height: 80, borderRadius: 999, background: on ? C.acc : C.ink, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 800, fontSize: 44, flexShrink: 0 }}>{i + 1}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: C.ink, lineHeight: 1.05 }}>{s.title}</div>
              <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 30, color: C.sub, marginTop: 4 }}>{s.sub}</div>
            </div>
          </div>
        );
      })}
      {cur === 2 && <img src={LOGO} style={{ position: "absolute", left: 600, top: 515, width: 170, height: 170, scale: `${sp(t, P[2].t)}` }} />}
    </>}>
      <rect x={0} y={0} width={940} height={720} fill={C.card} />
      {cur === 2 && <Person x={330} y={940} s={0.62} look={CAST.asesor} t={t} pose="present" mood="happy" seed={5} />}
    </Card>
  );
};

// 9. EN RESUMEN: lote limpio, cuadra sana
export const Final: React.FC<{ t: number }> = ({ t }) => {
  const L = at("final"), t0 = L.t - 0.25;
  return (
    <Card t={t} t0={t0} html={<Tag x={470} y={120} text="LOTE LIMPIO · CUADRA SANA" t={t} t0={t0 + 0.6} tone="acc" />}>
      <Lot t={t} grass={0} junk={0} clean={1} plants={sp(t, t0 + 0.3)} />
      <Person x={110} y={GY} s={0.22} look={CAST.lidia} t={t} pose="wave" mood="happy" seed={3} />
      <Person x={380} y={GY} s={0.13} look={CAST.nieto} t={t} pose="cheer" mood="happy" seed={6} />
      <Person x={830} y={GY} s={0.22} flip look={CAST.wilmer} t={t} pose="wave" mood="happy" seed={2} />
    </Card>
  );
};

// 10. CIERRE con logo
export const Cierre: React.FC<{ t: number }> = ({ t }) => {
  const L = at("cierre"), t0 = L.t - 0.25, p = sp(t, t0, 12), q = lin(t, t0 + 0.4, t0 + 1);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <img src={LOGO} style={{ position: "absolute", left: 540, top: 820, width: 520, height: 520, translate: "-50% -50%", scale: `${p}` }} />
      <div style={{ position: "absolute", left: 100, width: 880, top: 1130, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 84, color: C.ink, letterSpacing: 2, opacity: q }}>CONAFEPH</div>
      <div style={{ position: "absolute", left: 100, width: 880, top: 1240, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 40, color: C.sub, opacity: q }}>Orientación para patronatos y comunidades</div>
      <div style={{ position: "absolute", left: 390, width: 300, top: 1330, height: 8, borderRadius: 4, background: C.acc, scale: `${q} 1` }} />
    </div>
  );
};
