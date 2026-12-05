// Escenas del reel "El muro compartido" en estilo ficha didáctica (encabezado fijo + tarjeta).
import React from "react";
import { staticFile } from "remotion";
import { C, FONT, at, wt, sp, lin, clamp, mouth } from "./lib";
import { Person, Look } from "./Person";
import { Card, Tag, Tick, Cross, CARD } from "./UI";

export const LOGO = staticFile("conafeph-logo.png");
export const CAST: Record<string, Look> = {
  efrain: { skin: "#B97A55", hair: "#3A2A22", shirt: "#3D5A8A", pants: "#3B3A40", hairStyle: "bald", mustache: true, belly: true },
  marta: { skin: "#D9A07A", hair: "#2A1C16", shirt: "#C2557A", pants: "#3A2A4A", hairStyle: "curly", dress: true, shoes: "#5A2A3A" },
  maestro: { skin: "#8E5B3E", hair: "#1F1814", shirt: "#E38B2C", pants: "#2F3E5C", hairStyle: "short", beard: true },
  asesora: { skin: "#C68A64", hair: "#21160F", shirt: C.acc, pants: "#26324F", hairStyle: "ponytail", glasses: true },
};
const GY = 600; // suelo dentro de la tarjeta

// casco de obra sobre una persona
const Helmet: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-84 -600 Q-84 -690 0 -692 Q84 -690 84 -600 Z" fill="#F2C230" />
    <rect x={-104} y={-610} width={208} height={22} rx={10} fill="#E0AE1A" />
    <rect x={-10} y={-694} width={20} height={86} rx={8} fill="#E0AE1A" />
  </g>
);

// alzado de las dos casas con el muro compartido en medio
const Elevation: React.FC<{ t: number; hl?: number; ghost?: number; weight?: number; crack?: number; cols?: number; floor2?: number; ok?: number; dust?: number }> = ({ t, hl = 0, ghost = 0, weight = 0, crack = 0, cols = 0, floor2 = 0, ok = 0, dust = 0 }) => (
  <g>
    <rect x={0} y={GY} width={940} height={120} fill="#EDE6DA" />
    <rect x={0} y={GY} width={940} height={6} fill="#D8CFC0" />
    {/* casa de don Efraín */}
    <rect x={70} y={370} width={370} height={230} fill="#DCE5F0" />
    <rect x={60} y={356} width={390} height={18} rx={4} fill="#4A5878" />
    <rect x={120} y={430} width={100} height={80} rx={6} fill="#A8C3E0" stroke="#4A5878" strokeWidth={6} />
    <rect x={300} y={420} width={84} height={180} rx={6} fill="#8C6A4F" />
    {/* casa de doña Marta */}
    <rect x={500} y={385} width={370} height={215} fill="#F3E2CB" />
    <rect x={490} y={371} width={390} height={18} rx={4} fill="#8A5A3C" />
    <rect x={720} y={440} width={100} height={80} rx={6} fill="#F7D9B0" stroke="#8A5A3C" strokeWidth={6} />
    <rect x={560} y={430} width={84} height={170} rx={6} fill="#8C6A4F" />
    {/* segundo piso (fantasma, sobre el muro) */}
    {ghost > 0 && <g opacity={clamp(ghost)}>
      <rect x={70} y={200 + (1 - ghost) * 40} width={400} height={150} fill="rgba(214,64,43,0.08)" stroke={C.red} strokeWidth={5} strokeDasharray="18 12" />
      <rect x={120} y={240 + (1 - ghost) * 40} width={90} height={70} fill="none" stroke={C.red} strokeWidth={4} strokeDasharray="10 8" />
      <rect x={290} y={240 + (1 - ghost) * 40} width={90} height={70} fill="none" stroke={C.red} strokeWidth={4} strokeDasharray="10 8" />
    </g>}
    {/* muro compartido */}
    <rect x={440} y={330} width={60} height={270} fill="#C9A27E" />
    {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => <path key={k} d={`M440 ${330 + k * 30} L500 ${330 + k * 30} M${k % 2 ? 470 : 455} ${330 + k * 30} L${k % 2 ? 470 : 455} ${360 + k * 30}`} stroke="#A9825F" strokeWidth={3} />)}
    {hl > 0 && <rect x={434} y={324} width={72} height={282} rx={6} fill="none" stroke={C.acc} strokeWidth={8} opacity={clamp(hl) * (0.75 + 0.25 * Math.sin(t * 6))} />}
    {/* grieta */}
    {crack > 0 && <path d="M486 345 L470 385 L492 420 L462 470 L488 515 L470 560" stroke={C.ink} strokeWidth={6} fill="none" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp(crack)} />}
    {dust > 0 && [0, 1, 2, 3, 4, 5].map((k) => { const ph = (t * 1.6 + k / 6) % 1; return <circle key={k} cx={420 - ph * 60 + k * 8} cy={480 + ph * 110 - k * 6} r={5 + k % 3 * 2} fill="#BFA68C" opacity={(1 - ph) * dust} />; })}
    {/* peso sobre el muro */}
    {weight > 0 && [455, 485].map((x, k) => (
      <path key={k} d={`M${x} ${215} L${x} ${215 + 90 * clamp(weight)}`} stroke={C.red} strokeWidth={10} strokeLinecap="round" markerEnd={weight > 0.9 ? "url(#ahr)" : undefined} />
    ))}
    {/* columnas propias + segundo piso bien hecho */}
    {cols > 0 && [80, 395].map((x, k) => <rect key={k} x={x} y={GY - 400 * clamp(cols)} width={34} height={400 * clamp(cols)} fill="#9AA3B5" stroke="#6E7890" strokeWidth={3} />)}
    {floor2 > 0 && <g opacity={clamp(floor2 * 2)} transform={`translate(0 ${(1 - clamp(floor2)) * -40})`}>
      <rect x={70} y={214} width={362} height={142} fill="#DCE5F0" />
      <rect x={60} y={200} width={382} height={18} rx={4} fill="#4A5878" />
      <rect x={130} y={250} width={90} height={70} rx={6} fill="#A8C3E0" stroke="#4A5878" strokeWidth={6} />
      <rect x={280} y={250} width={90} height={70} rx={6} fill="#A8C3E0" stroke="#4A5878" strokeWidth={6} />
    </g>}
    {ok > 0 && <Tick x={470} y={290} r={30} p={ok} />}
  </g>
);
const Markers = () => (
  <defs><marker id="ahr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill={C.red} /></marker></defs>
);

