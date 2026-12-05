// Escenas del reel "El agua de su techo cae en mi patio" (estilo didáctico con diagramas en corte).
import React from "react";
import { staticFile } from "remotion";
import { C, FONT, at, wt, sp, lin, clamp, mouth } from "./lib";
import { Person, Look } from "./Person";
import { Check, BigX } from "./Props";
import { Bg, Defs, KTitle, Chip, StepCard } from "./UI";

const LOGO = staticFile("conafeph-logo.png");
export const CAST: Record<string, Look> = {
  rolando: { skin: "#C98A62", hair: "#B8B4AA", shirt: "#2F4B7C", pants: "#4A3F35", hairStyle: "short", beard: true, glasses: true, belly: true },
  sonia: { skin: "#A86E4B", hair: "#1E1612", shirt: "#F2A93B", pants: "#3A2A4A", hairStyle: "bun", dress: true, shoes: "#7A2E3A" },
  asesor: { skin: "#E3B08C", hair: "#2B211E", shirt: C.green, pants: "#203A5C", hairStyle: "short", glasses: true },
};
const G = 1180; // nivel del suelo en los diagramas
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><Defs />{children}</svg>
);
const Section: React.FC<{ label: string; t: number; t0: number; col?: string }> = ({ label, t, t0, col = C.sun }) => {
  const p = sp(t, t0, 14);
  return p <= 0 ? null : (
    <div style={{ position: "absolute", left: 540, top: 395, translate: `-50% -50%`, scale: `${p}`, padding: "8px 26px", borderRadius: 999, border: `4px solid ${col}`, color: col, fontFamily: FONT, fontWeight: 900, fontSize: 30, letterSpacing: 4 }}>{label}</div>
  );
};

