// Lata disfrazada — estilo v2 "cine" (video a pantalla completa, Anton gigante, sellos).
// Recetas video-shotcraft: before-after slider (gancho), crash-zoom-punch ("segundo"),
// freeze-annotate ("piel"), black-card ("lo curioso"), gráfico a pantalla completa con
// empujes de cámara (túnel de vapor), cel-flash-stomp ("¿y por qué se encoge?").
import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import KIT from "./kit.json";
import { COVER, EXPO, IN, INOUT, S, SCENES, TOTAL_VOICE, W, lerp, norm, prog, useT } from "./lib";

loadFont({ family: "Nunito", url: staticFile("fonts/Nunito.ttf"), weight: "200 1000" });
loadFont({ family: "Anton", url: staticFile("fonts/Anton-Regular.ttf"), weight: "400" });

const FPS = 30;
const INK = "#0A0B0F", CREAM = "#FFF7EA", FIRE = "#FF5A14", EMBER = "#FFB020", ICE = "#8FE9FF", RED = "#FF3B3B", YEL = "#FFD23F", GREEN = "#38E08A", SODA = "#2BD46B", BLUE = "#1E6BFF";
const w = (sid: string, rx: RegExp, nth = 0) => S[sid].start + W(sid, rx, nth);
const st = (sid: string) => S[sid].start;
const END = TOTAL_VOICE;
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- momentos clave (voz) ----------
const K = {
  verde: w("hook", /^verde$/), disf: w("hook", /^disfrazar$/), bebida: w("hook", /^bebida$/), seg: w("hook", /^segundo$/), agua: w("hook", /^agua$/),
  funda: w("c1", /^funda$/), floja: w("c1", /^floja$/), bolsa: w("c1", /^bolsa$/), pero1: w("c1", /^pero$/), hirv: w("c1", /^hirviendo$/),
  encoge: w("c2", /^encoge$/), piel: w("c2", /^piel$/), queda: w("c2", /^queda$/), amigo: w("c2", /^amigo$/), sosp: w("c2", /^sospechar$/),
  curioso: w("c3", /^curioso$/), asi: w("c3", /^asi$/), botellas: w("c3", /^botellas$/), pasan: w("c3", /^pasan$/), vapor: w("c3", /^vapor$/), entra: w("c3", /^entra$/), pegadita: w("c3", /^pegadita$/),
  botella: w("c4", /^botella$/), arruga: w("c4", /^arruga$/), echas: w("c4", /^echas$/), caliente4: w("c4", /^caliente$/), ese: w("c4", /^ese$/), encoge4: w("c4", /^encoge$/),
  porque: st("cierre"), fabrica: w("cierre", /^fabrica$/), estiraron: w("cierre", /^estiraron$/), enfriaron: w("cierre", /^enfriaron$/), estirado: w("cierre", /^estirado$/),
  calor: w("cierre", /^calor$/), regresa: w("cierre", /^regresa$/), como: w("cierre", /^como$/), liga: w("cierre", /^liga$/), manana: w("cierre", /^manana$/),
};
const SLIDE_B = K.seg - 0.3;              // fin de la pantalla dividida
const FREEZE_A = K.piel - 0.05, FREEZE_B = K.queda - 0.05;
const BLACK_A = st("c3") - 0.02, BLACK_B = K.asi - 0.05;
const FAB_A = BLACK_B, FAB_B = st("c4");
const BOT_A = st("c4"), BOT_B = K.ese - 0.05;
const STOMP_A = st("cierre"), STOMP_B = K.fabrica - 0.2;
const SHEET_A = STOMP_B, SHEET_B = K.como - 0.05;

// ---------- montaje (src = segundos del clip original) ----------
type Seg = { a: number; b: number; src: number; rate: number; blur?: boolean; top?: boolean };
const SEGS: Seg[] = [
  { a: SLIDE_B, b: K.agua - 0.1, src: 4.0, rate: 0.35 },                 // chorro encogiendo
  { a: K.agua - 0.1, b: st("c1"), src: 7.0, rate: 0.35 },               // lata terminada en la mano
  { a: st("c1"), b: K.bolsa - 0.25, src: 0.3, rate: 0.3 },               // meten la funda
  { a: K.bolsa - 0.25, b: K.pero1 - 0.05, src: 1.0, rate: 0.3 },        // funda floja
  { a: K.pero1 - 0.05, b: st("c2"), src: 2.45, rate: 0.3 },             // llega la tetera
  { a: st("c2"), b: FREEZE_A, src: 3.0, rate: 0.22 },                    // se encoge (lento)
  { a: FREEZE_A, b: FREEZE_B, src: 3.0 + (FREEZE_A - st("c2")) * 0.22, rate: 0.004 }, // congelado
  { a: FREEZE_B, b: K.amigo - 0.2, src: 7.45, rate: 0.35 },             // queda perfecta
  { a: K.amigo - 0.2, b: BLACK_A, src: 11.15, rate: 0.5, top: true },    // el amigo la agarra
  { a: BLACK_A, b: BOT_A, src: 5.0, rate: 0.3, blur: true },            // (tapado por tarjeta/gráfico)
  { a: BOT_A, b: BOT_B, src: 4.4, rate: 0.3, blur: true },              // fondo del gráfico de la botella
  { a: BOT_B, b: st("cierre"), src: 3.3, rate: 0.25 },                  // el calor la encoge
  { a: st("cierre"), b: SHEET_B, src: 7.6, rate: 0.3, blur: true },     // fondo de la hoja de plástico
  { a: SHEET_B, b: K.manana - 0.1, src: 8.2, rate: 0.35 },              // lata final
  { a: K.manana - 0.1, b: END + 0.1, src: 7.0, rate: 0.3 },
];

