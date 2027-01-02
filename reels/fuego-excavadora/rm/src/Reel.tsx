// Estilo v2 "cine de acción": video siempre a pantalla completa, tipografía Anton gigante,
// recetas de video-shotcraft: text-as-mask (gancho), crash-zoom-punch (a propósito),
// freeze-annotate con marcador (la oruga), cel-flash-stomp (¿y si la arrancas?),
// black-card (lo raro), whip-pan (fogata), speed-ramp (se suelta), gradient sweep (cierre).
import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import KIT from "./kit.json";
import { COVER, EXPO, IN, INOUT, S, SCENES, TOTAL_VOICE, W, lerp, norm, prog, useT } from "./lib";

loadFont({ family: "Nunito", url: staticFile("fonts/Nunito.ttf"), weight: "200 1000" });
loadFont({ family: "Anton", url: staticFile("fonts/Anton-Regular.ttf"), weight: "400" });

const FPS = 30;
const INK = "#0A0B0F", CREAM = "#FFF7EA", FIRE = "#FF5A14", EMBER = "#FFB020", ICE = "#8FE9FF", RED = "#FF3B3B", YEL = "#FFD23F", GREEN = "#38E08A", HONEY = "#F2A20C";
const w = (sid: string, rx: RegExp, nth = 0) => S[sid].start + W(sid, rx, nth);
const st = (sid: string) => S[sid].start;
const END = TOTAL_VOICE;
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- momentos clave (voz) ----------
const K = {
  fuego: w("hook", /^fuego$/), exca: w("hook", /^excavadora$/), acc: w("hook", /^accidente$/), prop: w("hook", /^proposito$/),
  oruga: w("c1", /^oruga$/), anoche: w("c1", /^anoche$/), hielo: w("c1", /^hielo$/), cemento: w("c1", /^cemento$/),
  arr: w("c2", /^arrancas$/), jala: w("c2", /^jala$/), mueve: w("c2", /^mueve$/), crac: w("c2", /^revienta$/), miles: w("c2", /^miles$/),
  raro: w("c3", /^raro$/), aceite: w("c3", /^aceite$/), espeso: w("c3", /^espeso$/), miel: w("c3", /^miel$/), duro: w("c3", /^duro$/),
  fogata: w("c4", /^fogata$/), derrite: w("c4", /^derrite$/), calienta: w("c4", /^calienta$/), suelta: w("c4", /^suelta$/),
  arriesg: w("c5", /^arriesgado$/), diesel: w("c5", /^diesel$/), calent: w("c5", /^calentadores$/),
  quemar: w("cierre", /^quemar$/), descong: w("cierre", /^descongelando$/), manana: w("cierre", /^manana$/),
};
const MASK_OUT = K.exca - 0.15;          // el "FUEGO" se abre
const STOMP_A = st("c2"), STOMP_B = K.crac + 0.9; // tramo de letras golpeadas
const BLACK_A = st("c3") - 0.05, BLACK_B = K.raro + 0.75; // tarjeta negra "lo raro"