// lluvia
const Rain: React.FC<{ t: number; k?: number; bottom?: number }> = ({ t, k = 1, bottom = G }) => (
  <g opacity={0.75 * k}>
    {Array.from({ length: 70 }).map((_, i) => {
      const x = (i * 157) % 1100, sp2 = 900 + (i % 5) * 120, y = ((t * sp2 + i * 211) % (bottom + 200)) - 150;
      return y > bottom ? null : <path key={i} d={`M${x} ${y} l-10 46`} stroke="#BFE6FF" strokeWidth={4} strokeLinecap="round" />;
    })}
  </g>
);
const Cloud: React.FC<{ x: number; y: number; s?: number; col?: string }> = ({ x, y, s = 1, col = "#5E6B8C" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={col}>
    <circle cx={-90} cy={10} r={60} /><circle cx={0} cy={-20} r={85} /><circle cx={95} cy={10} r={62} /><rect x={-150} y={10} width={300} height={62} rx={31} />
  </g>
);

// casas en corte: la de don Rolando (techo inclinado hacia la vecina) y la de doña Sonia
const CrossSection: React.FC<{ t: number; flow: number; stain: number; puddle: number; gutter?: number; pipe?: number; piped?: number }> = ({ t, flow, stain, puddle, gutter = 0, pipe = 0, piped = 0 }) => {
  const edgeX = 590, edgeY = G - 318;
  return (
    <g>
      <rect x={0} y={G} width={1080} height={1920 - G} fill="#3B2F2A" />
      <rect x={0} y={G} width={1080} height={22} fill="#5C4A3E" />
      {/* casa de don Rolando */}
      <rect x={90} y={G - 330} width={380} height={330} fill="#7FA7D9" />
      <rect x={120} y={G - 300} width={320} height={300} fill="#DCE8F6" />
      <rect x={300} y={G - 210} width={90} height={210} fill="#8E6444" />
      <polygon points={`60,${G - 500} ${edgeX + 10},${G - 330} ${edgeX + 10},${G - 300} 60,${G - 470}`} fill="#B5533C" />
      <polygon points={`60,${G - 500} ${edgeX + 10},${G - 330} ${edgeX + 10},${G - 318} 60,${G - 488}`} fill="rgba(255,255,255,0.18)" />
      {/* casa de doña Sonia */}
      <rect x={690} y={G - 300} width={330} height={300} fill="#F2C48A" />
      <rect x={720} y={G - 270} width={270} height={270} fill="#FFF1DC" />
      <rect x={670} y={G - 326} width={370} height={30} rx={6} fill="#8A5A3C" />
      <rect x={840} y={G - 210} width={90} height={210} fill="#8E6444" />
      {/* mancha de humedad / moho */}
      {stain > 0 && <g opacity={clamp(stain)}>
        <path d={`M690 ${G} L690 ${G - 40 - 180 * stain} Q712 ${G - 60 - 200 * stain} 740 ${G - 30 - 150 * stain} Q770 ${G - 10 - 90 * stain} 760 ${G} Z`} fill="#5E6B3A" opacity={0.8} />
        {[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={705 + (k * 23) % 50} cy={G - 30 - ((k * 61) % 150) * stain} r={8 + (k % 3) * 4} fill="#3F4A26" opacity={0.7} />)}
      </g>}
      {/* charco */}
      {puddle > 0 && <ellipse cx={600} cy={G + 10} rx={20 + 90 * puddle} ry={6 + 10 * puddle} fill="#6FB7E8" opacity={0.85} />}
      {/* chorro desde la orilla del techo */}
      {flow > 0 && <path d={`M${edgeX} ${edgeY} Q${edgeX + 18} ${edgeY + 120} ${edgeX + 8} ${G}`} stroke="#8FD0FF" strokeWidth={18 * flow} fill="none" strokeDasharray="30 18" strokeDashoffset={-t * 260} strokeLinecap="round" />}
      {/* canal y bajante */}
      {gutter > 0 && <path d={`M${edgeX - 60} ${edgeY - 6} L${edgeX - 60 + 90 * gutter} ${edgeY - 6 + 4 * gutter}`} stroke="#E7ECF2" strokeWidth={30} strokeLinecap="round" />}
      {gutter > 0 && <path d={`M${edgeX - 60} ${edgeY - 6} L${edgeX - 60 + 90 * gutter} ${edgeY - 6 + 4 * gutter}`} stroke="#9AA6B2" strokeWidth={8} strokeLinecap="round" transform="translate(0 10)" />}
      {pipe > 0 && (() => {
        const pts = [[edgeX + 20, edgeY + 4], [edgeX + 20, edgeY + 50], [480, edgeY + 110], [480, G - 30], [420, G - 30]];
        let len = 0; const seg: number[] = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); len += d; }
        let rem = len * pipe, d = `M${pts[0][0]} ${pts[0][1]}`;
        for (let i = 1; i < pts.length && rem > 0; i++) { const f = Math.min(1, rem / seg[i - 1]); d += ` L${pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f} ${pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f}`; rem -= seg[i - 1]; }
        return <g><path d={d} stroke="#C9D2DC" strokeWidth={30} fill="none" strokeLinejoin="round" strokeLinecap="round" /><path d={d} stroke="#8FD0FF" strokeWidth={10} fill="none" strokeDasharray="20 16" strokeDashoffset={-t * 200} opacity={piped} strokeLinejoin="round" /></g>;
      })()}
      {piped > 0 && <ellipse cx={360} cy={G + 10} rx={70 * piped} ry={10} fill="#6FB7E8" opacity={0.7} />}
    </g>
  );
};

// etiqueta con línea que señala un punto del diagrama
const Callout: React.FC<{ x: number; y: number; tx: number; ty: number; text: string; t: number; t0: number; bg?: string; fg?: string }> = ({ x, y, tx, ty, text, t, t0, bg = C.sun, fg = C.ink }) => {
  const p = lin(t, t0, t0 + 0.45);
  if (p <= 0) return null;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={`M${x} ${y} L${x + (tx - x) * p} ${y + (ty - y) * p}`} stroke={bg} strokeWidth={7} strokeDasharray="4 12" strokeLinecap="round" />
        <circle cx={tx} cy={ty} r={14 * p} fill={bg} /><circle cx={tx} cy={ty} r={26 * p} fill="none" stroke={bg} strokeWidth={4} opacity={0.6} />
      </svg>
      <Chip x={x} y={y} t={t} t0={t0} text={text} bg={bg} fg={fg} size={38} />
    </>
  );
};