// ---------- cámara ----------
const camAt = (v: number) => {
  let z = 1.04, x = 0, y = 0, rot = 0, ox = 540, oy = 900;
  // crash-zoom-punch en "segundo": 6 cuadros de empuje + sacudida
  if (v >= SLIDE_B && v < K.agua - 0.1) {
    ox = 380; oy = 820;
    const p = interpolate(v, [K.seg - 0.18, K.seg + 0.02], [0, 1], { ...CL, easing: Easing.bezier(0.55, 0, 0.7, 1) });
    z = lerp(p, 1.04, 1.6);
    const since = (v - K.seg - 0.02) * FPS;
    if (since >= 0) { const env = 16 * Math.exp(-since / 1.8); x += env * Math.sin(since * 3.3); y += env * 0.7 * Math.sin(since * 4.1 + 0.9); }
  }
  // empujes suaves
  for (const s of SEGS) if (v >= s.a && v < s.b && s.rate > 0.1 && !(v >= SLIDE_B && v < K.agua - 0.1)) z *= 1 + prog(v, s.a, Math.min(2.2, s.b - s.a), INOUT) * 0.09;
  if (v >= FREEZE_A && v < FREEZE_B) { ox = 380; oy = 780; z *= 1 + prog(v, FREEZE_A, FREEZE_B - FREEZE_A, INOUT) * 0.12; }
  // el amigo: recorte arriba para sacar los subtítulos quemados del clip
  const s = SEGS.find((g) => v >= g.a && v < g.b);
  if (s?.top) { oy = 260; z *= 1.28; }
  // whip de entrada a la lata final
  const wp = prog(v, SHEET_B - 0.14, 0.28, INOUT);
  let blur = 0;
  if (v > SHEET_B - 0.14 && v < SHEET_B + 0.14) { x += (wp < 0.5 ? -wp * 2 : (1 - wp) * 2) * 900; blur = 14 * Math.sin(wp * Math.PI); }
  return { z, x, y, rot, ox, oy, blur };
};

// ---------- sonido (bajito, siempre debajo de la voz) ----------
type Take = { file: string; onset_s: number; peak_s: number; dur_s: number };
const ROLES = (KIT as unknown as { roles: Record<string, { align?: string; takes: Take[] } | null> }).roles;
const used: Record<string, number> = {};
const SFX: { at: number; file: string; vol: number; d: number }[] = [];
const fx = (role: string, v: number, vol = 1) => {
  const r = ROLES[role]!; const k = (used[role] = (used[role] ?? -1) + 1);
  const tk = r.takes[k % r.takes.length];
  SFX.push({ at: COVER + v - (r.align === "peak" ? tk.peak_s : tk.onset_s), file: `sfx/${tk.file}`, vol, d: tk.dur_s });
};
const cine = (n: string, v: number, vol: number, d = 1.5) => SFX.push({ at: COVER + v, file: `cine/${n}.wav`, vol, d });
cine("air-woosh-quick", -0.33, 0.3);
cine("sweep-fast-small", K.verde + 0.15, 0.35, 0.8);
cine("sparkle-touch", K.disf + 0.1, 0.35, 1.5);
cine("hit-blow", K.bebida, 0.3, 0.6);
cine("impact-cine-big", K.seg - 0.02, 0.45, 2.5);
cine("water-splash", K.agua - 0.1, 0.3, 1.5);
fx("pop", K.funda, 0.35);
cine("air-woosh-quick", K.bolsa - 0.3, 0.3);
fx("pop", K.bolsa, 0.35);
cine("water-bubble", K.hirv - 0.05, 0.4, 0.5);
cine("water-splash", st("c2") + 0.1, 0.25, 1.5);
cine("marker-pen-line", FREEZE_A + 0.02, 0.45, 1.2);
cine("hit-blow", K.piel + 0.05, 0.3, 0.6);
cine("sparkle-touch", K.queda, 0.3, 1.5);
fx("pop", K.sosp, 0.35);
cine("typewriter-hit-single", BLACK_A + 0.2, 0.45, 0.7);
cine("typewriter-hit-single", K.curioso - 0.05, 0.45, 0.7);
cine("whoosh-fast", FAB_A - 0.2, 0.3, 1.7);
fx("tock", K.botellas, 0.35);
cine("air-woosh-deep", K.vapor - 0.1, 0.35, 2.5);
fx("snap", K.pegadita, 0.45);
cine("whoosh-fast", BOT_A - 0.2, 0.3, 1.7);
cine("paper-crumple-quick", K.arruga - 0.05, 0.45, 1.3);
cine("liquid-bubble", K.echas, 0.3, 1.0);
cine("air-woosh-quick", BOT_B - 0.15, 0.3);
cine("bass-hit-short", STOMP_A + 0.04, 0.45, 1.1);
cine("bass-hit-short", K.encoge4 > 0 ? w("cierre", /^encoge$/) - 0.05 : STOMP_A, 0.45, 1.1);
cine("sweep-fast-small", K.estiraron - 0.05, 0.4, 0.8);
fx("tock", K.enfriaron, 0.4);
cine("air-woosh-quick", K.calor - 0.1, 0.3);
cine("metal-spring-hit", K.regresa + 0.05, 0.4, 2.0);
cine("metal-spring-hit", K.liga + 0.05, 0.3, 2.0);
cine("whoosh-fast", SHEET_B - 0.3, 0.3, 1.7);
fx("click.confirm", K.manana - 0.1, 0.3);

