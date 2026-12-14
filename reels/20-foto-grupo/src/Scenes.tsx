// Escenas del reel "Una foto lo hizo ladrón" en estilo institucional (marino, blanco y dorado).
import React from "react";
import { staticFile } from "remotion";
import { C, FONT, at, wt, sp, lin, clamp, mouth } from "./lib";
import { Person, Look } from "./Person";
import { Panel, Tag, Burst, Tick, Cross, PopBg } from "./UI";

export const LOGO = staticFile("conafeph-logo.png");
export const CAST: Record<string, Look> = {
  mauricio: { skin: "#9A6444", hair: "#1F1814", shirt: "#4E6E8E", pants: "#2F3540", hairStyle: "short", beard: true },
  rosa: { skin: "#D9A07A", hair: "#6A4A3A", shirt: "#B36A8A", pants: "#3A2A4A", hairStyle: "bun", dress: true, glasses: true, shoes: "#4A2A3A" },
  hijo: { skin: "#9A6444", hair: "#1F1814", shirt: "#D9863F", pants: "#2D3A5C", hairStyle: "short" },
  hija: { skin: "#9A6444", hair: "#1F1814", shirt: "#4E9A6A", pants: "#2D3A5C", hairStyle: "ponytail", dress: true },
  asesor: { skin: "#C68A64", hair: "#2B211E", shirt: C.green, pants: "#26324F", hairStyle: "short", glasses: true, mustache: true },
};
const O = { stroke: "#2B3F55", strokeWidth: 3, strokeLinejoin: "round" as const };
const GY = 600;

// celular con chat de vecinos (sin marcas)
type Msg = { t: number; kind: "photo" | "text" | "fwd" | "pin"; text?: string; me?: boolean; red?: boolean };
const Phone: React.FC<{ x: number; y: number; s?: number; t: number; msgs: Msg[]; title?: string }> = ({ x, y, s = 1, t, msgs, title = "Vecinos Col. Las Flores" }) => {
  const shown = msgs.filter((m) => t >= m.t);
  const H = (m: Msg) => (m.kind === "photo" ? 200 : m.kind === "pin" ? 230 : m.kind === "fwd" ? 62 : 74);
  const total = shown.reduce((a, m) => a + H(m) + 12, 0), scroll = Math.max(0, total - 470);
  let yy = 112 - scroll;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={0} y={0} width={340} height={660} rx={44} fill="#1C2736" />
      <rect x={14} y={14} width={312} height={632} rx={34} fill="#EEF2F6" />
      <clipPath id={`scr${x}`}><rect x={14} y={14} width={312} height={632} rx={34} /></clipPath>
      <g clipPath={`url(#scr${x})`}>
        {shown.map((m, i) => {
          const p = lin(t, m.t, m.t + 0.25), h = H(m), top = yy; yy += h + 12;
          const w = m.kind === "photo" ? 230 : m.kind === "pin" ? 280 : m.kind === "fwd" ? 200 : 250, bx = m.me ? 312 - w : 28;
          return (
            <g key={i} opacity={p} transform={`translate(${bx} ${top + (1 - p) * 20})`}>
              <rect width={w} height={h} rx={16} fill={m.kind === "pin" ? "#FFF4DC" : m.me ? "#DCEFE3" : C.white} stroke="#D5DCE5" strokeWidth={2} />
              {m.kind === "photo" && <g>
                <rect x={10} y={10} width={w - 20} height={h - 20} rx={10} fill="#4A5A70" />
                <circle cx={w / 2} cy={70} r={26} fill="#2A3442" opacity={0.85} /><rect x={w / 2 - 34} y={98} width={68} height={80} rx={26} fill="#2A3442" opacity={0.85} />
                <rect x={10} y={10} width={w - 20} height={h - 20} rx={10} fill="rgba(160,175,195,0.35)" />
              </g>}
              {m.kind === "text" && <text x={16} y={46} fontFamily={FONT} fontWeight={800} fontSize={26} fill={m.red ? C.red : C.ink}>{m.text}</text>}
              {m.kind === "fwd" && <g><path d="M16 31 L34 31 M28 23 L36 31 L28 39" stroke={C.sub} strokeWidth={3} fill="none" /><text x={46} y={39} fontFamily={FONT} fontWeight={600} fontSize={20} fill={C.sub}>Reenviado</text></g>}
              {m.kind === "pin" && <g>
                <text x={16} y={36} fontFamily={FONT} fontWeight={800} fontSize={20} fill={C.ink}>REGLAS DEL GRUPO</text>
                {(m.text || "").split("|").map((r, k) => <g key={k} transform={`translate(16 ${70 + k * 52})`}><circle cx={12} cy={-6} r={12} fill={C.green} /><path d="M6 -6 L10 -2 L18 -11" stroke={C.white} strokeWidth={3} fill="none" /><text x={32} y={2} fontFamily={FONT} fontWeight={700} fontSize={19} fill={C.ink}>{r}</text></g>)}
              </g>}
            </g>
          );
        })}
      </g>
      <rect x={14} y={14} width={312} height={84} fill={C.navy} clipPath={`url(#scr${x})`} />
      <circle cx={52} cy={58} r={20} fill="#9FB3C8" />
      <text x={84} y={54} fontFamily={FONT} fontWeight={700} fontSize={19} fill={C.white}>{title}</text>
      <text x={84} y={78} fontFamily={FONT} fontWeight={500} fontSize={15} fill="#B8C6D6">248 miembros</text>
    </g>
  );
};