// flecha curva didáctica
const Arrow: React.FC<{ d: string; p: number; col: string; w?: number }> = ({ d, p, col, w = 12 }) => (
  <path d={d} stroke={col} strokeWidth={w} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} markerEnd={p > 0.95 ? "url(#ah)" : undefined} />
);

// 1. GANCHO: llueve y el chorro cae en el patio de doña Sonia
export const Hook: React.FC<{ t: number }> = ({ t }) => {
  const L = at("hook"), ag = wt(L, "agua"), pa = wt(L, "patio");
  return (
    <>
      <Bg top="#2B3A67" bot="#141B33" t={t} blobs={[C.sky, C.violet, C.sky]} />
      <Svg>
        <Cloud x={300} y={560} s={1.1} /><Cloud x={820} y={620} s={0.9} col="#4E5A7A" />
        <CrossSection t={t} flow={sp(t, ag - 0.3)} stain={0} puddle={lin(t, ag, pa + 1.5)} />
        <Rain t={t} />
        <Person x={640} y={G + 110} s={0.42} look={CAST.sonia} t={t} pose="shrug" mood="worried" seed={3} />
      </Svg>
      <KTitle text="El agua de *su* *techo*" y={420} t={t} t0={ag - 0.2} size={92} mark={C.sky} markText={C.ink} />
      <KTitle text="cae en *mi* *patio*" y={640} t={t} t0={pa - 0.4} size={92} mark={C.coral} rot={2} />
    </>
  );
};

// 2. EL PROBLEMA, explicado en el diagrama
export const Diagrama: React.FC<{ t: number }> = ({ t }) => {
  const L = at("diagrama"), ca = wt(L, "caida"), mo = wt(L, "moja"), hu = wt(L, "humedad"), ch = wt(L, "charcos");
  return (
    <>
      <Bg top="#1F2D52" bot="#0F172E" t={t} blobs={[C.sky, C.violet, C.mint]} />
      <Section label="EL PROBLEMA" t={t} t0={L.t - 0.2} />
      <Svg>
        <defs><marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill={C.sun} /></marker></defs>
        <CrossSection t={t} flow={1} stain={lin(t, mo, hu + 1.5)} puddle={lin(t, L.t, ch + 0.8)} />
        <Rain t={t} k={0.7} />
        <Arrow d={`M120 ${G - 560} L520 ${G - 410}`} p={lin(t, ca - 0.2, ca + 0.6)} col={C.sun} />
      </Svg>
      <Callout x={330} y={560} tx={330} ty={G - 470} text="Caída del techo" t={t} t0={ca - 0.1} />
      <Callout x={830} y={760} tx={720} ty={G - 120} text="Humedad" t={t} t0={hu - 0.1} bg={C.mint} />
      <Callout x={300} y={1000} tx={590} ty={G + 6} text="Charcos" t={t} t0={ch - 0.2} bg={C.sky} />
    </>
  );
};

// 3. EL PLEITO
export const Pleito: React.FC<{ t: number }> = ({ t }) => {
  const rT = t >= at("pleito", 1).t - 0.15;
  const mo = wt(at("pleito"), "hongos"), ll = wt(at("pleito", 1), "lluvia");
  return (
    <>
      <Bg top={rT ? "#2F4B7C" : "#B4562F"} bot={rT ? "#121C33" : "#4A1E14"} t={t} blobs={rT ? [C.sky, C.violet, C.sky] : [C.sun, C.coral, C.pink]} />
      <Svg>
        <circle cx={rT ? 800 : 290} cy={950} r={360} fill={rT ? C.sky : C.sun} opacity={0.22} filter="url(#soft)" />
        <rect x={0} y={1290} width={1080} height={630} fill="rgba(10,10,30,0.35)" />
        <g opacity={rT ? 0.8 : 1}><Person x={290} y={1290} s={0.98} look={CAST.sonia} t={t} pose={rT ? "akimbo" : "point"} talk={mouth("sonia", t)} mood="angry" seed={3} /></g>
        <g opacity={rT ? 1 : 0.8}><Person x={800} y={1290} s={0.98} flip look={CAST.rolando} t={t} pose={rT ? "shrug" : "akimbo"} talk={mouth("rolando", t)} mood="neutral" seed={1} /></g>
        {!rT && t > mo - 0.3 && <g transform={`translate(540 700) scale(${sp(t, mo - 0.3)})`}>{[0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={Math.cos(k) * 60} cy={Math.sin(k * 1.7) * 50} r={22 + (k % 3) * 10} fill="#5E6B3A" opacity={0.85} />)}<text y={130} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={C.cream}>HONGOS</text></g>}
        {rT && t > ll - 0.3 && <g transform={`translate(540 ${680 + Math.sin(t * 2) * 8}) scale(${sp(t, ll - 0.3)})`}><Cloud x={0} y={0} s={0.8} col="#DCE8F6" /></g>}
      </Svg>
      {!rT ? <Chip x={540} y={470} t={t} t0={at("pleito").t - 0.3} text="Doña Sonia · vecina" size={40} /> : <Chip x={540} y={470} t={t} t0={at("pleito", 1).t - 0.3} text="Don Rolando · dueño del techo" size={38} bg={C.sky} />}
    </>
  );
};