// 1. EL CASO: segundo piso montado sobre el muro compartido
export const Hook: React.FC<{ t: number }> = ({ t }) => {
  const L = at("hook"), sg = wt(L, "segundo"), mo = wt(L, "montar"), mu = wt(L, "muro"), ma = wt(L, "marta");
  return (
    <Card t={t} t0={0} html={<>
      <Tag x={270} y={660} text="DON EFRAÍN" t={t} t0={0.3} />
      <Tag x={690} y={660} text="DOÑA MARTA" t={t} t0={ma - 0.2} />
      <Tag x={470} y={140} text="SEGUNDO PISO" t={t} t0={sg} tone="red" />
    </>}>
      <Markers />
      <Elevation t={t} ghost={sp(t, sg, 16)} weight={lin(t, mo, mo + 0.6)} hl={sp(t, mu)} />
      <Person x={250} y={GY} s={0.22} look={CAST.efrain} t={t} pose="point" poseK={0} pose2="idle" mood="happy" seed={1} />
      <Person x={720} y={GY} s={0.22} flip look={CAST.marta} t={t} pose="idle" mood={t > ma ? "worried" : "neutral"} seed={4} />
    </Card>
  );
};

// 2. Un muro, dos terrenos
export const Caso: React.FC<{ t: number }> = ({ t }) => {
  const L = at("caso"), t0 = L.t - 0.25, di = wt(L, "divide"), te = wt(L, "terrenos"), fa = wt(L, "familias");
  const g = lin(t, di, di + 0.8);
  return (
    <Card t={t} t0={t0} html={<>
      <Tag x={235} y={665} text="TERRENO 1" t={t} t0={te - 0.1} tone="soft" />
      <Tag x={705} y={665} text="TERRENO 2" t={t} t0={te + 0.1} tone="soft" />
      <Tag x={470} y={270} text={t < fa - 0.2 ? "MURO COMPARTIDO" : "HECHO ENTRE LOS DOS"} t={t} t0={di} tone="acc" />
    </>}>
      <Elevation t={t} hl={1} />
      <path d={`M470 ${GY} L470 ${GY + 120 * g}`} stroke={C.acc} strokeWidth={6} strokeDasharray="14 10" />
      <Person x={250} y={GY} s={0.22} look={CAST.efrain} t={t} mood="neutral" seed={1} />
      <Person x={720} y={GY} s={0.22} flip look={CAST.marta} t={t} mood="neutral" seed={4} />
    </Card>
  );
};