// calle de noche con el portón de doña Rosa
const Night: React.FC<{ t: number; gone?: number; flash?: number }> = ({ t, gone = 0, flash = 0 }) => (
  <g>
    <rect x={0} y={0} width={940} height={720} fill="#22344E" />
    {Array.from({ length: 18 }).map((_, i) => <circle key={i} cx={(i * 137) % 940} cy={30 + ((i * 71) % 200)} r={2.5} fill="#DDE6F0" opacity={0.6 + 0.4 * Math.sin(t * 2 + i)} />)}
    <circle cx={820} cy={90} r={40} fill="#E8EEF5" opacity={0.9} />
    {/* casa de doña Rosa */}
    <rect x={40} y={260} width={430} height={340} fill="#8C7E70" {...O} />
    <polygon points="20,266 255,140 490,266" fill="#5E4A3E" {...O} />
    <rect x={90} y={330} width={130} height={100} fill="#F2D27A" {...O} />
    <rect x={300} y={400} width={140} height={200} fill="#4A5462" {...O} />
    {[0, 1, 2, 3, 4, 5].map((k) => <path key={k} d={`M${312 + k * 22} 410 L${312 + k * 22} 590`} stroke="#2B3F55" strokeWidth={4} />)}
    {/* cilindro robado (contorno punteado) */}
    <rect x={240} y={520} width={46} height={80} rx={14} fill={gone < 1 ? "#5E7A9A" : "none"} stroke={gone > 0 ? C.gold : "#2B3F55"} strokeWidth={gone > 0 ? 4 : 3} strokeDasharray={gone > 0 ? "10 8" : undefined} opacity={gone > 0 ? 1 : 1} />
    {/* calle */}
    <rect x={0} y={GY} width={940} height={120} fill="#3A4656" {...O} />
    {[60, 260, 460, 660, 860].map((x) => <rect key={x} x={x} y={GY + 56} width={110} height={10} fill="#C9D3DE" opacity={0.6} />)}
    {/* farol */}
    <rect x={700} y={250} width={12} height={350} fill="#2B3F55" /><circle cx={706} cy={250} r={22} fill="#F2D27A" />
    <path d="M706 260 L600 600 L812 600 Z" fill="rgba(242,210,122,0.12)" />
    {flash > 0 && <rect x={0} y={0} width={940} height={720} fill="#FFFFFF" opacity={flash} />}
  </g>
);

// 0. PORTADA
export const Portada: React.FC<{ t: number }> = () => (
  <div style={{ position: "absolute", inset: 0 }}>
    <PopBg t={0} />
    <div style={{ position: "absolute", left: 100, width: 880, top: 300, display: "flex", justifyContent: "center", alignItems: "center", gap: 14 }}>
      <img src={LOGO} style={{ width: 64, height: 64 }} />
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 30, letterSpacing: 6, color: C.gold }}>CONVIVENCIA VECINAL</div>
    </div>
    <div style={{ position: "absolute", left: 100, width: 880, top: 400, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 108, lineHeight: 1.02, color: C.white, letterSpacing: -2 }}>
      Una foto lo<br /><span style={{ color: C.gold }}>hizo ladrón</span>
    </div>
    <div style={{ position: "absolute", left: 390, width: 300, top: 650, height: 6, borderRadius: 3, background: C.gold }} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <Phone x={560} y={720} s={1.12} t={10} msgs={[{ t: 0, kind: "photo" }, { t: 0, kind: "text", text: "Este es el ladrón", red: true }, { t: 0, kind: "fwd" }, { t: 0, kind: "fwd" }, { t: 0, kind: "fwd" }]} />
      <Person x={330} y={1560} s={1.0} look={CAST.mauricio} t={0.6} pose="shrug" mood="worried" seed={1} />
    </svg>
    <div style={{ position: "absolute", left: 540, top: 1585, translate: "-50% -50%", fontFamily: FONT, fontWeight: 800, fontSize: 54, color: C.navy, background: C.white, borderRadius: 14, padding: "12px 34px", boxShadow: "0 12px 30px rgba(0,0,0,0.3)", whiteSpace: "nowrap" }}>Y no había robado nada</div>
  </div>
);