// ---------- montaje ----------
type Seg = { a: number; b: number; src: number; rate: number; hide?: boolean };
const SEGS: Seg[] = [
  { a: -COVER, b: MASK_OUT + 0.45, src: 6.0, rate: 0.35 },
  { a: MASK_OUT + 0.45, b: 4.1, src: 1.5, rate: 0.35 },
  { a: 4.1, b: 5.45, src: 4.6, rate: 0.4 },
  { a: 5.45, b: st("c1"), src: 6.1, rate: 0.35 },
  { a: st("c1"), b: K.oruga + 0.05, src: 8.9, rate: 0.3 },
  { a: K.oruga + 0.05, b: st("c2"), src: 8.9 + (K.oruga + 0.05 - st("c1")) * 0.3, rate: 0.004 }, // congelado
  { a: st("c2"), b: STOMP_B, src: 0.6, rate: 0.3, hide: true },
  { a: STOMP_B, b: BLACK_A, src: 0.3, rate: 0.35 },
  { a: BLACK_A, b: BLACK_B, src: 7.5, rate: 0.35, hide: true },
  { a: BLACK_B, b: st("c4"), src: 7.4, rate: 0.35 },
  { a: st("c4"), b: 34.2, src: 4.4, rate: 0.35 },
  { a: 34.2, b: K.suelta - 0.25, src: 9.15, rate: 0.25 },
  { a: K.suelta - 0.25, b: st("c5"), src: 9.9, rate: 1.0 },
  { a: st("c5"), b: 41.6, src: 1.9, rate: 0.3 },
  { a: 41.6, b: st("cierre"), src: 5.5, rate: 0.3 },
  { a: st("cierre"), b: 48.0, src: 8.0, rate: 0.3 },
  { a: 48.0, b: END + 0.1, src: 2.8, rate: 0.3 },
];
// rampa de velocidad dentro del aceite: de 0.35 a casi 0 en "duro"
const rampSrc = (v: number) => {
  const a = BLACK_B, s0 = 7.4;
  const k = (t: number) => (t <= K.espeso ? 0.35 : t <= K.duro ? lerp(prog(t, K.espeso, K.duro - K.espeso, INOUT), 0.35, 0.04) : 0.04);
  let x = s0; const n = 60; const dt = (v - a) / n;
  for (let i = 0; i < n; i++) x += k(a + dt * (i + 0.5)) * dt;
  return x;
};