// 4. TENSIÓN
export const Tension: React.FC<{ t: number }> = ({ t }) => {
  const L = at("tension"), na = wt(L, "naturaleza"), da = wt(L, "danos"), ma = wt(L, "manchandose");
  const k = sp(t, L.t - 0.3, 16), off = (1 - k) * 1200;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#3D6FB6,#1C2F5C)" }} />
      <Svg>
        <path d={`M${700 + off} 0 L1080 0 L1080 1920 L${380 + off} 1920 Z`} fill="#C2553A" />
        <path d={`M${700 + off} 0 L${380 + off} 1920`} stroke={C.sun} strokeWidth={16} />
        <g transform={`translate(270 860) scale(${sp(t, na - 0.2)})`}><Cloud x={0} y={0} s={0.8} col="#DCE8F6" /></g>
        <g transform={`translate(800 860) scale(${sp(t, da - 0.2)})`}>
          {[0, 1, 2].map((i) => <g key={i} transform={`translate(${(i - 1) * 50} ${-i * 18})`}><circle r={52} fill="#F2C230" /><circle r={52} fill="none" stroke="#8A6414" strokeWidth={6} /><text y={20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill="#8A6414">L</text></g>)}
        </g>
        <Person x={260} y={1290} s={0.6} look={CAST.rolando} t={t} pose="shrug" mood="neutral" seed={1} />
        <Person x={820} y={1290} s={0.6} flip look={CAST.sonia} t={t} pose="akimbo" mood="worried" seed={3} />
      </Svg>
      <Chip x={270} y={520} t={t} t0={na - 0.15} text="La naturaleza" bg={C.cream} size={42} rot={-4} />
      <Chip x={800} y={520} t={t} t0={da - 0.15} text="Los daños" bg={C.sun} size={44} rot={4} />
      <Chip x={540} y={1110} t={t} t0={ma - 0.4} text="La pared sigue manchándose" bg={C.coral} fg={C.white} size={36} />
    </>
  );
};