// 1. GANCHO: la foto en el grupo y los reenvíos
export const Hook: React.FC<{ t: number }> = ({ t }) => {
  const L = at("hook"), fo = wt(L, "foto") - 0.2, ho = wt(L, "hora"), la = wt(L, "ladron"), na = wt(L, "nada");
  const msgs: Msg[] = [
    { t: fo - 0.1, kind: "photo" }, { t: fo + 0.4, kind: "text", text: "Este es el ladrón", red: true },
    ...[0, 1, 2, 3, 4, 5, 6].map((k) => ({ t: ho - 0.2 + k * 0.35, kind: "fwd" as const })),
  ];
  return (
    <Panel t={t} t0={0.1} html={<>
      <Tag x={795} y={140} text="EN UNA HORA" t={t} t0={ho - 0.1} />
      <Tag x={795} y={220} text="TODO EL BARRIO" t={t} t0={la - 0.6} tone="white" />
      <Tag x={470} y={660} text="NO HABÍA ROBADO NADA" t={t} t0={na - 0.4} tone="green" size={32} />
    </>}>
      <rect x={0} y={0} width={940} height={720} fill={C.paper} />
      <Phone x={320} y={24} s={0.9} t={t} msgs={msgs} />
      <Person x={150} y={830} s={0.55} look={CAST.mauricio} t={t} pose="idle" mood={t > la ? "worried" : "neutral"} seed={1} />
    </Panel>
  );
};

// 2. EL CASO: la noche del robo y la foto borrosa
export const Caso: React.FC<{ t: number }> = ({ t }) => {
  const L = at("caso"), t0 = L.t - 0.2, ci = wt(L, "cilindro"), fo = wt(L, "foto"), su = wt(L, "subio"), es = wt(L, "este");
  const walk = lin(t, t0, fo + 0.4, 960, 560, (x) => x);
  const fl = t > fo && t < fo + 0.35 ? 0.8 * (1 - (t - fo) / 0.35) : 0;
  return (
    <Panel t={t} t0={t0} html={<>
      <Tag x={263} y={480} text="CILINDRO ROBADO" t={t} t0={ci - 0.1} tone="white" />
      <Tag x={470} y={60} text="FOTO BORROSA" t={t} t0={fo + 0.2} tone="red" />
    </>}>
      <Night t={t} gone={sp(t, ci)} flash={fl} />
      <Person x={walk} y={GY + 20} s={0.24} flip look={CAST.mauricio} t={t * (t < fo + 0.4 ? 2.5 : 1)} pose="idle" mood="neutral" seed={1} />
      <Person x={155} y={445} s={0.12} look={CAST.rosa} t={t} pose="present" mood="worried" seed={3} />
      {t > su - 0.3 && <g transform={`translate(560 120) scale(${sp(t, su - 0.3) * 0.62})`}><Phone x={0} y={0} t={t} msgs={[{ t: su - 0.2, kind: "photo" }, { t: es, kind: "text", text: "Este es el ladrón", red: true }]} /></g>}
    </Panel>
  );
};