// 3. Las dos versiones: plano cercano a cada lado del muro
export const Pleito: React.FC<{ t: number }> = ({ t }) => {
  const M = at("pleito", 0), E = at("pleito", 1), t0 = M.t - 0.25, ra = wt(M, "rajar");
  const mt = mouth("marta", t), et = mouth("efrain", t);
  const mSpeak = t < E.t - 0.1;
  return (
    <Card t={t} t0={t0} html={<>
      <Tag x={235} y={70} text="DON EFRAÍN" t={t} t0={t0 + 0.2} tone={mSpeak ? "soft" : "ink"} />
      <Tag x={705} y={70} text="DOÑA MARTA" t={t} t0={t0 + 0.2} tone={mSpeak ? "ink" : "soft"} />
    </>}>
      <rect x={0} y={0} width={940} height={720} fill="#F7F3EC" />
      <rect x={440} y={120} width={60} height={600} fill="#C9A27E" />
      {Array.from({ length: 20 }).map((_, k) => <path key={k} d={`M440 ${120 + k * 30} L500 ${120 + k * 30} M${k % 2 ? 470 : 455} ${120 + k * 30} L${k % 2 ? 470 : 455} ${150 + k * 30}`} stroke="#A9825F" strokeWidth={3} />)}
      <path d="M486 140 L462 220 L494 300 L458 400 L490 480 L466 600" stroke={C.ink} strokeWidth={7} fill="none" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - lin(t, ra - 0.2, ra + 0.5)} />
      <Person x={225} y={900} s={0.66} look={CAST.efrain} t={t} pose={mSpeak ? "idle" : "akimbo"} mood={mSpeak ? "neutral" : "angry"} talk={et} seed={1} />
      <Person x={715} y={900} s={0.66} flip look={CAST.marta} t={t} pose={mSpeak ? "stop" : "idle"} mood="worried" talk={mt} seed={4} />
    </Card>
  );
};

// 4. Los dos tienen algo de razón: comparación en dos columnas + balanza
export const Lados: React.FC<{ t: number }> = ({ t }) => {
  const L = at("lados"), t0 = L.t - 0.25, pa = wt(L, "pago"), ri = wt(L, "riesgo"), rz = wt(L, "razon");
  const tilt = t < ri ? -12 * sp(t, pa) : t < rz ? 12 * sp(t, ri) - 12 * (1 - sp(t, ri)) : 12 * (1 - sp(t, rz, 9));
  const col = (x: number, head: string, body: string, t1: number) => {
    const p = sp(t, t1, 14);
    return p <= 0 ? null : (
      <div style={{ position: "absolute", left: x, top: 420, width: 340, translate: `0px ${(1 - p) * 40}px`, opacity: p, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: C.sub }}>{head}</div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 52, color: C.ink, marginTop: 6 }}>{body}</div>
      </div>
    );
  };
  return (
    <Card t={t} t0={t0} html={<>
      {col(60, "ÉL", "Lo que pagó", pa - 0.3)}
      {col(540, "ELLA", "El riesgo", ri - 0.3)}
      {t > rz - 0.1 && <Tag x={470} y={620} text="LOS DOS TIENEN ALGO DE RAZÓN" t={t} t0={rz - 0.1} tone="acc" />}
    </>}>
      <path d="M470 120 L470 330" stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
      <path d="M410 340 L530 340" stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
      <g transform={`rotate(${tilt} 470 130)`}>
        <path d="M200 130 L740 130" stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
        <circle cx={470} cy={130} r={16} fill={C.acc} />
        {[230, 710].map((x, k) => (
          <g key={k} transform={`translate(${x} 130) rotate(${-tilt})`}>
            <path d="M0 0 L-60 120 M0 0 L60 120" stroke={C.sub} strokeWidth={4} />
            <path d="M-80 120 L80 120 Q60 160 0 160 Q-60 160 -80 120 Z" fill={C.ink} />
            {k === 0 ? [0, 1, 2].map((j) => <ellipse key={j} cx={0} cy={108 - j * 14} rx={36} ry={10} fill="#F2C230" stroke="#C99A12" strokeWidth={3} />)
              : <g><rect x={-40} y={60} width={80} height={60} fill="#F3E2CB" /><path d="M-48 62 L0 30 L48 62 Z" fill="#8A5A3C" /><path d="M8 66 L-4 86 L10 100 L0 118" stroke={C.ink} strokeWidth={4} fill="none" /></g>}
          </g>
        ))}
      </g>
    </Card>
  );
};