// ---------- piezas ----------
const anton = (fs: number, color = CREAM): React.CSSProperties => ({ fontFamily: "Anton", fontSize: fs, lineHeight: 0.95, color, textTransform: "uppercase", letterSpacing: 1, whiteSpace: "nowrap" });
const Stamp: React.FC<{ v: number; a: number; b?: number; top: number; bg: string; fg?: string; fs?: number; rot?: number; children: React.ReactNode; left?: number }> = ({ v, a, b = 1e9, top, bg, fg = INK, fs = 96, rot = -3, children, left = 540 }) => {
  if (v < a - 0.02 || v > b + 0.2) return null;
  const f = (v - a) * FPS;
  const sc = f < 4 ? interpolate(f, [0, 4], [1.25, 0.97], { ...CL, easing: Easing.out(Easing.poly(5)) }) : interpolate(f, [4, 6], [0.97, 1], CL);
  const o = 1 - prog(v, b, 0.18, IN);
  return (
    <div style={{ position: "absolute", left, top, translate: "-50% 0", rotate: `${rot}deg`, scale: `${sc}`, opacity: o }}>
      <div style={{ ...anton(fs, fg), background: bg, padding: "10px 34px 14px", borderRadius: 10, boxShadow: "0 0 0 6px rgba(10,11,15,.9), 0 24px 50px rgba(0,0,0,.6)" }}>{children}</div>
    </div>
  );
};
const Rough: React.FC<{ id: string }> = ({ id }) => (
  <filter id={id}><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="7" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="9" /></filter>
);
const vid = (src: number, rate: number, style: React.CSSProperties = {}) => (
  <OffthreadVideo src={staticFile("slow.mp4")} trimBefore={Math.round(src * FPS)} playbackRate={rate} muted style={{ width: 1080, height: 1920, ...style }} />
);
const LOOK = "contrast(1.12) saturate(1.22)";

// ---------- video ----------
const Footage: React.FC = () => {
  const v = useT() - COVER;
  const c = camAt(v);
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: `${c.ox}px ${c.oy}px`, scale: `${c.z}`, translate: `${c.x}px ${c.y}px`, rotate: `${c.rot}deg`, filter: `blur(${c.blur}px)` }}>
        {SEGS.map((g, i) => {
          const from = Math.round((g.a + COVER) * FPS), dur = Math.round((g.b + COVER) * FPS) - from;
          return (
            <Sequence key={i} from={from} durationInFrames={dur} name={`src${g.src.toFixed(2)}x${g.rate}`}>
              {vid(g.src, g.rate, { filter: g.blur ? `${LOOK} blur(18px) brightness(.55)` : LOOK, scale: g.blur ? "1.1" : "1" })}
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(0,0,0,.55) 100%)" }} />
      {/* tapa la marca de agua de arriba y el subtítulo quemado de abajo del clip */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.85) 0%, rgba(0,0,0,.55) 9%, rgba(0,0,0,0) 26%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(0,0,0,.9) 0%, rgba(0,0,0,.6) 10%, rgba(0,0,0,0) 22%)" }} />
    </AbsoluteFill>
  );
};

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.08, mixBlendMode: "overlay" }}>
      <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed={f % 12} /></filter>
      <rect width="100%" height="100%" filter="url(#g)" />
    </svg>
  );
};