// 3. PLEITO: doña Rosa con el celular, don Mauricio afectado
export const Pleito: React.FC<{ t: number }> = ({ t }) => {
  const A = at("pleito", 0), B = at("pleito", 1), t0 = A.t - 0.2, al = wt(A, "alertar"), de = wt(A, "demuestre"), hi = wt(B, "hijos");
  const aSpeak = t < B.t - 0.1;
  return (
    <Panel t={t} t0={t0} bg={C.paper} html={<>
      <Tag x={235} y={70} text="DOÑA ROSA" t={t} t0={t0 + 0.15} tone={aSpeak ? "ink" : "white"} />
      <Tag x={705} y={70} text="DON MAURICIO" t={t} t0={t0 + 0.15} tone={aSpeak ? "white" : "ink"} />
    </>}>
      <Burst x={235} y={180} text="Solo quise alertar" t={t} t0={al - 0.1} />
      <Burst x={235} y={262} text="Que lo demuestre" t={t} t0={de - 0.3} />
      <Burst x={705} y={180} text="Iba del trabajo" t={t} t0={B.t + 0.4} />
      <Burst x={705} y={262} text="Mis hijos no salen" t={t} t0={hi - 0.1} />
      <Person x={235} y={930} s={0.66} look={CAST.rosa} t={t} pose={aSpeak ? "present" : "idle"} mood={aSpeak ? "angry" : "neutral"} talk={mouth("rosa", t)} seed={3} />
      {aSpeak && <rect x={330} y={505} width={44} height={78} rx={8} fill="#1C2736" />}
      <Person x={705} y={930} s={0.66} flip look={CAST.mauricio} t={t} pose={aSpeak ? "idle" : "shrug"} mood="worried" talk={mouth("mauricio", t)} seed={1} />
    </Panel>
  );
};

// 4. LOS DOS LADOS: proteger vs. el daño que queda
export const Lados: React.FC<{ t: number }> = ({ t }) => {
  const L = at("lados"), t0 = L.t - 0.2, pr = wt(L, "proteger"), pr2 = wt(L, "pruebas"), vu = wt(L, "vuelta");
  const col = (x: number, head: string, body: string, t1: number, icon: React.ReactNode) => {
    const p = lin(t, t1, t1 + 0.45);
    return p <= 0 ? null : (
      <g opacity={p} transform={`translate(0 ${(1 - p) * 30})`}>
        <rect x={x - 200} y={70} width={400} height={580} rx={24} fill={C.paper} />
        <g transform={`translate(${x} 260)`}>{icon}</g>
        <text x={x} y={470} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={26} letterSpacing={3} fill={C.sub}>{head}</text>
        <text x={x} y={530} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={46} fill={C.ink}>{body}</text>
      </g>
    );
  };
  return (
    <Panel t={t} t0={t0} html={<Tag x={470} y={660} text="A VECES NO TIENE VUELTA ATRÁS" t={t} t0={vu - 0.5} tone="red" />}>
      <rect x={0} y={0} width={940} height={720} fill={C.white} />
      {col(240, "ELLA QUERÍA", "Proteger", pr - 0.6, <path d="M0 -110 L90 -75 L90 0 Q90 80 0 120 Q-90 80 -90 0 L-90 -75 Z" fill={C.navy} />)}
      {col(700, "PERO SIN PRUEBAS", "Hace daño", pr2 - 0.4, <g><rect x={-70} y={-110} width={140} height={230} rx={22} fill="#1C2736" /><path d="M-40 -60 L10 0 L-20 30 L30 90" stroke={C.red} strokeWidth={8} fill="none" /></g>)}
    </Panel>
  );
};

// 5. LA REGLA: lista
export const Regla: React.FC<{ t: number }> = ({ t }) => {
  const L = at("regla"), t0 = L.t - 0.2, de = wt(L, "denunciar"), ac = wt(L, "acusar"), di = wt(L, "difamacion"), co = wt(L, "comparte");
  const row = (y: number, text: string, t1: number, good: boolean) => {
    const p = lin(t, t1 - 0.15, t1 + 0.3);
    return p <= 0 ? null : (
      <div style={{ position: "absolute", left: 50, top: y, width: 840, height: 120, display: "flex", alignItems: "center", gap: 24, padding: "0 26px", boxSizing: "border-box", borderRadius: 18, background: good ? "#E6F0E9" : "#F6E9E6", opacity: p, translate: `${(1 - p) * 60}px 0px` }}>
        <svg width={64} height={64} viewBox="-34 -34 68 68" style={{ flexShrink: 0 }}>{good ? <Tick x={0} y={0} r={30} p={sp(t, t1)} /> : <Cross x={0} y={0} r={30} p={sp(t, t1)} />}</svg>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 42, color: C.ink, lineHeight: 1.05 }}>{text}</div>
      </div>
    );
  };
  return (
    <Panel t={t} t0={t0} html={<>
      {row(50, "Denunciar un robo", de, true)}
      {row(200, "Acusar en público sin pruebas", ac, false)}
      {row(350, "Compartir la acusación", co, false)}
      {t > di - 0.2 && <div style={{ position: "absolute", left: 0, right: 0, top: 540, display: "flex", justifyContent: "center", opacity: lin(t, di - 0.2, di + 0.3) }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: C.white, background: C.navy, borderRadius: 14, padding: "14px 34px", borderLeft: `10px solid ${C.gold}` }}>Puede ser difamación</div>
      </div>}
    </>}>
      <rect x={0} y={0} width={940} height={720} fill={C.white} />
    </Panel>
  );
};