// 5. LA REGLA: tabla de dos columnas, cada fila aparece al decirse
export const Regla: React.FC<{ t: number }> = ({ t }) => {
  const L = at("regla"), t0 = L.t - 0.25, us = wt(L, "usarlo"), re = wt(L, "repararlo"), de = wt(L, "debilitarlo"), ve = wt(L, "ventanas"), ac = wt(L, "acuerdo");
  const row = (y: number, text: string, t1: number, good: boolean) => {
    const p = sp(t, t1 - 0.1, 14);
    return p <= 0 ? null : (
      <div style={{ position: "absolute", left: 60, top: y, width: 820, height: 96, display: "flex", alignItems: "center", gap: 28, padding: "0 30px", boxSizing: "border-box", borderRadius: 20, background: good ? C.accSoft : C.redSoft, opacity: p, translate: `${(1 - p) * 60}px 0px` }}>
        <svg width={56} height={56} viewBox="-30 -30 60 60" style={{ flexShrink: 0 }}>{good ? <Tick x={0} y={0} r={28} p={sp(t, t1 + 0.1)} /> : <Cross x={0} y={0} r={28} p={sp(t, t1 + 0.1)} />}</svg>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 46, color: C.ink }}>{text}</div>
      </div>
    );
  };
  const sub = (y: number, text: string, t1: number, col: string) => sp(t, t1, 14) <= 0 ? null : (
    <div style={{ position: "absolute", left: 64, top: y, fontFamily: FONT, fontWeight: 800, fontSize: 28, letterSpacing: 3, color: col, opacity: sp(t, t1, 14) }}>{text}</div>
  );
  return (
    <Card t={t} t0={t0} html={<>
      {sub(52, "CADA VECINO PUEDE", us - 0.5, C.acc)}
      {row(100, "Usarlo de apoyo", us, true)}
      {row(212, "Repararlo", re, true)}
      {sub(352, "SIN ACUERDO, NINGUNO PUEDE", de - 0.5, C.red)}
      {row(400, "Debilitarlo", de, false)}
      {row(512, "Abrirle ventanas", ve, false)}
      {t > ac - 0.1 && <div style={{ position: "absolute", left: 0, right: 0, top: 636, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 30, color: C.sub, opacity: lin(t, ac - 0.1, ac + 0.3) }}>Todo cambio, con acuerdo de los dos</div>}
    </>}>
      <rect x={0} y={0} width={940} height={720} fill={C.card} />
    </Card>
  );
};

// 6. EL ERROR: obra sin avisar, grieta y sello
export const Errar: React.FC<{ t: number }> = ({ t }) => {
  const L = at("error"), t0 = L.t - 0.25, av = wt(L, "avisar"), dn = wt(L, "denuncias");
  const hit = Math.max(0, Math.sin(t * 9));
  const st = sp(t, av + 0.1, 11);
  return (
    <Card t={t} t0={t0} html={st > 0 ? (
      <div style={{ position: "absolute", left: 470, top: 170, translate: "-50% -50%", scale: `${2 - st}`, opacity: clamp(st * 1.5), rotate: "-8deg", fontFamily: FONT, fontWeight: 800, fontSize: 64, letterSpacing: 4, color: C.red, border: `8px solid ${C.red}`, borderRadius: 18, padding: "6px 28px", background: "rgba(255,255,255,0.85)" }}>SIN AVISAR</div>
    ) : null}>
      <Elevation t={t} crack={lin(t, t0 + 0.4, dn + 0.6)} dust={1} />
      <g transform={`rotate(${-hit * 25} 395 ${GY - 92})`}>
        <path d={`M395 ${GY - 92} L438 ${GY - 120}`} stroke="#6B4A2E" strokeWidth={9} strokeLinecap="round" />
        <rect x={428} y={GY - 140} width={18} height={40} rx={4} fill="#5A6070" transform={`rotate(-30 437 ${GY - 120})`} />
      </g>
      <Person x={350} y={GY} s={0.22} look={CAST.efrain} t={t} pose="point" mood="neutral" seed={1} />
      <Person x={720} y={GY} s={0.22} flip look={CAST.marta} t={t} pose={t > dn ? "stop" : "idle"} mood="angry" seed={4} />
      <Cross x={720} y={GY - 210} r={30} p={sp(t, dn)} />
    </Card>
  );
};