// ---------- gancho: ANTES / DESPUÉS con barra que barre (before-after slider) ----------
const Slider: React.FC<{ v: number }> = ({ v }) => {
  if (v >= SLIDE_B) return null;
  // la barra arranca a la derecha (todo verde), barre a la mitad en "disfrazar" y termina a la izquierda
  const p1 = prog(v, K.verde + 0.1, K.disf - K.verde + 0.15, INOUT);
  const p2 = prog(v, K.bebida - 0.35, 0.7, INOUT);
  const x = lerp(p2, lerp(p1, 1080, 540), 0);
  const zin = 1.04 + prog(v, -COVER, SLIDE_B + COVER, (t) => t) * 0.08;
  const lab = (t: string, c: string, left: number, o: number) => (
    <div style={{ position: "absolute", top: 1380, left, translate: "-50% 0", ...anton(86, INK), background: c, padding: "6px 26px 10px", rotate: "-3deg", opacity: o, boxShadow: "0 0 0 6px #000" }}>{t}</div>
  );
  return (
    <AbsoluteFill style={{ background: INK }}>
      <AbsoluteFill style={{ scale: `${zin}` }}>{vid(7.3, 0.35, { filter: LOOK })}</AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `inset(0 ${1080 - x}px 0 0)` }}>
        <AbsoluteFill style={{ scale: `${zin}` }}>{vid(0.0, 0.3, { filter: LOOK })}</AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.85) 0%, rgba(0,0,0,.5) 9%, rgba(0,0,0,0) 26%)" }} />
      {/* barra divisoria */}
      {x > 4 && x < 1076 && (
        <div style={{ position: "absolute", left: x - 6, top: 0, width: 12, height: 1920, background: CREAM, boxShadow: "0 0 30px rgba(255,255,255,.8)" }}>
          <div style={{ position: "absolute", left: -46, top: 900, width: 104, height: 104, borderRadius: 52, background: CREAM, boxShadow: "0 0 0 6px #000", display: "flex", alignItems: "center", justifyContent: "center", ...anton(60, INK) }}>⇆</div>
        </div>
      )}
      {lab("ANTES", SODA, Math.min(x / 2, 300), prog(v, K.verde - 0.1, 0.2) * (x > 200 ? 1 : 0))}
      {lab("DESPUÉS", YEL, Math.max((x + 1080) / 2, 780), x < 900 ? prog(v, K.disf, 0.2) : 0)}
    </AbsoluteFill>
  );
};

// ---------- c2: cuadro congelado + marcador ----------
const Freeze: React.FC<{ v: number }> = ({ v }) => {
  if (v < FREEZE_A || v > FREEZE_B) return null;
  const draw = prog(v, FREEZE_A + 0.02, 0.28, (t) => t);
  const C = 2300;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs><Rough id="rough1" /></defs>
        <ellipse cx={400} cy={800} rx={420} ry={250} fill="none" stroke={YEL} strokeWidth={12} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - draw)} transform="rotate(-8 400 800)" filter="url(#rough1)" />
      </svg>
      <div style={{ position: "absolute", left: 24, top: 22, ...anton(40, CREAM), background: RED, padding: "4px 14px" }}>❚❚ PAUSA</div>
    </AbsoluteFill>
  );
};

// ---------- c3: tarjeta negra ----------
const BlackCard: React.FC<{ v: number }> = ({ v }) => {
  if (v < BLACK_A || v > BLACK_B + 0.3) return null;
  const o = prog(v, BLACK_A, 0.15) * (1 - prog(v, BLACK_B - 0.05, 0.25));
  const l1 = "PERO AQUÍ VIENE", l2 = "LO CURIOSO";
  const n1 = Math.floor(prog(v, BLACK_A + 0.1, 0.55, (t) => t) * l1.length), n2 = Math.floor(prog(v, K.curioso - 0.2, 0.4, (t) => t) * l2.length);
  return (
    <AbsoluteFill style={{ background: INK, opacity: o, alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 24, scale: `${1 + prog(v, BLACK_A, 2, (t) => t) * 0.05}` }}>
      <div style={{ ...anton(120, CREAM) }}>{l1.slice(0, n1)}</div>
      <div style={{ ...anton(150, YEL) }}>{l2.slice(0, n2)}<span style={{ opacity: Math.floor(v * 4) % 2 ? 1 : 0 }}>▌</span></div>
    </AbsoluteFill>
  );
};

