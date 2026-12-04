// Escenas del reel "Cerró la calle para su fiesta". Cada escena recibe el tiempo absoluto t (segundos).
import React from "react";
import { staticFile } from "remotion";
import { C, at, wt, sp, lin, clamp, mouth } from "./lib";
import { Person, Look } from "./Person";
import { House, Tent, Lights, Speaker, Chair, Car, Ambulance, ClockIcon, Siren, Stars, Confetti, Check, BigX } from "./Props";
import { Bg, Defs, KTitle, Chip, StepCard } from "./UI";

const LOGO = staticFile("conafeph-logo.png");
export const CAST: Record<string, Look> = {
  neto: { skin: "#B97A56", hair: "#2A1E18", shirt: "#F5EFE2", pants: "#3B3F5C", hairStyle: "short", mustache: true, belly: true, partyHat: C.violet, collar: "#E3DACB" },
  gladys: { skin: "#E3B08C", hair: "#5A2E22", shirt: "#3FA7A0", pants: "#2E2A4A", hairStyle: "curly", glasses: true, dress: true, shoes: "#7A2E3A" },
  asesora: { skin: "#8D5A3B", hair: "#1E1612", shirt: C.green, pants: "#203A5C", hairStyle: "ponytail" },
};
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><Defs />{children}</svg>
);
const Street: React.FC<{ y?: number; col?: string }> = ({ y = 1150, col = "#2B2450" }) => (
  <g>
    <rect x={0} y={y} width={1080} height={1920 - y} fill={col} />
    <rect x={0} y={y} width={1080} height={18} fill="rgba(255,255,255,0.08)" />
    {Array.from({ length: 7 }).map((_, i) => <rect key={i} x={i * 180 + 20} y={y + 160} width={100} height={14} rx={7} fill="rgba(255,255,255,0.18)" />)}
  </g>
);
const note = <path d="M-10 25 A14 14 0 1 1 -10 24 M4 22 V-30 L30 -38 V14 A14 14 0 1 1 30 13" fill="none" stroke={C.ink} strokeWidth={9} />;
const alert = <g><path d="M0 -38 L40 34 L-40 34 Z" fill={C.ink} /><rect x={-5} y={-12} width={10} height={26} fill="#FFF" /><circle cy={24} r={5} fill="#FFF" /></g>;

// 1. GANCHO
export const Hook: React.FC<{ t: number }> = ({ t }) => {
  const L = at("hook"), ce = wt(L, "cerro"), fi = wt(L, "fiesta"), na = wt(L, "nadie"), to = wt(L, "toldos");
  const tp = sp(t, to - 0.3, 12);
  return (
    <>
      <Bg top="#141A44" bot="#2C1F5E" t={t} blobs={[C.violet, C.pink, C.sky]} />
      <Svg>
        <Stars t={t} h={600} />
        <House x={-60} y={1150} w={300} h={420} col="#5B4BA8" lit />
        <House x={840} y={1150} w={300} h={460} col="#3E7C8C" lit />
        <Street />
        <Lights x1={0} x2={1080} y={690} sag={70} t={t} />
        <g transform={`translate(0 ${(1 - tp) * 600})`}>
          <Tent x={250} y={1150} w={580} t={t} />
          {[330, 450, 570, 690].map((x, i) => <Chair key={i} x={x} y={1230} s={0.7} col={i % 2 ? "#F2F2F7" : "#FFD27A"} />)}
          <Speaker x={300} y={1180} s={0.75} t={t} />
        </g>
        <Person x={760} y={1290} s={0.62} flip look={CAST.neto} t={t} pose="wave" mood="happy" seed={1} />
      </Svg>
      <KTitle text="Cerró la *calle*" y={350} t={t} t0={ce - 0.15} size={112} />
      <KTitle text="para su *fiesta*" y={600} t={t} t0={fi - 0.35} size={112} mark={C.sun} markText={C.ink} rot={2} />
      <Chip x={540} y={1010} t={t} t0={na - 0.1} text="Sin paso" bg={C.coral} fg={C.white} size={56} rot={-6} icon={alert} />
    </>
  );
};