// 6. EL ERROR: la red de reenvíos
export const Errar: React.FC<{ t: number }> = ({ t }) => {
  const L = at("error"), t0 = L.t - 0.2, re = wt(L, "reenviar"), mu = wt(L, "multiplica"), bo = wt(L, "borrarlo");
  const ring1 = Array.from({ length: 6 }).map((_, i) => [470 + Math.cos(i * 1.047) * 190, 360 + Math.sin(i * 1.047) * 170]);
  const ring2 = Array.from({ length: 12 }).map((_, i) => [470 + Math.cos(i * 0.5236 + 0.26) * 380, 360 + Math.sin(i * 0.5236 + 0.26) * 300]);
  const p1 = lin(t, re, re + 0.8), p2 = lin(t, mu, mu + 1);
  const node = (x: number, y: number, on: number, k: number) => (
    <g key={k} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * on})`} opacity={0.35 + 0.65 * on}>
      <rect x={-20} y={-34} width={40} height={68} rx={8} fill={on > 0.5 ? C.red : "#9FB3C8"} />
      <rect x={-14} y={-26} width={28} height={46} rx={4} fill="#EEF2F6" />
    </g>
  );
  return (
    <Panel t={t} t0={t0} html={<Tag x={470} y={650} text="BORRARLO DESPUÉS NO LO ARREGLA" t={t} t0={bo - 0.2} tone="red" />}>
      <rect x={0} y={0} width={940} height={720} fill={C.paper} />
      {ring1.map(([x, y], i) => <path key={i} d={`M470 360 L${470 + (x - 470) * p1} ${360 + (y - 360) * p1}`} stroke={C.red} strokeWidth={4} opacity={0.6} />)}
      {ring2.map(([x, y], i) => { const [ax, ay] = ring1[Math.floor(i / 2)]; return <path key={i} d={`M${ax} ${ay} L${ax + (x - ax) * p2} ${ay + (y - ay) * p2}`} stroke={C.red} strokeWidth={3} opacity={0.5} />; })}
      {ring2.map(([x, y], i) => node(x, y, p2 > 0.95 ? 1 : 0, 100 + i))}
      {ring1.map(([x, y], i) => node(x, y, p1 > 0.95 ? 1 : 0, i))}
      {node(470, 360, 1, 999)}
    </Panel>
  );
};

// 7. LA SOLUCIÓN: denuncia + reglas del grupo
export const Solucion: React.FC<{ t: number }> = ({ t }) => {
  const L = at("solucion"), t0 = L.t - 0.2, de = wt(L, "denuncia"), re = wt(L, "reglas"), fo = wt(L, "fotos");
  const doc = lin(t, de - 0.2, de + 0.3);
  return (
    <Panel t={t} t0={t0} html={<>
      <Tag x={235} y={70} text="1 · DENUNCIA FORMAL" t={t} t0={de - 0.3} tone="green" />
      <Tag x={690} y={70} text="2 · REGLAS CLARAS" t={t} t0={re - 0.3} tone="green" />
    </>}>
      <rect x={0} y={0} width={940} height={720} fill={C.paper} />
      {doc > 0 && <g opacity={doc} transform={`translate(235 ${380 + (1 - doc) * 30})`}>
        <rect x={-130} y={-200} width={260} height={340} rx={14} fill={C.white} stroke="#D5DCE5" strokeWidth={3} />
        <text x={0} y={-140} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill={C.navy}>DENUNCIA</text>
        {[0, 1, 2, 3, 4].map((k) => <rect key={k} x={-95} y={-100 + k * 36} width={k === 4 ? 110 : 190} height={12} rx={6} fill="#D5DCE5" />)}
        <circle cx={70} cy={100} r={38} fill="none" stroke={C.navy} strokeWidth={5} /><path d="M52 100 L66 114 L90 86" stroke={C.navy} strokeWidth={6} fill="none" />
      </g>}
      {t > re - 0.3 && <g transform="translate(540 40) scale(0.95)"><Phone x={0} y={0} t={t} msgs={[{ t: re - 0.2, kind: "pin", text: "Sin fotos de sospechosos|Sin acusar sin pruebas|Avisos, no juicios" }]} /></g>}
    </Panel>
  );
};

// 8. QUÉ HACER
export const Pasos: React.FC<{ t: number }> = ({ t }) => {
  const P = [at("pasos", 0), at("pasos", 1), at("pasos", 2)], t0 = P[0].t - 0.2;
  const steps = [
    { title: "Denunciar ante la autoridad", sub: "no en el grupo", t1: wt(P[0], "denunciar") },
    { title: "Reglas para el grupo", sub: "acordadas por el patronato", t1: wt(P[1], "patronato") },
    { title: "Orientación en CONAFEPH", sub: "antes de que crezca", t1: wt(P[2], "orientacion") },
  ];
  const cur = t >= P[2].t - 0.15 ? 2 : t >= P[1].t - 0.15 ? 1 : 0;
  return (
    <Panel t={t} t0={t0} html={<>
      {steps.map((s, i) => {
        const p = lin(t, s.t1 - 0.4, s.t1), on = i === cur;
        return p <= 0 ? null : (
          <div key={i} style={{ position: "absolute", left: 40, top: 36 + i * 152, width: 860, height: 128, display: "flex", alignItems: "center", gap: 24, padding: "0 24px", boxSizing: "border-box", borderRadius: 18, background: on ? "#FFF4DC" : C.paper, borderLeft: on ? `10px solid ${C.gold}` : "10px solid transparent", opacity: p * (on ? 1 : 0.7), translate: `${(1 - p) * 60}px 0px` }}>
            <div style={{ width: 82, height: 82, borderRadius: 999, background: C.navy, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 800, fontSize: 46, flexShrink: 0 }}>{i + 1}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 42, color: C.ink, lineHeight: 1.05 }}>{s.title}</div>
              <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 30, color: C.sub, marginTop: 4 }}>{s.sub}</div>
            </div>
          </div>
        );
      })}
      {cur === 2 && <img src={LOGO} style={{ position: "absolute", left: 610, top: 510, width: 180, height: 180, opacity: lin(t, P[2].t, P[2].t + 0.4) }} />}
    </>}>
      <rect x={0} y={0} width={940} height={720} fill={C.white} />
      {cur === 2 && <Person x={330} y={950} s={0.62} look={CAST.asesor} t={t} pose="present" mood="happy" seed={5} />}
    </Panel>
  );
};

// 9. FINAL: la disculpa en el grupo y la familia tranquila
export const Final: React.FC<{ t: number }> = ({ t }) => {
  const L = at("final"), t0 = L.t - 0.2;
  return (
    <Panel t={t} t0={t0}>
      <rect x={0} y={0} width={940} height={720} fill={C.paper} />
      <g transform="translate(560 30) scale(0.95)"><Phone x={0} y={0} t={t} msgs={[{ t: t0 + 0.4, kind: "text", text: "Pido disculpas a" }, { t: t0 + 0.8, kind: "text", text: "don Mauricio." }]} /></g>
      <Person x={240} y={GY + 20} s={0.34} look={CAST.mauricio} t={t} pose="idle" mood="happy" seed={1} />
      <Person x={120} y={GY + 20} s={0.2} look={CAST.hija} t={t} pose="wave" mood="happy" seed={6} />
      <Person x={370} y={GY + 20} s={0.2} flip look={CAST.hijo} t={t} pose="wave" mood="happy" seed={7} />
    </Panel>
  );
};

// 10. CIERRE
export const Cierre: React.FC<{ t: number }> = ({ t }) => {
  const L = at("cierre"), t0 = L.t - 0.2, p = sp(t, t0, 14), q = lin(t, t0 + 0.4, t0 + 1);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", left: 540, top: 820, width: 560, height: 560, translate: "-50% -50%", scale: `${0.9 + 0.1 * p}`, opacity: clamp(p * 2), borderRadius: 999, background: C.white, boxShadow: "0 30px 60px rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <img src={LOGO} style={{ width: 480, height: 480 }} />
      </div>
      <div style={{ position: "absolute", left: 100, width: 880, top: 1150, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 92, color: C.white, letterSpacing: 3, opacity: q }}>CONAFEPH</div>
      <div style={{ position: "absolute", left: 100, width: 880, top: 1265, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 40, color: C.gold, opacity: q }}>Orientación para patronatos y comunidades</div>
    </div>
  );
};