// ---------- c3: la fábrica (gráfico a pantalla completa) ----------
const BOTTLE = "M -55 0 L -55 -180 Q -55 -215 -25 -235 L -20 -270 L 20 -270 L 25 -235 Q 55 -215 55 -180 L 55 0 Z";
const Bottle: React.FC<{ x: number; y: number; tight: number; s?: number; i: number; t: number }> = ({ x, y, tight, s = 1, i, t }) => {
  const sw = lerp(tight, 158, 114), sh = lerp(tight, 175, 140), wob = (1 - tight) * Math.sin(t * 5 + i) * 7;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={BOTTLE} fill="rgba(190,240,255,.35)" stroke="#E8FBFF" strokeWidth={5} />
      <rect x={-22} y={-296} width={44} height={28} rx={6} fill={RED} />
      <g transform={`rotate(${wob} 0 -110)`}>
        <rect x={-sw / 2} y={-45 - sh - (1 - tight) * 10} width={sw} height={sh} rx={lerp(tight, 26, 8)} fill={FIRE} opacity={lerp(tight, 0.8, 1)} stroke={lerp(tight, 0, 1) > 0.5 ? "none" : "#FFD9C2"} strokeWidth={4} strokeDasharray="14 10" />
        <rect x={-sw / 2} y={-45 - sh * 0.6} width={sw} height={22} fill={YEL} opacity={lerp(tight, 0.6, 1)} />
      </g>
    </g>
  );
};
const Factory: React.FC<{ v: number }> = ({ v }) => {
  if (v < FAB_A - 0.05 || v > FAB_B + 0.05) return null;
  const t = v - FAB_A;
  const inO = prog(v, FAB_A - 0.05, 0.2) * (1 - prog(v, FAB_B - 0.1, 0.15));
  // cámara del gráfico: general → túnel ("pasan por un túnel") → salida ("sale pegadita")
  const c1 = prog(v, K.pasan - 0.1, 0.5, EXPO), c2 = prog(v, K.entra - 0.2, 0.6, EXPO);
  const zz = lerp(c2, lerp(c1, 1, 1.35), 1.9), ox = lerp(c2, 540, 800), oy = lerp(c2, 1100, 1120);
  const TX0 = 390, TX1 = 690, BELT = 1250;
  const bottles = Array.from({ length: 7 }, (_, i) => {
    const x = ((t * 150 + i * 240) % 1680) - 300;
    const tight = interpolate(x, [TX0 + 40, TX1 - 40], [0, 1], { ...CL, easing: INOUT });
    return { x, tight, i };
  });
  return (
    <AbsoluteFill style={{ opacity: inO, background: "radial-gradient(ellipse at 50% 55%, #17406E 0%, #0A1A33 70%)" }}>
      <AbsoluteFill style={{ transformOrigin: `${ox}px ${oy}px`, scale: `${zz}` }}>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          {/* cinta */}
          <rect x={-100} y={BELT} width={1300} height={40} rx={20} fill="#2A3342" />
          {Array.from({ length: 24 }, (_, k) => <circle key={k} cx={((k * 60 - t * 150) % 1440 + 1440) % 1440 - 100} cy={BELT + 20} r={10} fill="#58657A" />)}
          {bottles.map((b) => <Bottle key={b.i} x={b.x} y={BELT} tight={b.tight} i={b.i} t={t} />)}
          {/* túnel de vapor (semitransparente para ver la funda encogiéndose) */}
          <rect x={TX0} y={BELT - 420} width={TX1 - TX0} height={420} rx={30} fill="rgba(255,255,255,.18)" stroke={CREAM} strokeWidth={8} />
          <rect x={TX0 - 20} y={BELT - 450} width={TX1 - TX0 + 40} height={50} rx={16} fill={CREAM} />
          {Array.from({ length: 14 }, (_, k) => { const ph = (t * 0.9 + rnd(k)) % 1; return <circle key={k} cx={TX0 + 30 + rnd(k + 4) * (TX1 - TX0 - 60) + Math.sin(ph * 6 + k) * 14} cy={BELT - 60 - ph * 340} r={24 + ph * 30} fill="#FFFFFF" opacity={0.35 * Math.sin(ph * Math.PI)} />; })}
          <text x={(TX0 + TX1) / 2} y={BELT - 412} textAnchor="middle" fontFamily="Anton" fontSize={40} fill={INK}>VAPOR</text>
        </svg>
      </AbsoluteFill>
      <Stamp v={v} a={K.botellas - 0.05} b={K.pasan - 0.15} top={1420} bg={YEL} fs={100} rot={-3}>ASÍ EN LA FÁBRICA</Stamp>
      <Stamp v={v} a={K.vapor - 0.05} b={K.entra - 0.25} top={1420} bg={CREAM} fs={100} rot={2}>♨ TÚNEL DE VAPOR</Stamp>
      <Stamp v={v} a={K.entra - 0.05} b={K.pegadita - 0.2} top={1420} bg={FIRE} fs={110} rot={-2}>ENTRA FLOJA…</Stamp>
      <Stamp v={v} a={K.pegadita - 0.05} top={1420} bg={GREEN} fs={120} rot={-4}>¡SALE PEGADITA!</Stamp>
    </AbsoluteFill>
  );
};