// ---------- cámara (zoom / golpe) ----------
const camAt = (v: number) => {
  let z = 1.04, x = 0, y = 0, rot = 0;
  // crash-zoom-punch en "a propósito": 6 cuadros de empuje + sacudida que se apaga
  const p = interpolate(v, [K.prop - 0.2, K.prop], [0, 1], { ...CL, easing: Easing.bezier(0.55, 0, 0.7, 1) });
  z *= lerp(p, 1, 1.55) * (v > st("c1") ? 0 : 1) + (v > st("c1") ? 1 : 0);
  const since = (v - K.prop) * FPS;
  if (since >= 0 && v < st("c1")) { const env = 16 * Math.exp(-since / 1.8); x += env * Math.sin(since * 3.3); y += env * 0.7 * Math.sin(since * 4.1 + 0.9); }
  // empuje lento durante el cuadro congelado
  if (v > K.oruga && v < st("c2")) z *= 1 + prog(v, K.oruga, st("c2") - K.oruga, INOUT) * 0.14;
  // whip-pan de entrada a la fogata
  const wp = prog(v, st("c4") - 0.14, 0.28, INOUT);
  if (v > st("c4") - 0.14 && v < st("c4") + 0.14) x += lerp(wp, 0, -1) * 0 + (wp < 0.5 ? -wp * 2 : (1 - wp) * 2) * 900;
  // empujes suaves en tomas normales
  for (const s of SEGS) if (v >= s.a && v < s.b && s.rate > 0.1 && s.rate < 0.9) z *= 1 + prog(v, s.a, Math.min(2, s.b - s.a), INOUT) * 0.08;
  // dutch tilt suave en el peligro
  if (v > K.arriesg - 0.2 && v < 41.6) rot = Math.sin((v - K.arriesg) * 1.4) * 1.5 * prog(v, K.arriesg - 0.2, 0.5);
  return { z, x, y, rot, blur: v > st("c4") - 0.14 && v < st("c4") + 0.14 ? 14 * Math.sin(wp * Math.PI) : 0 };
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
cine("air-woosh-quick", MASK_OUT - 0.1, 0.35);
cine("hit-blow", K.acc, 0.35, 0.6);
cine("impact-cine-big", K.prop - 0.02, 0.5, 2.5);
cine("air-woosh-quick", st("c1") - 0.15, 0.3);
cine("marker-pen-line", K.oruga + 0.05, 0.45, 1.2);
cine("hit-blow", K.hielo, 0.3, 0.6);
cine("hit-blow", K.cemento, 0.3, 0.6);
cine("bass-hit-short", STOMP_A + 0.04, 0.45, 1.1);
cine("bass-hit-short", K.jala - 0.05, 0.45, 1.1);
cine("bass-hit-short", K.mueve - 0.35, 0.45, 1.1);
cine("metal-spring-hit", K.crac - 0.02, 0.5, 2.0);
fx("pop", K.miles, 0.35);
cine("typewriter-hit-single", BLACK_A + 0.25, 0.45, 0.7);
cine("typewriter-hit-single", K.raro - 0.05, 0.45, 0.7);
cine("liquid-bubble", K.miel - 0.1, 0.35, 1.0);
cine("whoosh-fast", st("c4") - 0.3, 0.35, 1.7);
cine("water-drop-cave", K.derrite, 0.35, 2.0);
cine("hit-blow", K.suelta, 0.35, 0.6);
fx("tock", K.arriesg, 0.4);
fx("click.confirm", K.calent, 0.4);
cine("hit-blow", K.quemar, 0.3, 0.6);
fx("pop", K.descong, 0.35);
for (const s of SEGS.slice(1)) if (!s.hide && Math.abs(s.a - st("c4")) > 0.5 && Math.abs(s.a - STOMP_B) > 0.1) fx("whoosh.short", s.a, 0.2);

// ---------- piezas ----------
const anton = (fs: number, color = CREAM): React.CSSProperties => ({ fontFamily: "Anton", fontSize: fs, lineHeight: 0.95, color, textTransform: "uppercase", letterSpacing: 1, whiteSpace: "nowrap" });
// sello: cae como estampa (1.18→0.98→1 en 6 cuadros) y sale rápido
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
// marcador a mano (feTurbulence) — freeze-annotate
const Rough: React.FC<{ id: string }> = ({ id }) => (
  <filter id={id}><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="7" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="9" /></filter>
);

// ---------- video ----------
const Footage: React.FC = () => {
  const v = useT() - COVER;
  const c = camAt(v);
  const frame = useCurrentFrame();
  const heat = prog(v, K.calienta - 0.1, 0.5) * (1 - prog(v, K.suelta + 0.3, 0.4));
  const frozen = v > K.oruga && v < st("c2");
  const cold = frozen ? prog(v, K.hielo - 0.3, 1.2) : 0;
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="heat"><feTurbulence type="turbulence" baseFrequency="0.012 0.05" numOctaves="2" seed={frame % 40} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={heat * 26} /></filter>
      </svg>
      <AbsoluteFill style={{ transformOrigin: "540px 900px", scale: `${c.z}`, translate: `${c.x}px ${c.y}px`, rotate: `${c.rot}deg`, filter: `blur(${c.blur}px)` }}>
        {SEGS.map((g, i) => {
          const from = Math.round((g.a + COVER) * FPS), dur = Math.round((g.b + COVER) * FPS) - from;
          const isRamp = g.a === BLACK_B;
          return (
            <Sequence key={i} from={from} durationInFrames={dur} name={`src${g.src.toFixed(2)}x${g.rate}`}>
              {isRamp ? <RampVideo /> : (
                <OffthreadVideo src={staticFile("slow.mp4")} trimBefore={Math.round(g.src * FPS)} playbackRate={g.rate} muted
                  style={{ width: 1080, height: 1920, filter: `${heat > 0.01 ? "url(#heat) " : ""}contrast(1.14) saturate(${lerp(cold, 1.18, 0.35)}) brightness(${lerp(cold, 1, 1.08)})` }} />
              )}
            </Sequence>
          );
        })}
      </AbsoluteFill>
      {/* grado de color: frío azul cuando se congela, cálido cuando calienta */}
      <AbsoluteFill style={{ background: ICE, mixBlendMode: "color", opacity: cold * 0.45 }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 75%, ${FIRE}, transparent 60%)`, mixBlendMode: "screen", opacity: heat * 0.5 }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(0,0,0,.55) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 30%)" }} />
    </AbsoluteFill>
  );
};
// tramo con rampa de velocidad (cuadro a cuadro: src calculado)
const RampVideo: React.FC = () => {
  const v = useT() + BLACK_B; // dentro del Sequence el tiempo arranca en 0
  const s = rampSrc(v);
  return <Img src={staticFile(`ramp/f${Math.round(s * 120)}.jpg`)} style={{ width: 1080, height: 1920, filter: "contrast(1.14) saturate(1.18)" }} />;
};

// grano de película (determinista)
const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.09, mixBlendMode: "overlay" }}>
      <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed={f % 12} /></filter>
      <rect width="100%" height="100%" filter="url(#g)" />
    </svg>
  );
};

// ---------- gancho: "FUEGO" con el video adentro (text-as-mask, versión multiply) ----------
const HookMask: React.FC<{ v: number }> = ({ v }) => {
  if (v > MASK_OUT + 0.5) return null;
  const t = prog(v, MASK_OUT, 0.42, Easing.bezier(0.4, 0, 0.2, 1));
  const ms = lerp(t, 1, 24);
  const cover = interpolate(t, [0.25, 0.9], [1, 0], CL);
  const drift = lerp(prog(v, -COVER, MASK_OUT + COVER, (x) => x), 40, -40);
  return (
    <AbsoluteFill>
      {/* capa negra con letras blancas: en modo multiply el video solo se ve por dentro de las letras */}
      <AbsoluteFill style={{ background: `rgba(10,11,15,${cover})`, mixBlendMode: "multiply", transform: `scale(${ms})`, transformOrigin: "50% 49%" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 700, textAlign: "center", ...anton(400, "#FFFFFF"), letterSpacing: -4, translate: `${drift}px 0` }}>FUEGO</div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1170, textAlign: "center", ...anton(64, EMBER), opacity: prog(v, 0.2, 0.4) * (1 - t * 3), letterSpacing: 14 }}>A UNA EXCAVADORA</div>
    </AbsoluteFill>
  );
};

// ---------- c1: cuadro congelado + marcador + escarcha ----------
const Freeze: React.FC<{ v: number }> = ({ v }) => {
  if (v < K.oruga - 0.1 || v > st("c2")) return null;
  const draw = prog(v, K.oruga + 0.05, 0.3, (x) => x);
  const arrow = prog(v, K.oruga + 0.3, 0.2, (x) => x);
  const frost = prog(v, K.hielo - 0.35, 1.3, INOUT);
  const lock = prog(v, K.cemento - 0.1, 0.3);
  const C = 2300;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ boxShadow: `inset 0 0 ${lerp(frost, 0, 220)}px ${lerp(frost, 0, 60)}px rgba(200,240,255,.85)`, opacity: frost }} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <Rough id="rough1" />
          <filter id="frost"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="4" seed="3" /><feColorMatrix values="0 0 0 0 0.85  0 0 0 0 0.96  0 0 0 0 1  0 0 0 -2.2 1.6" /></filter>
          <radialGradient id="fm" cx="50%" cy="55%" r="70%"><stop offset={`${lerp(frost, 100, 38)}%`} stopColor="#000" /><stop offset="100%" stopColor="#fff" /></radialGradient>
          <mask id="fmask"><rect width="100%" height="100%" fill="url(#fm)" /></mask>
        </defs>
        {/* escarcha que entra por los bordes */}
        
        {/* marcador alrededor de la oruga */}
        <ellipse cx={600} cy={840} rx={410} ry={300} fill="none" stroke={YEL} strokeWidth={12} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - draw)} transform="rotate(-18 600 840)" filter="url(#rough1)" />
        <path d="M 200 1330 Q 260 1200 360 1110" fill="none" stroke={YEL} strokeWidth={12} strokeLinecap="round" strokeDasharray={420} strokeDashoffset={420 * (1 - arrow)} filter="url(#rough1)" />
        <path d="M 318 1112 L 362 1108 L 352 1152" fill="none" stroke={YEL} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={arrow > 0.9 ? 1 : 0} filter="url(#rough1)" />
      </svg>
      <div style={{ position: "absolute", left: 150, top: 1330, ...anton(92, YEL), rotate: "-6deg", opacity: prog(v, K.oruga + 0.35, 0.2), textShadow: "0 6px 0 #000" }}>LA ORUGA</div>
      <div style={{ position: "absolute", left: 24, top: 22, ...anton(40, CREAM), background: RED, padding: "4px 14px", opacity: v > K.oruga + 0.05 ? 1 : 0 }}>❚❚ PAUSA</div>
      <Stamp v={v} a={K.hielo} b={K.cemento - 0.1} top={1500} bg={ICE} fs={104} rot={3}>❄ CONGELADA</Stamp>
      <Stamp v={v} a={K.cemento} top={1500} bg={CREAM} fs={78} rot={-2}>COMO LLANTA EN CEMENTO</Stamp>
      {lock > 0 && null}
    </AbsoluteFill>
  );
};

// ---------- c2: letras golpeadas con fondo que destella (cel-flash-stomp) ----------
const WORDS = [
  { a: STOMP_A, text: ["¿Y SI LA", "ARRANCAS?"], rot: 2.5, bg: INK, fl: "#262A33", fg: CREAM },
  { a: K.jala - 0.05, text: ["JALA CON", "TODO…"], rot: -2.5, bg: FIRE, fl: "#FF7A3C", fg: INK },
  { a: K.mueve - 0.35, text: ["…Y NO SE", "MUEVE"], rot: 2, bg: INK, fl: "#262A33", fg: CREAM },
  { a: K.crac - 0.02, text: ["¡CRAC!"], rot: 0, bg: RED, fl: "#FFE3D0", fg: INK },
];
const Stomp: React.FC<{ v: number }> = ({ v }) => {
  if (v < STOMP_A || v >= STOMP_B) return null;
  let i = 0; WORDS.forEach((x, k) => { if (v >= x.a) i = k; });
  const wd = WORDS[Math.max(0, i)];
  const f = (v - wd.a) * FPS;
  const sc = f < 4 ? interpolate(f, [0, 4], [1.18, 0.98], { ...CL, easing: Easing.out(Easing.poly(5)) }) : interpolate(f, [4, 6], [0.98, 1], CL);
  const last = i === WORDS.length - 1;
  const fl = f - 6, flLen = last ? 8 : 6;
  const bg = fl >= 0 && fl < flLen && Math.floor(fl / 2) % 2 === 0 ? wd.fl : wd.bg;
  const sh = last && f >= 6 ? 18 * Math.exp(-(f - 6) / 2) : 0;
  return (
    <AbsoluteFill style={{ background: bg }}>
      {/* oruga dibujada que jala (en el 2.º y 3.º golpe) */}
      {(i === 1 || i === 2) && (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <g transform={`translate(${Math.sin(v * 45) * 6} 0)`} opacity={0.9}>
            <rect x={190} y={1250} width={700} height={150} rx={75} fill="none" stroke={i === 1 ? INK : CREAM} strokeWidth={18} />
            {[300, 460, 620, 780].map((x) => <circle key={x} cx={x} cy={1325} r={42} fill="none" stroke={i === 1 ? INK : CREAM} strokeWidth={14} />)}
            {i === 2 && <path d="M 170 1440 L 910 1440" stroke={ICE} strokeWidth={22} strokeLinecap="round" />}
          </g>
          {i === 1 && [0, 1, 2].map((k) => { const ph = (v * 2.2 + k / 3) % 1; return <path key={k} d={`M${860 + ph * 120} ${1270 + k * 50} l60 0 m-22 -22 l22 22 l-22 22`} stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" opacity={1 - ph} />; })}
        </svg>
      )}
      {last && (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          {Array.from({ length: 14 }, (_, k) => { const a = (k / 14) * Math.PI * 2 + rnd(k); const r0 = 200, r1 = lerp(prog(v, wd.a, 0.5), 260, 620); return <line key={k} x1={540 + Math.cos(a) * r0} y1={930 + Math.sin(a) * r0} x2={540 + Math.cos(a) * r1} y2={930 + Math.sin(a) * r1} stroke={INK} strokeWidth={16} strokeLinecap="round" opacity={1 - prog(v, wd.a + 0.3, 0.4)} />; })}
        </svg>
      )}
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", translate: `${sh * Math.sin(f * 3.3)}px ${sh * 0.7 * Math.sin(f * 4.1)}px`, marginTop: -60 }}>
        {wd.text.map((l, k) => <div key={k} style={{ ...anton(last ? 300 : 190, wd.fg), scale: `${sc}`, rotate: `${wd.rot}deg` }}>{l}</div>)}
      </div>
    </AbsoluteFill>
  );
};

// monedas + "MILES DE DÓLARES"
const Money: React.FC<{ v: number }> = ({ v }) => {
  if (v < STOMP_B || v > st("c3")) return null;
  return (
    <AbsoluteFill>
      {Array.from({ length: 12 }, (_, i) => { const t = STOMP_B + i * 0.09; const p = prog(v, t, 1.3, IN); return <Img key={i} src={staticFile("icons/gold-coin.png")} style={{ position: "absolute", left: 80 + rnd(i) * 900, top: lerp(p, -160, 1900), height: 130, translate: "-50% -50%", rotate: `${v * 260 + i * 50}deg`, opacity: prog(v, t, 0.1), filter: "drop-shadow(0 10px 14px rgba(0,0,0,.5))" }} />; })}
      <Stamp v={v} a={K.miles - 0.05} top={1380} bg={YEL} fs={120} rot={-4}>MILES DE $$$</Stamp>
    </AbsoluteFill>
  );
};

// ---------- c3: tarjeta negra "lo raro" + miel que escurre ----------
const BlackCard: React.FC<{ v: number }> = ({ v }) => {
  if (v < BLACK_A || v > BLACK_B + 0.3) return null;
  const o = prog(v, BLACK_A, 0.2) * (1 - prog(v, BLACK_B - 0.05, 0.3));
  const l1 = "PERO AQUÍ", l2 = "VIENE LO RARO";
  const n1 = Math.floor(prog(v, BLACK_A + 0.2, 0.45, (x) => x) * l1.length), n2 = Math.floor(prog(v, K.raro - 0.45, 0.45, (x) => x) * l2.length);
  return (
    <AbsoluteFill style={{ background: INK, opacity: o, alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 20 }}>
      <div style={{ ...anton(130, CREAM) }}>{l1.slice(0, n1)}</div>
      <div style={{ ...anton(130, YEL) }}>{l2.slice(0, n2)}<span style={{ opacity: Math.floor(v * 4) % 2 ? 1 : 0 }}>▌</span></div>
    </AbsoluteFill>
  );
};
const Honey: React.FC<{ v: number }> = ({ v }) => {
  if (v < K.aceite - 0.2 || v > st("c4") + 0.1) return null;
  const drip = (i: number) => prog(v, K.miel - 0.4 + rnd(i) * 0.5, 2.6 + rnd(i + 5) * 1.5, Easing.bezier(0.3, 0, 0.2, 1));
  const xs = [90, 230, 390, 520, 680, 830, 990];
  const out = 1 - prog(v, st("c4") - 0.2, 0.25);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs><linearGradient id="hg" x1="0" x2="1"><stop offset="0" stopColor="#C46A00" /><stop offset=".45" stopColor={HONEY} /><stop offset=".6" stopColor="#FFD77A" /><stop offset="1" stopColor="#B85C00" /></linearGradient></defs>
        <rect x={0} y={0} width={1080} height={lerp(prog(v, K.miel - 0.5, 0.6), 0, 90)} fill="url(#hg)" />
        {xs.map((x, i) => { const L = lerp(drip(i), 0, 260 + rnd(i + 2) * 520); const wd = 46 + rnd(i + 9) * 40; return (
          <g key={i}><rect x={x - wd / 2} y={60} width={wd} height={L} rx={wd / 2} fill="url(#hg)" /><circle cx={x} cy={60 + L} r={wd * 0.62} fill="url(#hg)" /><circle cx={x - wd * 0.18} cy={60 + L - wd * 0.2} r={wd * 0.14} fill="#FFF1C4" opacity={0.8} /></g>
        ); })}
      </svg>
      <div style={{ position: "absolute", left: 540, top: 1040, translate: "-50% 0", ...anton(70, CREAM), background: "rgba(10,11,15,.8)", padding: "6px 24px", opacity: prog(v, K.aceite - 0.1, 0.3) * (1 - prog(v, K.miel - 0.2, 0.2)) }}>EL ACEITE… 🥶</div>
      <Stamp v={v} a={K.miel - 0.05} b={K.duro - 0.2} top={1380} bg={HONEY} fs={110} rot={-3}>ESPESO COMO MIEL</Stamp>
      <Stamp v={v} a={K.duro - 0.05} top={1380} bg={CREAM} fs={110} rot={2}>TODO SE TRABA</Stamp>
    </AbsoluteFill>
  );
};

// ---------- c4: se derrite, calienta, se suelta ----------
const Thaw: React.FC<{ v: number }> = ({ v }) => {
  if (v < st("c4") || v > st("c5")) return null;
  const melt = prog(v, K.derrite - 0.1, 1.6, INOUT);
  const heat = prog(v, K.calienta - 0.1, 1.5, INOUT);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ boxShadow: "inset 0 0 220px 60px rgba(200,240,255,.85)", opacity: (1 - melt) * prog(v, st("c4"), 0.3) }} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <filter id="frost2"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="4" seed="3" /><feColorMatrix values="0 0 0 0 0.85  0 0 0 0 0.96  0 0 0 0 1  0 0 0 -2.2 1.6" /></filter>
          <radialGradient id="fm2" cx="50%" cy="55%" r="70%"><stop offset={`${lerp(melt, 38, 100)}%`} stopColor="#000" /><stop offset="100%" stopColor="#fff" /></radialGradient>
          <mask id="fmask2"><rect width="100%" height="100%" fill="url(#fm2)" /></mask>
        </defs>
        
        {Array.from({ length: 16 }, (_, i) => { const ph = (v * 0.8 + rnd(i)) % 1; const x = 60 + rnd(i + 3) * 960; return <ellipse key={i} cx={x} cy={lerp(ph, 200, 1700)} rx={10} ry={15} fill={ICE} opacity={melt * (1 - heat * 0.6) * Math.sin(ph * Math.PI)} />; })}
      </svg>
      {/* termómetro grande */}
      <div style={{ position: "absolute", left: 90, top: 520, width: 70, height: 560, borderRadius: 35, background: "rgba(10,11,15,.6)", border: `6px solid ${CREAM}`, overflow: "hidden", opacity: prog(v, K.calienta - 0.2, 0.3) * (1 - prog(v, st("c5") - 0.2, 0.2)) }}>
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: `${lerp(heat, 8, 92)}%`, background: `linear-gradient(0deg, ${ICE}, ${EMBER}, ${FIRE})` }} />
      </div>
      <Stamp v={v} a={K.fogata - 0.05} b={K.derrite - 0.15} top={1380} bg={FIRE} fs={110} rot={-3}>🔥 JUSTO DEBAJO</Stamp>
      <Stamp v={v} a={K.derrite - 0.05} b={K.calienta - 0.15} top={1380} bg={ICE} fs={110} rot={2}>HIELO → AGUA</Stamp>
      <Stamp v={v} a={K.calienta - 0.05} b={K.suelta - 0.15} top={1380} bg={EMBER} fs={110} rot={-2}>ACEITE CALIENTE</Stamp>
      <Stamp v={v} a={K.suelta - 0.05} b={st("c5") - 0.1} top={1380} bg={GREEN} fs={130} rot={-4}>¡SE SUELTA!</Stamp>
    </AbsoluteFill>
  );
};

// ---------- c5: peligro ----------
const Danger: React.FC<{ v: number }> = ({ v }) => {
  if (v < st("c5") || v > st("cierre")) return null;
  const on = prog(v, K.arriesg - 0.1, 0.25) * (1 - prog(v, K.calent - 0.3, 0.3));
  const pulse = 0.5 + 0.5 * Math.sin(v * 7);
  const stripe = (style: React.CSSProperties) => <div style={{ position: "absolute", background: `repeating-linear-gradient(45deg, ${YEL} 0 34px, ${INK} 34px 68px)`, backgroundPosition: `${v * 120}px 0`, opacity: on, ...style }} />;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ boxShadow: `inset 0 0 ${lerp(pulse, 120, 260)}px ${RED}`, opacity: on * 0.9 }} />
      {stripe({ left: 0, right: 0, top: 0, height: 34 })}{stripe({ left: 0, right: 0, bottom: 0, height: 34 })}
      {stripe({ left: 0, top: 0, bottom: 0, width: 34 })}{stripe({ right: 0, top: 0, bottom: 0, width: 34 })}
      <Stamp v={v} a={K.arriesg - 0.05} b={K.diesel - 0.15} top={1380} bg={RED} fg={CREAM} fs={120} rot={-3}>⚠ ARRIESGADO</Stamp>
      <Stamp v={v} a={K.diesel - 0.05} b={K.calent - 0.15} top={1380} bg={YEL} fs={100} rot={2}>DIÉSEL ARRIBA</Stamp>
      <Stamp v={v} a={K.calent - 0.05} b={st("cierre") - 0.1} top={1380} bg={GREEN} fs={96} rot={-2}>✓ MEJOR: CALENTADORES</Stamp>
    </AbsoluteFill>
  );
};

// ---------- cierre ----------
const Cierre: React.FC<{ v: number }> = ({ v }) => {
  if (v < st("cierre")) return null;
  const strike = prog(v, K.descong - 0.25, 0.25);
  const sweep = prog(v, K.descong, 0.9, INOUT);
  const out = 1 - prog(v, K.manana - 0.1, 0.3);
  return (
    <div style={{ position: "absolute", left: 540, top: 1180, translate: "-50% 0", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: out }}>
      <div style={{ position: "relative", ...anton(120, CREAM), opacity: prog(v, K.quemar - 0.2, 0.25), textShadow: "0 8px 0 #000" }}>
        QUEMARLA
        <div style={{ position: "absolute", left: -10, right: -10, top: "52%", height: 16, background: RED, transformOrigin: "left", scale: `${strike} 1`, rotate: "-4deg" }} />
      </div>
      <div style={{ ...anton(140, "transparent"), backgroundImage: `linear-gradient(90deg, ${ICE} ${sweep * 100 - 30}%, #FFFFFF ${sweep * 100}%, ${ICE} ${sweep * 100 + 30}%)`, WebkitBackgroundClip: "text", backgroundClip: "text", opacity: prog(v, K.descong - 0.1, 0.2), scale: `${lerp(prog(v, K.descong - 0.1, 0.35, EXPO), 1.2, 1)}`, filter: "drop-shadow(0 8px 0 #000)" }}>DESCONGELARLA</div>
    </div>
  );
};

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
  if ((v >= STOMP_A && v < STOMP_B) || (v >= BLACK_A && v < BLACK_B) || v < MASK_OUT + 0.3) return null;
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
      <Img src={staticFile("img/cover.jpg")} style={{ width: 1080, height: 1920, filter: "contrast(1.15) saturate(1.3) brightness(.85)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.2) 30%, rgba(0,0,0,.8) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 980, textAlign: "center" }}>
        <div style={{ ...anton(330, "transparent"), backgroundImage: `linear-gradient(180deg, ${YEL}, ${FIRE})`, WebkitBackgroundClip: "text", backgroundClip: "text", filter: "drop-shadow(0 10px 0 #000)" }}>FUEGO</div>
        <div style={{ display: "inline-block", marginTop: 10, ...anton(104, INK), background: CREAM, padding: "6px 30px 12px", rotate: "-3deg", boxShadow: "0 0 0 6px #000" }}>¡A PROPÓSITO!</div>
      </div>
    </AbsoluteFill>
  );
};

const Graphics: React.FC = () => {
  const v = useT() - COVER;
  return (
    <AbsoluteFill>
      <Stamp v={v} a={K.acc - 0.05} b={K.prop - 0.2} top={1380} bg={CREAM} fs={104} rot={3}>¿ACCIDENTE? ✕</Stamp>
      <Stamp v={v} a={K.prop} b={st("c1") - 0.1} top={1360} bg={YEL} fs={130} rot={-4}>¡A PROPÓSITO!</Stamp>
      <Freeze v={v} />
      <Money v={v} />
      <Honey v={v} />
      <Thaw v={v} />
      <Danger v={v} />
      <Cierre v={v} />
      <Stomp v={v} />
      <BlackCard v={v} />
      <HookMask v={v} />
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
    <Audio src={staticFile("foley/amb.wav")} volume={0.06} loop />
    <Sequence name="voz" from={Math.round(COVER * FPS)}><Audio src={staticFile("voz.wav")} volume={0.62} /></Sequence>
    {SFX.map((s, i) => (
      <Sequence key={`fx${i}`} name={`fx-${s.file}`} from={Math.max(0, Math.round(s.at * FPS))} durationInFrames={Math.ceil(s.d * FPS) + 2}>
        <Audio src={staticFile(s.file)} volume={Math.min(1, s.vol) * 0.28} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