// 5. LA REGLA GENERAL: a dónde sí y a dónde no puede ir el agua
export const Regla: React.FC<{ t: number }> = ({ t }) => {
  const L = at("regla"), pr = wt(L, "propio"), ca = wt(L, "calle"), nu = wt(L, "nunca");
  const opts: [string, number, boolean][] = [["Su propio terreno", pr, true], ["La calle", ca, true], ["La casa del vecino", nu, false]];
  return (
    <>
      <Bg top="#0E5C55" bot="#062F2E" t={t} blobs={[C.mint, C.sky, C.sun]} />
      <Section label="LA REGLA GENERAL" t={t} t0={L.t - 0.2} col={C.mint} />
      <KTitle text="Cada techo echa *su* *agua*" y={450} t={t} t0={L.t + 0.6} size={84} mark={C.mint} markText={C.ink} />
      <Svg>
        <g transform="translate(540 820)">
          <polygon points="-140,-40 0,-140 140,-40" fill="#B5533C" /><rect x={-110} y={-40} width={220} height={150} fill="#7FA7D9" /><rect x={-30} y={30} width={60} height={80} fill="#8E6444" />
          {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${-120 + i * 48} ${-220 + ((t * 300 + i * 40) % 80)} l-6 24`} stroke="#8FD0FF" strokeWidth={6} strokeLinecap="round" />)}
        </g>
      </Svg>
      {opts.map(([txt, tt, ok], i) => {
        const p = sp(t, tt - 0.2, 13);
        return p <= 0 ? null : (
          <div key={i} style={{ position: "absolute", left: 130, width: 820, top: 990 + i * 96, height: 84, scale: `${p}`, display: "flex", alignItems: "center", gap: 22, padding: "0 26px", boxSizing: "border-box", borderRadius: 24, background: ok ? "rgba(45,212,160,0.18)" : "rgba(255,94,91,0.22)", border: `4px solid ${ok ? C.mint : C.coral}` }}>
            <svg width={64} height={64} viewBox="-50 -50 100 100">{ok ? <Check x={0} y={0} p={lin(t, tt - 0.1, tt + 0.5)} /> : <g><circle r={44} fill={C.coral} /><path d="M-18 -18 L18 18 M18 -18 L-18 18" stroke="#FFF" strokeWidth={11} strokeLinecap="round" /></g>}</svg>
            <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 42, color: C.cream, textTransform: "uppercase" }}>{txt}</span>
          </div>
        );
      })}
    </>
  );
};

// 6. LO QUE EMPEORA
export const Mito: React.FC<{ t: number }> = ({ t }) => {
  const L = at("mito"), ta = wt(L, "tapar"), ma = wt(L, "manguera"), em = wt(L, "empeora");
  const hp = sp(t, ma - 0.3);
  return (
    <>
      <Bg top="#3A0D1E" bot="#12050C" t={t} blobs={[C.coral, C.violet, C.coral]} />
      <Svg>
        <g transform={`translate(330 840) scale(${sp(t, ta - 0.3)})`}>
          <rect x={-40} y={-160} width={80} height={220} rx={10} fill="#C9D2DC" /><rect x={-60} y={40} width={120} height={60} rx={14} fill="#B5533C" />
          <text y={190} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.cream}>TAPADO</text>
        </g>
        {hp > 0 && <g transform={`translate(760 860) scale(${hp})`}>
          <path d="M-120 120 Q-160 20 -60 -10 Q20 -30 30 -60" stroke="#2E8B57" strokeWidth={26} fill="none" strokeLinecap="round" />
          {Array.from({ length: 10 }).map((_, i) => { const q = (t * 1.6 + i / 10) % 1; return <circle key={i} cx={40 + q * 200} cy={-70 - q * 160 + q * q * 260} r={12 * (1 - q) + 4} fill="#8FD0FF" />; })}
        </g>}
        <BigX cx={540} cy={860} r={330} p={lin(t, em - 0.25, em + 0.4)} />
      </Svg>
      <Chip x={330} y={1100} t={t} t0={ta - 0.1} text="Tapar el desagüe" bg={C.cream} size={36} rot={-3} />
      <Chip x={760} y={1180} t={t} t0={ma - 0.1} text="Agua de vuelta" bg={C.pink} size={36} rot={3} />
      <KTitle text="Solo empeora el *pleito*" y={420} t={t} t0={em - 0.1} size={90} mark={C.coral} />
    </>
  );
};

// 7. LA SOLUCIÓN: canal + bajante, construidos sobre el mismo diagrama
export const Solucion: React.FC<{ t: number }> = ({ t }) => {
  const L = at("solucion"), se = wt(L, "sencilla"), ca = wt(L, "canal"), tu = wt(L, "tubo"), la = wt(L, "lado");
  const gutter = lin(t, ca - 0.2, ca + 0.5), pipe = lin(t, tu - 0.2, tu + 1.2), piped = lin(t, la - 0.6, la);
  return (
    <>
      <Bg top="#16405E" bot="#0B1E30" t={t} blobs={[C.sky, C.mint, C.sun]} />
      <Section label="LA SOLUCIÓN" t={t} t0={L.t - 0.2} col={C.sky} />
      <KTitle text="Sencilla y *barata*" y={450} t={t} t0={se - 0.2} size={88} mark={C.sun} markText={C.ink} />
      <Svg>
        <CrossSection t={t} flow={1 - gutter} stain={0.9 - 0.6 * piped} puddle={1 - piped * 0.9} gutter={gutter} pipe={pipe} piped={piped} />
        <Rain t={t} k={0.6} />
      </Svg>
      <Callout x={820} y={680} tx={edgeXg} ty={G - 330} text="Canal" t={t} t0={ca - 0.1} bg={C.sky} />
      <Callout x={250} y={720} tx={480} ty={G - 140} text="Bajante" t={t} t0={tu - 0.1} bg={C.mint} />
      {piped > 0.5 && <Chip x={300} y={1100} t={t} t0={la - 0.1} text="A su propio lado" bg={C.mint} size={38} />}
    </>
  );
};
const edgeXg = 570;

// 8. LO QUE FUNCIONA
export const Pasos: React.FC<{ t: number }> = ({ t }) => {
  const p1 = at("pasos").t, p2 = at("pasos", 1).t, p3 = at("pasos", 2).t;
  const act = t >= p3 - 0.2 ? 2 : t >= p2 - 0.2 ? 1 : 0;
  const bgs = [["#FF8A65", "#5A2A6A"], ["#5FA8D3", "#1F2E6A"], ["#2DD4A0", "#0E3A4A"]];
  return (
    <>
      <Bg top={bgs[act][0]} bot={bgs[act][1]} t={t} blobs={[C.sun, C.cream, C.sky]} />
      <StepCard y={440} n={1} title="CONVERSAR" sub="Revisar juntos por dónde cae el agua" col="#E8623F" on={act === 0} t={t} t0={p1 - 0.2} />
      <StepCard y={630} n={2} title="PATRONATO" sub="Si afecta a varias casas" col="#3D7DD8" on={act === 1} t={t} t0={p2 - 0.2} />
      <StepCard y={820} n={3} title="ORIENTACIÓN" sub="en CONAFEPH" col={C.green} on={act === 2} t={t} t0={p3 - 0.2} logo={LOGO} />
      <Svg><Person x={250} y={1290} s={0.5} look={CAST.asesor} t={t} pose={act === 2 ? "thumb" : "present"} mood="happy" seed={5} /></Svg>
      <Chip x={660} y={1150} t={t} t0={p1 + 0.4} text="Asesor CONAFEPH" bg={C.green} fg={C.white} size={40} />
    </>
  );
};

// 9. FINAL: sale el sol, canal puesto, vecinos en paz
export const Final: React.FC<{ t: number }> = ({ t }) => {
  const L = at("final");
  const rb = lin(t, L.t, L.t + 1.4);
  return (
    <>
      <Bg top="#7EC8F2" bot="#E6F6FF" t={t} blobs={[C.sun, C.sky, C.pink]} />
      <Svg>
        {[C.coral, C.sun, C.mint, C.sky, C.violet].map((c, i) => <path key={i} d={`M${100 + i * 26} ${G - 150} A${440 - i * 26} ${440 - i * 26} 0 0 1 ${980 - i * 26} ${G - 150}`} stroke={c} strokeWidth={26} fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - rb} opacity={0.85} />)}
        <circle cx={880} cy={560} r={70} fill={C.sun} /><circle cx={880} cy={560} r={110} fill={C.sun} opacity={0.25} filter="url(#glow)" />
        <CrossSection t={t} flow={0} stain={0} puddle={0} gutter={1} pipe={1} piped={0} />
        <Person x={250} y={G + 120} s={0.42} look={CAST.rolando} t={t} pose="wave" mood="happy" seed={1} />
        <Person x={640} y={G + 120} s={0.42} look={CAST.sonia} t={t} pose="cheer" mood="happy" seed={3} />
      </Svg>
      <KTitle text="Un canal a tiempo evita *un* *pleito*" y={420} t={t} t0={L.t - 0.1} size={84} color={C.navy} mark={C.coral} />
    </>
  );
};

// 10. CIERRE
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