// ---------- c4: tu botella de agua se arruga ----------
const BottleCrush: React.FC<{ v: number }> = ({ v }) => {
  if (v < BOT_A - 0.05 || v > BOT_B + 0.1) return null;
  const inO = prog(v, BOT_A - 0.05, 0.2) * (1 - prog(v, BOT_B - 0.1, 0.15));
  const crush = prog(v, K.arruga - 0.1, 1.2, EXPO);
  const pour = prog(v, K.arruga - 0.35, 0.3) * (1 - prog(v, K.caliente4 + 0.5, 0.3));
  const sp = prog(v, BOT_A, 0.5, EXPO);
  // costado de la botella con pliegues que crecen
  const side = (sgn: number) => {
    const pts: string[] = [];
    for (let k = 0; k <= 12; k++) {
      const yy = -20 - k * 14;
      const dx = crush * (k % 2 ? 16 : -10) * (0.6 + rnd(k + (sgn > 0 ? 3 : 9)) * 0.8);
      pts.push(`${sgn * (55 - crush * 8) + sgn * dx} ${yy}`);
    }
    return pts;
  };
  const L = side(-1), R = side(1);
  const d = `M ${L[0]} L ${L.slice(1).join(" L ")} Q -55 -215 -25 -235 L -20 -270 L 20 -270 L 25 -235 Q 55 -215 ${R[R.length - 1]} L ${R.slice(0, -1).reverse().join(" L ")} Z`;
  return (
    <AbsoluteFill style={{ opacity: inO }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <g transform={`translate(540 ${lerp(sp, 1500, 1330)}) scale(3) rotate(${crush * -4})`}>
          <ellipse cx={0} cy={4} rx={70} ry={10} fill="rgba(0,0,0,.4)" />
          <path d={d} fill="rgba(190,240,255,.45)" stroke="#E8FBFF" strokeWidth={3.5} strokeLinejoin="round" />
          <rect x={-22} y={-296} width={44} height={28} rx={6} fill={BLUE} />
          <rect x={-50 + crush * 6} y={-150} width={100 - crush * 12} height={50} fill={BLUE} opacity={0.85} transform={`skewY(${crush * 6})`} />
          {/* chorro caliente */}
          <rect x={-8} y={-540} width={16} height={270 * pour} rx={8} fill={FIRE} opacity={0.9 * pour} />
          {Array.from({ length: 6 }, (_, k) => { const ph = (v * 0.8 + rnd(k)) % 1; return <path key={k} d={`M ${-60 + k * 24} ${-290 - ph * 120} q 10 -15 0 -30 q -10 -15 0 -30`} stroke={CREAM} strokeWidth={4} fill="none" opacity={crush * 0.8 * Math.sin(ph * Math.PI)} />; })}
        </g>
      </svg>
      <Stamp v={v} a={K.botella - 0.05} b={K.arruga - 0.15} top={1420} bg={ICE} fs={100} rot={-3}>TU BOTELLA DE AGUA</Stamp>
      <Stamp v={v} a={K.arruga - 0.05} b={K.caliente4 - 0.15} top={1420} bg={YEL} fs={130} rot={3}>¡SE ARRUGA!</Stamp>
      <Stamp v={v} a={K.caliente4 - 0.05} top={1420} bg={FIRE} fs={110} rot={-2}>🔥 CON ALGO CALIENTE</Stamp>
    </AbsoluteFill>
  );
};

// ---------- cierre: letras golpeadas ----------
const WORDS = [
  { a: STOMP_A, text: ["¿Y POR QUÉ"], rot: 2.5, bg: INK, fl: "#262A33", fg: CREAM },
  { a: w("cierre", /^encoge$/) - 0.05, text: ["SE", "ENCOGE?"], rot: -2.5, bg: YEL, fl: "#FFE680", fg: INK },
];
const Stomp: React.FC<{ v: number }> = ({ v }) => {
  if (v < STOMP_A || v >= STOMP_B) return null;
  let i = 0; WORDS.forEach((x, k) => { if (v >= x.a) i = k; });
  const wd = WORDS[i];
  const f = (v - wd.a) * FPS;
  const sc = f < 4 ? interpolate(f, [0, 4], [1.18, 0.98], { ...CL, easing: Easing.out(Easing.poly(5)) }) : interpolate(f, [4, 6], [0.98, 1], CL);
  const fl = f - 6, flLen = i ? 8 : 6;
  const bg = fl >= 0 && fl < flLen && Math.floor(fl / 2) % 2 === 0 ? wd.fl : wd.bg;
  return (
    <AbsoluteFill style={{ background: bg }}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", marginTop: -60, scale: `${1 + (v - wd.a) * 0.04}` }}>
        {wd.text.map((l, k) => <div key={k} style={{ ...anton(i ? 250 : 190, wd.fg), scale: `${sc}`, rotate: `${wd.rot}deg` }}>{l}</div>)}
      </div>
    </AbsoluteFill>
  );
};

// ---------- cierre: la hoja de plástico estirada que regresa como liga ----------
const Sheet: React.FC<{ v: number }> = ({ v }) => {
  if (v < SHEET_A - 0.05 || v > SHEET_B + 0.1) return null;
  const inO = prog(v, SHEET_A - 0.05, 0.2) * (1 - prog(v, SHEET_B - 0.1, 0.15));
  const stretch = prog(v, K.estiraron - 0.05, 0.7, EXPO);
  const cold = prog(v, K.enfriaron - 0.1, 0.5) * (1 - prog(v, K.calor - 0.1, 0.4));
  const hot = Math.max(prog(v, SHEET_A, 0.3) * (1 - prog(v, K.enfriaron - 0.1, 0.5)), prog(v, K.calor - 0.1, 0.4));
  // regresa con rebote (resorte amortiguado)
  const r = Math.max(0, v - K.regresa);
  const back = v < K.regresa ? 0 : 1 - Math.exp(-r * 7) * Math.cos(r * 18);
  const sw = lerp(stretch, 300, 860) - lerp(back, 0, 560), shh = lerp(stretch, 300, 200) + lerp(back, 0, 100);
  const col = cold > 0.5 ? ICE : FIRE;
  const x0 = 540 - sw / 2, y0 = 900 - shh / 2;
  const arrows = stretch > 0.02 && back < 0.05 ? prog(v, K.estiraron - 0.1, 0.2) * (1 - prog(v, K.enfriaron, 0.3)) : 0;
  return (
    <AbsoluteFill style={{ opacity: inO }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs><pattern id="grid" width={40} height={40} patternUnits="userSpaceOnUse"><path d="M40 0 L0 0 0 40" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth={3} /></pattern></defs>
        <g style={{ filter: `drop-shadow(0 0 ${hot * 40}px ${FIRE})` }}>
          <rect x={x0} y={y0} width={sw} height={shh} rx={18} fill={col} opacity={0.92} />
          <rect x={x0} y={y0} width={sw} height={shh} rx={18} fill="url(#grid)" />
          <rect x={x0} y={y0} width={sw} height={shh} rx={18} fill="none" stroke={CREAM} strokeWidth={8} />
        </g>
        {[-1, 1].map((sg) => (
          <g key={sg} opacity={arrows} transform={`translate(${540 + sg * (sw / 2 + 40 + Math.sin(v * 10) * 8)} 900) scale(${sg} 1)`}>
            <path d="M 0 0 L 90 0 M 60 -30 L 92 0 L 60 30" stroke={YEL} strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
        {/* ondas de calor */}
        {Array.from({ length: 7 }, (_, k) => { const ph = (v * 0.9 + rnd(k)) % 1; return <path key={k} d={`M ${400 + k * 45} ${y0 - 30 - ph * 150} q 14 -18 0 -36 q -14 -18 0 -36`} stroke={EMBER} strokeWidth={6} fill="none" opacity={hot * (1 - cold) * Math.sin(ph * Math.PI)} />; })}
        {cold > 0.05 && <text x={540} y={y0 - 40} textAnchor="middle" fontSize={120} opacity={cold}>❄</text>}
      </svg>
      <Stamp v={v} a={K.fabrica - 0.05} b={K.estiraron - 0.15} top={1420} bg={CREAM} fs={100} rot={-3}>EN LA FÁBRICA</Stamp>
      <Stamp v={v} a={K.estiraron - 0.05} b={K.enfriaron - 0.15} top={1420} bg={FIRE} fs={110} rot={2}>🔥 ESTIRADO CALIENTE</Stamp>
      <Stamp v={v} a={K.enfriaron - 0.05} b={K.calor - 0.15} top={1420} bg={ICE} fs={110} rot={-2}>❄ SE ENFRÍA ASÍ</Stamp>
      <Stamp v={v} a={K.regresa - 0.05} top={1420} bg={GREEN} fs={100} rot={-4}>REGRESA A SU TAMAÑO</Stamp>
    </AbsoluteFill>
  );
};

// liga al final
const Liga: React.FC<{ v: number }> = ({ v }) => {
  if (v < SHEET_B || v > K.manana) return null;
  const r = Math.max(0, v - K.liga);
  const back = v < K.liga ? 0 : 1 - Math.exp(-r * 6) * Math.cos(r * 16);
  const rx = lerp(back, 300, 110), ry = lerp(back, 40, 110);
  const o = prog(v, SHEET_B + 0.2, 0.25) * (1 - prog(v, K.manana - 0.3, 0.25));
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <ellipse cx={540} cy={1180} rx={rx} ry={ry} fill="none" stroke={EMBER} strokeWidth={22} style={{ filter: "drop-shadow(0 8px 0 #000)" }} />
      </svg>
      <Stamp v={v} a={K.como - 0.05} top={1380} bg={YEL} fs={120} rot={-3}>COMO UNA LIGA</Stamp>
    </AbsoluteFill>
  );
};

const Hook2: React.FC<{ v: number }> = ({ v }) => (
  <>
    <Stamp v={v} a={K.seg - 0.02} b={K.agua - 0.2} top={1380} bg={YEL} fs={140} rot={-4}>¡1 SEGUNDO!</Stamp>
    <Stamp v={v} a={K.agua - 0.05} b={st("c1") - 0.1} top={1380} bg={FIRE} fs={110} rot={3}>♨ AGUA CALIENTE</Stamp>
    <Stamp v={v} a={K.floja - 0.05} b={K.bolsa - 0.3} top={1380} bg={CREAM} fs={110} rot={-3}>FUNDA FLOJA</Stamp>
    <Stamp v={v} a={K.bolsa - 0.05} b={K.pero1 - 0.15} top={1380} bg={SODA} fs={100} rot={2}>🛍 COMO BOLSA</Stamp>
    <Stamp v={v} a={K.hirv - 0.05} b={st("c2") - 0.1} top={1380} bg={RED} fg={CREAM} fs={110} rot={-3}>♨ HIRVIENDO</Stamp>
    <Stamp v={v} a={K.encoge - 0.05} b={FREEZE_A - 0.15} top={1380} bg={YEL} fs={120} rot={3}>¡SE ENCOGE!</Stamp>
    <Stamp v={v} a={K.piel} b={FREEZE_B - 0.1} top={1380} bg={GREEN} fs={110} rot={-3}>SEGUNDA PIEL</Stamp>
    <Stamp v={v} a={K.queda} b={K.amigo - 0.3} top={1380} bg={CREAM} fs={110} rot={2}>✓ PERFECTA</Stamp>
    <Stamp v={v} a={K.sosp - 0.05} b={BLACK_A - 0.05} top={1380} bg={YEL} fs={110} rot={-3}>NI SOSPECHÓ 🤫</Stamp>
    <Stamp v={v} a={K.encoge4 - 0.05} b={st("cierre") - 0.1} top={1380} bg={FIRE} fs={110} rot={-3}>🔥 CALOR = SE ENCOGE</Stamp>
  </>
);

// ---------- subtítulos ----------
type Wd = { w: string; t: number; d: number; key: boolean };
const CHUNKS: { words: Wd[]; end: number }[] = [];
for (const s of SCENES) {
  const keys = (s.clave ?? []).map(norm); let g: Wd[] = [];
  s.words.forEach((x, i) => {
    const n = s.words[i + 1]; g.push({ ...x, key: keys.includes(norm(x.w)) });
    const chars = g.reduce((a, y) => a + y.w.length + 1, 0);
    if (!n || /[.,:;?!]$/.test(x.w) || chars > 20 || g.length >= 4 || n.t - (x.t + x.d) > 0.25) { CHUNKS.push({ words: g, end: n ? n.t : s.end }); g = []; }
  });
}
const Captions: React.FC<{ v: number }> = ({ v }) => {
  if ((v >= STOMP_A && v < STOMP_B) || (v >= BLACK_A && v < BLACK_B)) return null;
  const c = CHUNKS.find((c) => v >= c.words[0].t - 0.08 && v < c.end - 0.02);
  if (!c) return null;
  const p = prog(v, c.words[0].t - 0.08, 0.2);
  return (
    <div style={{ position: "absolute", left: 110, right: 110, top: 290, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0px 20px", translate: `0 ${lerp(p, 16, 0)}px`, opacity: Math.min(1, p * 2) }}>
      {c.words.map((x, j) => {
        const on = v >= x.t - 0.04, q = prog(v, x.t - 0.04, 0.16);
        const base: React.CSSProperties = { ...anton(86, CREAM), lineHeight: 1.12, opacity: on ? 1 : 0.4, scale: `${lerp(q, 0.88, 1)}`, WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke", textShadow: "0 7px 0 rgba(0,0,0,.6)" };
        if (x.key && on) return <span key={j} style={{ ...base, WebkitTextStroke: "0px", textShadow: "none", color: INK, background: YEL, padding: "2px 16px 6px", rotate: `${lerp(q, -7, -3)}deg`, boxShadow: "0 0 0 5px #000" }}>{x.w.replace(/[.,:;?¿!¡]/g, "")}</span>;
        return <span key={j} style={base}>{x.w}</span>;
      })}
    </div>
  );
};

// ---------- portada ----------
const Cover: React.FC = () => {
  const t = useT();
  if (t > COVER + 0.25) return null;
  const o = 1 - prog(t, COVER, 0.22, IN);
  return (
    <AbsoluteFill style={{ opacity: o, background: INK }}>
      <Img src={staticFile("img/despues.jpg")} style={{ position: "absolute", width: 1080, height: 1920, filter: "contrast(1.15) saturate(1.3) brightness(.9)" }} />
      <Img src={staticFile("img/antes.jpg")} style={{ position: "absolute", width: 1080, height: 1920, clipPath: "polygon(0 0, 62% 0, 38% 100%, 0 100%)", filter: "contrast(1.15) saturate(1.3) brightness(.9)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}><line x1={670} y1={0} x2={410} y2={1920} stroke={CREAM} strokeWidth={14} /></svg>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.1) 35%, rgba(0,0,0,.85) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1060, textAlign: "center" }}>
        <div style={{ display: "inline-block", ...anton(150, INK), background: SODA, padding: "6px 30px 12px", rotate: "-3deg", boxShadow: "0 0 0 7px #000" }}>LATA</div>
        <div style={{ ...anton(200, "transparent"), marginTop: 14, backgroundImage: `linear-gradient(180deg, ${YEL}, ${FIRE})`, WebkitBackgroundClip: "text", backgroundClip: "text", filter: "drop-shadow(0 10px 0 #000)" }}>DISFRAZADA</div>
      </div>
    </AbsoluteFill>
  );
};

const Graphics: React.FC = () => {
  const v = useT() - COVER;
  return (
    <AbsoluteFill>
      <Slider v={v} />
      <Hook2 v={v} />
      <Freeze v={v} />
      <Factory v={v} />
      <BottleCrush v={v} />
      <Sheet v={v} />
      <Liga v={v} />
      <Stomp v={v} />
      <BlackCard v={v} />
      <Captions v={v} />
    </AbsoluteFill>
  );
};

export const Reel: React.FC = () => (
  <AbsoluteFill style={{ background: INK }}>
    <Footage />
    <Graphics />
    <Grain />
    <Cover />
    <Sequence name="voz" from={Math.round(COVER * FPS)}><Audio src={staticFile("voz.wav")} volume={0.62} /></Sequence>
    {SFX.map((s, i) => (
      <Sequence key={`fx${i}`} name={`fx-${s.file}`} from={Math.max(0, Math.round(s.at * FPS))} durationInFrames={Math.ceil(s.d * FPS) + 2}>
        <Audio src={staticFile(s.file)} volume={Math.min(1, s.vol) * 0.28} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