// 7. LA SOLUCIÓN: revisar el muro y levantar columnas propias
export const Solucion: React.FC<{ t: number }> = ({ t }) => {
  const L = at("solucion"), t0 = L.t - 0.25, re = wt(L, "revise"), co = wt(L, "columnas"), ca = wt(L, "cargar");
  const scan = lin(t, re - 0.2, re + 1.2);
  return (
    <Card t={t} t0={t0} html={<>
      <Tag x={720} y={130} text="1 · REVISAR" t={t} t0={re - 0.3} tone={t < co - 0.2 ? "ink" : "soft"} />
      <Tag x={720} y={200} text="2 · COLUMNAS PROPIAS" t={t} t0={co - 0.2} tone={t < ca - 0.3 ? "ink" : "soft"} />
      <Tag x={720} y={270} text="3 · MURO SIN CARGA" t={t} t0={ca - 0.2} tone="acc" />
    </>}>
      <Elevation t={t} hl={t < co ? sp(t, re) : 0} cols={lin(t, co - 0.1, co + 0.8)} floor2={lin(t, co + 0.7, co + 1.5)} ok={sp(t, ca)} />
      {/* lupa que recorre el muro */}
      {scan > 0 && scan < 1 && <g transform={`translate(${470} ${560 - scan * 220})`}><circle r={34} fill="rgba(255,255,255,0.45)" stroke={C.ink} strokeWidth={8} /><path d="M24 24 L52 52" stroke={C.ink} strokeWidth={12} strokeLinecap="round" /></g>}
      <Person x={560} y={GY + 10} s={0.22} look={CAST.maestro} t={t} pose="point" flip mood="neutral" seed={2} />
      <Helmet x={560} y={GY + 10} s={0.22} />
    </Card>
  );
};

// 8. QUÉ HACER: lista numerada ordenada
export const Pasos: React.FC<{ t: number }> = ({ t }) => {
  const P = [at("pasos", 0), at("pasos", 1), at("pasos", 2)], t0 = P[0].t - 0.25;
  const steps = [
    { title: "Conversar", sub: "antes del primer bloque", t1: wt(P[0], "conversar") },
    { title: "Acuerdo por escrito", sub: "con testigos del patronato", t1: wt(P[1], "escrito") },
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
      {cur === 2 && <img src={LOGO} style={{ position: "absolute", left: 640, top: 520, width: 170, height: 170, scale: `${sp(t, P[2].t)}` }} />}
    </>}>
      <rect x={0} y={0} width={940} height={720} fill={C.card} />
      {cur === 2 && <Person x={330} y={940} s={0.62} look={CAST.asesora} t={t} pose="present" mood="happy" seed={5} />}
    </Card>
  );
};

// 9. EN RESUMEN: el segundo piso sobre columnas propias y los vecinos en paz
export const Final: React.FC<{ t: number }> = ({ t }) => {
  const L = at("final"), t0 = L.t - 0.25;
  return (
    <Card t={t} t0={t0} html={<Tag x={470} y={120} text="MURO SANO · VECINOS EN PAZ" t={t} t0={t0 + 0.6} tone="acc" />}>
      <Elevation t={t} cols={1} floor2={1} ok={sp(t, t0 + 0.4)} />
      <Person x={250} y={GY} s={0.22} look={CAST.efrain} t={t} pose="wave" mood="happy" seed={1} />
      <Person x={720} y={GY} s={0.22} flip look={CAST.marta} t={t} pose="wave" mood="happy" seed={4} />
    </Card>
  );
};

// 10. CIERRE con logo
export const Cierre: React.FC<{ t: number }> = ({ t }) => {
  const L = at("cierre"), t0 = L.t - 0.25, p = sp(t, t0, 12), q = lin(t, t0 + 0.4, t0 + 1);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <img src={LOGO} style={{ position: "absolute", left: 540, top: 820, width: 520, height: 520, translate: "-50% -50%", scale: `${p}` }} />
      <div style={{ position: "absolute", left: 90, width: 900, top: 1130, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 84, color: C.ink, letterSpacing: 2, opacity: q }}>CONAFEPH</div>
      <div style={{ position: "absolute", left: 90, width: 900, top: 1240, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 40, color: C.sub, opacity: q }}>Orientación para patronatos y comunidades</div>
      <div style={{ position: "absolute", left: 390, width: 300, top: 1330, height: 8, borderRadius: 4, background: C.acc, scale: `${q} 1` }} />
    </div>
  );
};