// 2. PROBLEMAS: tres golpes visuales que se reemplazan
export const Problemas: React.FC<{ t: number }> = ({ t }) => {
  const L = at("problemas"), mu = wt(L, "musica"), ca = wt(L, "carros"), am = wt(L, "ambulancia"), pu = wt(L, "pudo");
  const ph = t < ca - 0.2 ? 0 : t < am - 0.2 ? 1 : 2;
  const enter = (t0: number) => sp(t, t0, 13);
  return (
    <>
      <Bg top="#1B1440" bot="#3A1A4F" t={t} blobs={[C.coral, C.violet, C.sun]} />
      <Svg>
        <Street y={1180} col="#241C44" />
        {ph === 0 && (<g transform={`translate(0 ${(1 - enter(mu - 0.3)) * 500})`}><Speaker x={430} y={1260} s={1.25} t={t} /><ClockIcon x={760} y={960} r={110} t={t} /></g>)}
        {ph === 1 && (<g transform={`translate(${(1 - enter(ca - 0.2)) * -900} 0)`}><Car x={300} y={1270} s={0.78} col={C.sky} /><Car x={790} y={1270} s={0.78} col={C.sun} flip /></g>)}
        {ph === 2 && (<g>
          <g transform={`translate(${(1 - enter(am - 0.2)) * 900} 0)`}><Ambulance x={560} y={1280} s={0.85} t={t} /></g>
          <BigX cx={540} cy={1100} r={190} p={lin(t, pu - 0.1, pu + 0.4)} />
        </g>)}
      </Svg>
      <Chip x={540} y={450} t={t} t0={mu - 0.1} text="Música hasta las 2 a. m." bg={C.sun} size={46} icon={note} rot={-3} />
      <Chip x={540} y={580} t={t} t0={ca - 0.1} text="Carros atrapados" bg={C.sky} size={46} rot={2} />
      <Chip x={540} y={710} t={t} t0={am - 0.1} text="Ambulancia sin paso" bg={C.coral} fg={C.white} size={48} icon={alert} rot={-2} />
    </>
  );
};

// 3. EL PLEITO: cada quien habla con su boca sincronizada
export const Pleito: React.FC<{ t: number }> = ({ t }) => {
  const nT = t >= at("pleito", 1).t - 0.15;
  const qu = wt(at("pleito", 1), "quince");
  const gp = sp(t, at("pleito").t - 0.3, 14), np = sp(t, at("pleito", 1).t - 0.4, 14);
  return (
    <>
      <Bg top={nT ? "#B4462F" : "#3A2F7A"} bot={nT ? "#4A1A1E" : "#16143A"} t={t} blobs={nT ? [C.sun, C.coral, C.pink] : [C.sky, C.violet, C.mint]} />
      <Svg>
        <circle cx={nT ? 790 : 290} cy={950} r={360} fill={nT ? C.sun : C.sky} opacity={0.22} filter="url(#soft)" />
        <rect x={0} y={1290} width={1080} height={630} fill="rgba(10,10,30,0.35)" />
        <g opacity={nT ? 0.8 : 1}><Person x={290} y={1290} s={0.98} look={CAST.gladys} t={t} pose={nT ? "akimbo" : "point"} talk={mouth("gladys", t)} mood={nT ? "worried" : "angry"} seed={3} /></g>
        <g opacity={nT ? 1 : 0.8}><Person x={800} y={1290} s={0.98} flip look={CAST.neto} t={t} pose={nT ? "present" : "akimbo"} talk={mouth("neto", t)} mood={nT ? "happy" : "neutral"} seed={1} /></g>
        {nT && t > qu - 0.3 && (
          <g transform={`translate(540 ${700 - sp(t, qu - 0.3) * 40 + Math.sin(t * 2) * 10}) scale(${sp(t, qu - 0.3)})`}>
            <path d="M0 110 Q-8 160 6 220" stroke="#FFF" strokeWidth={4} fill="none" />
            <ellipse cx={0} cy={0} rx={100} ry={115} fill={C.pink} />
            <text x={0} y={36} textAnchor="middle" fontFamily="Brand" fontWeight={900} fontSize={108} fill="#FFF">15</text>
          </g>
        )}
      </Svg>
      {!nT ? <Chip x={540} y={430} t={t} t0={at("pleito").t - 0.3 + 0 * gp} text="Doña Gladys · vecina" size={40} /> : <Chip x={540} y={430} t={t} t0={at("pleito", 1).t - 0.3 + 0 * np} text="Don Neto · el de la fiesta" size={40} bg={C.sun} />}
    </>
  );
};

// 4. TENSIÓN: pantalla dividida en diagonal
export const Tension: React.FC<{ t: number }> = ({ t }) => {
  const L = at("tension"), tr = wt(L, "tradicion"), fa = wt(L, "familia"), em = wt(L, "emergencia");
  const k = sp(t, L.t - 0.3, 16), off = (1 - k) * 1200;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#E8623F,#8A2B3A)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Defs />
        <path d={`M${700 + off} 0 L1080 0 L1080 1920 L${380 + off} 1920 Z`} fill="#1F3D7A" />
        <path d={`M${700 + off} 0 L${380 + off} 1920`} stroke={C.sun} strokeWidth={16} />
        <g transform={`translate(270 870) scale(${sp(t, tr - 0.2)})`}>
          <rect x={-120} y={-40} width={240} height={110} rx={18} fill={C.cream} /><rect x={-90} y={-120} width={180} height={90} rx={16} fill={C.pink} />
          {[-50, 0, 50].map((x) => <g key={x}><rect x={x - 5} y={-170} width={10} height={50} fill={C.sun} /><ellipse cx={x} cy={-178} rx={8} ry={14} fill={C.coral} /></g>)}
          <text x={0} y={42} textAnchor="middle" fontFamily="Brand" fontWeight={900} fontSize={64} fill={C.coral}>15</text>
        </g>
        <g transform={`translate(810 900) scale(${0.42 * sp(t, em - 0.3)})`}><Ambulance x={0} y={0} t={t} /></g>
        <Person x={260} y={1290} s={0.6} look={CAST.neto} t={t} pose="present" mood="happy" seed={1} />
        <Person x={820} y={1290} s={0.6} flip look={CAST.gladys} t={t} pose="akimbo" mood="worried" seed={3} />
      </svg>
      <Chip x={270} y={470} t={t} t0={tr - 0.15} text="Tradición" bg={C.sun} size={46} rot={-4} />
      <Chip x={270} y={590} t={t} t0={fa - 0.15} text="Familia" bg={C.cream} size={46} rot={3} />
      <Chip x={790} y={530} t={t} t0={em - 0.15} text="Emergencia" bg={C.coral} fg={C.white} size={44} rot={4} icon={alert} />
    </>
  );
};

// 5. LO QUE HAY QUE SABER
export const Saber: React.FC<{ t: number }> = ({ t }) => {
  const L = at("saber"), ma = wt(L, "mal"), av = wt(L, "aviso"), li = wt(L, "libre"), em = wt(L, "emergencias");
  const cp = sp(t, av - 0.5, 14);
  const amb = lin(t, em - 0.2, em + 2.2, 0, 1, (x) => x);
  return (
    <>
      <Bg top="#0E5C55" bot="#062F2E" t={t} blobs={[C.mint, C.sky, C.sun]} />
      <KTitle text="Hacer fiesta *no* *está* *mal*" y={360} t={t} t0={L.t - 0.1} size={86} mark={C.mint} markText={C.ink} />
      {cp > 0 && (
        <div style={{ position: "absolute", left: 110, width: 860, top: 690, translate: `0px ${(1 - cp) * 300}px`, opacity: clamp(cp * 2), background: C.cream, borderRadius: 40, padding: "34px 40px", boxSizing: "border-box", boxShadow: "0 20px 50px rgba(0,0,0,0.35)" }}>
          {[["Aviso a los vecinos", av], ["Paso libre para emergencias", li]].map(([txt, tt], i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 26, height: 120, opacity: t > (tt as number) - 0.3 ? 1 : 0.25 }}>
              <svg width={100} height={100} viewBox="-50 -50 100 100"><Check x={0} y={0} p={lin(t, (tt as number) - 0.2, (tt as number) + 0.5)} /></svg>
              <span style={{ fontFamily: "Brand", fontWeight: 900, fontSize: 48, color: C.ink, textTransform: "uppercase", lineHeight: 1.05 }}>{txt as string}</span>
            </div>
          ))}
        </div>
      )}
      <Svg>
        <rect x={60} y={1150} width={960} height={120} rx={30} fill="rgba(0,0,0,0.25)" />
        <path d="M120 1210 H960" stroke={C.mint} strokeWidth={10} strokeDasharray="40 26" strokeDashoffset={-t * 120} opacity={t > li - 0.3 ? 1 : 0} />
        {t > em - 0.2 && <g transform={`translate(${-200 + amb * 1400} 0)`}><Ambulance x={0} y={1262} s={0.36} t={t} /></g>}
      </Svg>
      <Chip x={540} y={600} t={t} t0={ma + 0.2} text="pero…" bg={C.sun} size={40} rot={-3} />
    </>
  );
};

// 6. LO QUE EMPEORA
export const Mito: React.FC<{ t: number }> = ({ t }) => {
  const L = at("mito"), po = wt(L, "policia"), ha = wt(L, "hablar"), bu = wt(L, "bulla"), ca = wt(L, "calienta");
  return (
    <>
      <Bg top="#3A0D1E" bot="#12050C" t={t} blobs={[C.coral, C.violet, C.coral]} />
      <Svg>
        <g transform={`translate(0 ${(1 - sp(t, po - 0.4)) * -500})`}><Siren x={540} y={720} s={1.1} t={t} /></g>
        {t > bu - 0.4 && <g transform={`translate(0 ${(1 - sp(t, bu - 0.4)) * 500})`}><Speaker x={470} y={1260} s={0.95} t={t * 1.6} /></g>}
        <BigX cx={540} cy={930} r={330} p={lin(t, ca - 0.25, ca + 0.4)} />
      </Svg>
      <Chip x={540} y={830} t={t} t0={ha - 0.1} text="Sin hablar primero" bg={C.cream} size={46} rot={-3} />
      <Chip x={540} y={950} t={t} t0={bu - 0.1} text="Más bulla" bg={C.pink} size={50} rot={3} icon={note} />
      <KTitle text="Solo calienta el *pleito*" y={380} t={t} t0={ca - 0.1} size={92} mark={C.coral} />
    </>
  );
};

// 7. LO QUE FUNCIONA
export const Pasos: React.FC<{ t: number }> = ({ t }) => {
  const p1 = at("pasos").t, p2 = at("pasos", 1).t, p3 = at("pasos", 2).t;
  const act = t >= p3 - 0.2 ? 2 : t >= p2 - 0.2 ? 1 : 0;
  const bgs = [["#FF8A65", "#5A2A6A"], ["#5FA8D3", "#1F2E6A"], ["#2DD4A0", "#0E3A4A"]];
  return (
    <>
      <Bg top={bgs[act][0]} bot={bgs[act][1]} t={t} blobs={[C.sun, C.cream, C.sky]} />
      <StepCard y={440} n={1} title="AVISAR CON TIEMPO" sub="Y acordar la hora en que termina" col="#E8623F" on={act === 0} t={t} t0={p1 - 0.2} />
      <StepCard y={630} n={2} title="PATRONATO" sub="Reglas claras para eventos" col="#3D7DD8" on={act === 1} t={t} t0={p2 - 0.2} />
      <StepCard y={820} n={3} title="ORIENTACIÓN" sub="en CONAFEPH" col={C.green} on={act === 2} t={t} t0={p3 - 0.2} logo={LOGO} />
      <Svg><Person x={250} y={1290} s={0.5} look={CAST.asesora} t={t} pose={act === 2 ? "thumb" : "present"} mood="happy" seed={5} /></Svg>
      <Chip x={660} y={1150} t={t} t0={p1 + 0.4} text="Asesora CONAFEPH" bg={C.green} fg={C.white} size={40} />
    </>
  );
};

// 8. FINAL: la fiesta a un lado, la calle libre
export const Final: React.FC<{ t: number }> = ({ t }) => {
  const L = at("final"), to = wt(L, "todos");
  const amb = lin(t, L.t + 0.6, L.t + 3.2, 0, 1, (x) => x);
  return (
    <>
      <Bg top="#2A1F5C" bot="#5A2A6A" t={t} blobs={[C.sun, C.pink, C.mint]} />
      <Svg>
        <Stars t={t} h={500} />
        <House x={-60} y={1100} w={260} h={360} col="#5B4BA8" lit />
        <House x={860} y={1100} w={260} h={400} col="#3E7C8C" lit />
        <rect x={0} y={1100} width={1080} height={820} fill="#2B2450" />
        <Lights x1={0} x2={1080} y={640} sag={60} t={t} />
        <Tent x={140} y={1100} w={420} t={t} colA={C.mint} />
        <Person x={270} y={1110} s={0.4} look={CAST.neto} t={t} pose="cheer" mood="happy" seed={1} />
        <Person x={430} y={1110} s={0.4} look={CAST.gladys} t={t} pose="cheer" mood="happy" seed={3} />
        <path d="M80 1210 H1000" stroke={C.mint} strokeWidth={12} strokeDasharray="44 28" strokeDashoffset={-t * 140} />
        <g transform={`translate(${-300 + amb * 1700} 0)`}><Ambulance x={0} y={1290} s={0.5} t={t} /></g>
        <Confetti t={t} t0={to - 0.2} />
      </Svg>
      <KTitle text="La fiesta es *de* *todos*" y={380} t={t} t0={L.t - 0.1} size={100} mark={C.mint} markText={C.ink} />
    </>
  );
};

// 9. CIERRE
export const Cierre: React.FC<{ t: number }> = ({ t }) => {
  const t0 = at("cierre").t - 0.2, p = sp(t, t0, 11);
  return (
    <>
      <Bg top="#0E2A47" bot="#0A1A30" t={t} blobs={[C.green, C.sky, C.sun]} />
      <Svg>
        {[0, 1, 2].map((k) => { const q = ((t - t0) * 0.6 + k / 3) % 1; return t > t0 ? <circle key={k} cx={540} cy={780} r={260 + q * 300} fill="none" stroke={C.mint} strokeWidth={6} opacity={(1 - q) * 0.6} /> : null; })}
        <g transform={`translate(540 780) scale(${p})`}><circle r={260} fill="#FFF" /><image href={LOGO} x={-225} y={-225} width={450} height={450} /></g>
      </Svg>
      <KTitle text="CONAFEPH" y={1080} t={t} t0={t0 + 0.5} size={120} color={C.white} rot={0} />
      <Chip x={540} y={1290} t={t} t0={t0 + 1} text="Orientación para patronatos" bg={C.sun} size={40} />
    </>
  );
};
