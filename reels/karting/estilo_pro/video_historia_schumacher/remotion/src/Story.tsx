import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { crossZoom } from "@remotion/transitions/cross-zoom";
import { filmBurn } from "@remotion/transitions/film-burn";
import { blurSlide } from "@remotion/transitions/blur-slide";
import { dreamyZoom } from "@remotion/transitions/dreamy-zoom";
import { fade } from "@remotion/transitions/fade";
import { LightLeak } from "@remotion/light-leaks";
import { evolvePath } from "@remotion/paths";
import { noise2D } from "@remotion/noise";
import { ThreeCanvas } from "@remotion/three";
import T from "./timing.json";

const FPS = 30, TF = 16;
const RED = "#FF2B2B", GOLD = "#FFC14D", INK = "#07080b", CREAM = "#F4ECDA", BLUE = "#0b2a4d";
const EO = Easing.bezier(0.16, 1, 0.3, 1), EIO = Easing.bezier(0.65, 0, 0.35, 1);
const ip = (t: number, a: number, b: number, x = 0, y = 1, e = EO) =>
  interpolate(t, [a, b], [x, y], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

type Sc = { start: number; end: number; words: { w: string; s: number; e: number }[] };
const S = T.scenes as Sc[];
const ST = S.map((s) => s.start - 0.35); ST[0] = 0;
const BF = ST.map((x) => Math.round(x * FPS));
const TOTF = Math.round(T.total * FPS);
const wt = (si: number, w: string) => { const x = S[si].words.find((q) => q.w.toLowerCase().replace(/[¿¡,.]/g, "").startsWith(w)); return x ? x.s - ST[si] : 0; };

export const fonts = `
@font-face{font-family:BC;src:url(${staticFile("bc_800.ttf")});font-style:italic;font-weight:100 900}
@font-face{font-family:BC6;src:url(${staticFile("bc_600.ttf")});font-style:italic;font-weight:100 900}
@font-face{font-family:Hand;src:url(${staticFile("caveat.woff2")})}
@font-face{font-family:Serif;src:url(${staticFile("playfair.woff2")});font-style:italic;font-weight:800}`;

const txt = (sz: number, extra: React.CSSProperties = {}): React.CSSProperties => ({
  position: "absolute", left: 0, width: 1080, textAlign: "center", fontFamily: "BC", fontStyle: "italic",
  fontSize: sz, color: "#fff", lineHeight: 1, ...extra,
});
const Rise: React.FC<{ t: number; at: number; y: number; h: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ t, at, y, h, children, style }) => {
  const p = ip(t, at, at + 0.55);
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: 1080, height: h * 1.22, overflow: "hidden" }}>
      <div style={{ ...txt(h, style), top: 0, translate: `0px ${(1 - p) * h * 1.25}px` }}>{children}</div>
    </div>
  );
};
const Fade: React.FC<{ t: number; at: number; d?: number; dy?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ t, at, d = 0.6, dy = 30, children, style }) => {
  const p = ip(t, at, at + d);
  return <div style={{ position: "absolute", opacity: p, translate: `0px ${(1 - p) * dy}px`, ...style }}>{children}</div>;
};
const Glow: React.FC<{ x: number; y: number; r: number; c: string; a?: number }> = ({ x, y, r, c, a = 0.35 }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: `radial-gradient(circle, ${c} 0%, transparent 70%)`, opacity: a }} />
);
const useT = () => useCurrentFrame() / FPS;

/* ---------- 3D tire ---------- */
export const Tire3D: React.FC<{ t: number; rimColor: string; key1: string; spin: number; tilt?: number; y?: number; scale?: number }> = ({ t, rimColor, key1, spin, tilt = 0.35, y = 0, scale = 1 }) => {
  const treads = [...Array(36)].map((_, i) => (i / 36) * Math.PI * 2);
  return (
    <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 0, 15], fov: 30 }} style={{ position: "absolute", left: 0, top: 0 }}>
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 5, 6]} intensity={1.2} color={"#ffffff"} />
      <pointLight position={[-4, 2, 2]} intensity={60} color={key1} />
      <pointLight position={[4, -3, 3]} intensity={40} color={rimColor} />
      <group position={[0, y, 0]} rotation={[tilt, -0.6 + t * 0.15, 0]} scale={scale}>
        <group rotation={[0, 0, -t * spin]}>
          <mesh>
            <torusGeometry args={[1.05, 0.45, 32, 96]} />
            <meshStandardMaterial color={"#151515"} roughness={0.85} metalness={0.05} />
          </mesh>
          {treads.map((a, i) => (
            <mesh key={i} position={[Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0]} rotation={[0, 0, a]}>
              <boxGeometry args={[0.07, 0.16, 0.72]} />
              <meshStandardMaterial color={"#0c0c0c"} roughness={0.9} />
            </mesh>
          ))}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.78, 0.78, 0.5, 48]} />
            <meshStandardMaterial color={"#9aa0a8"} metalness={0.9} roughness={0.25} />
          </mesh>
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh key={"s" + i} position={[0, 0, 0.27]} rotation={[0, 0, (i / 5) * Math.PI * 2]}>
              <boxGeometry args={[0.16, 1.4, 0.06]} />
              <meshStandardMaterial color={"#d6dbe2"} metalness={1} roughness={0.2} />
            </mesh>
          ))}
          <mesh position={[0, 0, 0.3]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.1, 32]} />
            <meshStandardMaterial color={rimColor} metalness={0.6} roughness={0.3} />
          </mesh>
        </group>
      </group>
    </ThreeCanvas>
  );
};

/* ---------- Scenes ---------- */
const Fog: React.FC<{ t: number; c: string }> = ({ t, c }) => (
  <>
    {[0, 1, 2, 3].map((i) => (
      <Glow key={i} x={540 + noise2D("fx" + i, t * 0.08, i) * 380} y={900 + noise2D("fy" + i, t * 0.08, i) * 500} r={520} c={c} a={0.16} />
    ))}
  </>
);

const Hook: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#0b0f14,#151a20 60%,#07080b)" }}>
      <Fog t={t} c="#5b7a99" />
      <Tire3D t={t} rimColor={RED} key1={"#7fb2ff"} spin={0.9} y={1.05} scale={interpolate(t, [0, 6], [1.0, 1.08])} />
      <div style={txt(54, { top: 285, fontFamily: "BC6", color: "rgba(255,255,255,0.9)", letterSpacing: 2 })}>SIN DINERO PARA LLANTAS NUEVAS…</div>
      <div style={txt(150, { top: 1000, textShadow: "0 12px 40px rgba(0,0,0,0.9)" })}>LAS SACABA</div>
      <div style={{ position: "absolute", left: 140, top: 1160, width: 800, height: 170, background: RED, rotate: "-2deg", clipPath: `inset(0 ${100 - ip(t, 0.6, 1.2, 0, 100, EIO)}% 0 0)`, borderRadius: 18 }} />
      <div style={txt(140, { top: 1172, rotate: "-2deg", opacity: ip(t, 0.9, 1.2) })}>DE LA BASURA</div>
    </AbsoluteFill>
  );
};

const KART_PATHS = [
  "M 120 520 L 760 520",                                   // chassis rail
  "M 250 520 L 300 400 L 420 400 L 460 520",               // seat frame
  "M 620 520 L 700 360",                                    // steering column
  "M 660 350 L 740 370",                                    // steering wheel
  "M 600 520 L 660 470 L 700 480",                          // pedal
];
const Blueprint: React.FC = () => {
  const t = useT();
  const draw = ip(t, 0.1, 2.0, 0, 1, Easing.inOut(Easing.cubic));
  const eng = ip(t, wt(1, "motor") - 0.3, wt(1, "motor") + 0.7, 0, 1, Easing.inOut(Easing.cubic));
  const wheel = (cx: number, cy: number, r: number, p: number) => {
    const d = `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r}`;
    const e = evolvePath(p, d);
    return <path d={d} stroke="#fff" strokeWidth={6} fill="none" strokeDasharray={e.strokeDasharray} strokeDashoffset={e.strokeDashoffset} strokeLinecap="round" />;
  };
  return (
    <AbsoluteFill style={{ background: BLUE }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.07) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.07) 2px, transparent 2px)", backgroundSize: "60px 60px", backgroundPosition: `0px ${t * 20}px` }} />
      <div style={txt(48, { top: 300, fontFamily: "BC6", color: "#9cc8ff", letterSpacing: 6 })}>PLANO N.º 1 · ALEMANIA</div>
      <svg width={1080} height={800} style={{ position: "absolute", left: 60, top: 380 }} viewBox="0 0 880 700">
        {KART_PATHS.map((d, i) => {
          const e = evolvePath(ip(draw, i * 0.12, 0.5 + i * 0.12, 0, 1, Easing.linear), d);
          return <path key={i} d={d} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={e.strokeDasharray} strokeDashoffset={e.strokeDashoffset} />;
        })}
        {wheel(200, 560, 70, ip(draw, 0.3, 0.9, 0, 1, Easing.linear))}
        {wheel(690, 560, 70, ip(draw, 0.4, 1.0, 0, 1, Easing.linear))}
        <g opacity={eng}>
          <rect x={90} y={400} width={140} height={100} rx={16} fill="none" stroke="#FF9A3C" strokeWidth={7} strokeDasharray={480} strokeDashoffset={480 * (1 - eng)} />
          <path d="M 110 430 h 100 M 110 455 h 100 M 110 480 h 100" stroke="#FF9A3C" strokeWidth={4} strokeDasharray={300} strokeDashoffset={300 * (1 - eng)} />
          <path d="M 160 400 L 160 330 L 60 330" stroke="#FF9A3C" strokeWidth={3} fill="none" strokeDasharray="10 8" />
        </g>
        <text x={20} y={318} fill="#FF9A3C" fontFamily="BC" fontStyle="italic" fontSize={42} opacity={ip(t, wt(1, "motor"), wt(1, "motor") + 0.5)}>MOTOR DE MOTO VIEJA</text>
        <path d="M 120 650 L 760 650 M 120 635 v 30 M 760 635 v 30" stroke="#9cc8ff" strokeWidth={3} opacity={draw} />
      </svg>
      <div style={{ position: "absolute", left: 640, top: 1110, rotate: "-8deg", opacity: ip(t, wt(1, "4") - 0.1, wt(1, "4") + 0.3), scale: ip(t, wt(1, "4") - 0.1, wt(1, "4") + 0.3, 1.25, 1, EIO) }}>
        <div style={{ border: "7px solid #fff", borderRadius: 24, padding: "8px 26px", fontFamily: "BC", fontStyle: "italic", fontSize: 92, color: "#fff" }}>4 AÑOS</div>
      </div>
      <Fade t={t} at={wt(1, "papá") - 0.2} style={{ left: 120, top: 1140 }}>
        <div style={{ fontFamily: "Hand", fontSize: 70, color: "#fff", rotate: "-3deg" }}>hecho por papá</div>
      </Fade>
    </AbsoluteFill>
  );
};

const Tire2D: React.FC<{ x: number; y: number; r: number; rot?: number; o?: number }> = ({ x, y, r, rot = 0, o = 1 }) => (
  <svg width={r * 2} height={r * 2} style={{ position: "absolute", left: x - r, top: y - r, rotate: `${rot}deg`, opacity: o, overflow: "visible" }} viewBox="-100 -100 200 200">
    <circle r={96} fill="#141414" stroke="#2a2a2a" strokeWidth={4} />
    {[...Array(24)].map((_, i) => (<rect key={i} x={-5} y={-98} width={10} height={18} fill="#060606" transform={`rotate(${i * 15})`} />))}
    <circle r={52} fill="#8f959c" />
    <circle r={44} fill="#6d7279" />
    {[0, 1, 2, 3, 4].map((i) => (<rect key={"k" + i} x={-5} y={-42} width={10} height={42} fill="#c9ced5" transform={`rotate(${i * 72})`} />))}
    <circle r={10} fill={RED} />
  </svg>
);
const Tower: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const names = ["P1", "P2", "P3", "P4", "P5"];
  const rise = ip(t, at, at + 1.4, 0, 1, EIO);
  return (
    <div style={{ position: "absolute", left: 590, top: 470, width: 380, height: 560, opacity: ip(t, at - 0.4, at) }}>
      {names.map((n, i) => (
        <div key={n} style={{ position: "absolute", left: 0, top: i * 108, width: 380, height: 92, borderRadius: 46, background: "#161a22", border: "2px solid rgba(255,255,255,0.1)" }}>
          <div style={{ position: "absolute", left: 30, top: 22, fontFamily: "BC", fontStyle: "italic", fontSize: 48, color: "rgba(255,255,255,0.5)" }}>{n}</div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 0, top: interpolate(rise, [0, 1], [4 * 108, 0]), width: 380, height: 92, borderRadius: 46, background: RED, boxShadow: "0 10px 40px rgba(255,43,43,0.5)" }}>
        <div style={{ position: "absolute", left: 30, top: 22, fontFamily: "BC", fontStyle: "italic", fontSize: 48, color: "#fff" }}>{"P" + (5 - Math.round(rise * 4))}</div>
        <div style={{ position: "absolute", right: 34, top: 26, fontFamily: "BC6", fontStyle: "italic", fontSize: 40, color: "#fff" }}>LLANTAS USADAS</div>
      </div>
    </div>
  );
};
const Bin: React.FC = () => {
  const t = useT();
  const pick = wt(2, "recogía"), put = wt(2, "ponía"), win = wt(2, "ganaba");
  const tx = interpolate(t, [pick, put + 0.4], [300, 300], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ty = interpolate(t, [pick - 0.2, pick + 0.8], [980, 640], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EIO });
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#0e1116,#07080b)" }}>
      <Glow x={300} y={800} r={500} c={RED} a={0.18} />
      <div style={txt(52, { top: 300, fontFamily: "BC6", color: "rgba(255,255,255,0.85)" })}>LO QUE OTROS <span style={{ color: RED }}>TIRABAN</span></div>
      {/* bin */}
      <div style={{ position: "absolute", left: 110, top: 900, width: 380, height: 300, borderRadius: "20px 20px 40px 40px", background: "linear-gradient(180deg,#2b3340,#1a1f28)", border: "3px solid #3b4557" }} />
      {[0, 1, 2].map((i) => (<Tire2D key={i} x={190 + i * 110} y={890 - (i % 2) * 30} r={70} rot={i * 40} o={ip(t, 0.1 + i * 0.15, 0.6 + i * 0.15)} />))}
      <div style={{ position: "absolute", left: 90, top: 880, width: 420, height: 40, borderRadius: 20, background: "#3b4557" }} />
      <Tire2D x={tx} y={ty} r={110} rot={t * 90} o={ip(t, pick - 0.3, pick)} />
      <Fade t={t} at={put - 0.2} style={{ left: 120, top: 1240 }}>
        <div style={{ fontFamily: "Hand", fontSize: 66, color: CREAM, rotate: "-2deg" }}>…y a su kart</div>
      </Fade>
      <Tower t={t} at={win - 0.9} />
      <Rise t={t} at={win - 0.2} y={1080} h={96} style={{ color: "#fff", left: 300, width: 780 }}><span>Y LES </span><span style={{ color: RED }}>GANABA</span></Rise>
    </AbsoluteFill>
  );
};

const Name: React.FC = () => {
  const t = useT();
  const l = (s: string, d: number, sz: number, c: string, top: number) => (
    <div style={{ ...txt(sz, { top, color: c, letterSpacing: 2, whiteSpace: "nowrap" }) }}>
      {s.split("").map((ch, i) => {
        const p = ip(t, d + i * 0.035, d + 0.45 + i * 0.035);
        return <span key={i} style={{ display: "inline-block", opacity: p, translate: `0px ${(1 - p) * 60}px`, filter: `blur(${(1 - p) * 8}px)` }}>{ch}</span>;
      })}
    </div>
  );
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #3a0b0b 0%, #0b0506 70%)" }}>
      <div style={txt(50, { top: 560, fontFamily: "BC6", color: "rgba(255,255,255,0.75)", letterSpacing: 8 })}>ESE NIÑO ERA</div>
      {l("MICHAEL", 0.25, 170, "#fff", 650)}
      {l("SCHUMACHER", 0.5, 150, RED, 830)}
      <div style={{ position: "absolute", left: 240, top: 1010, width: ip(t, 1.0, 1.8, 0, 600, EIO), height: 8, borderRadius: 4, background: GOLD }} />
    </AbsoluteFill>
  );
};

const Star: React.FC<{ x: number; y: number; p: number; s?: number }> = ({ x, y, p, s = 90 }) => (
  <svg width={s} height={s} viewBox="-50 -50 100 100" style={{ position: "absolute", left: x - s / 2, top: y - s / 2, opacity: p, scale: `${0.6 + 0.4 * p}`, filter: "drop-shadow(0 0 18px rgba(255,193,77,0.6))" }}>
    <path d="M0 -46 L13 -14 L46 -14 L19 6 L29 40 L0 20 L-29 40 L-19 6 L-46 -14 L-13 -14 Z" fill={GOLD} />
  </svg>
);
const Numbers: React.FC = () => {
  const t = useT();
  const s7 = wt(4, "7"), m0 = wt(4, "1000");
  const val = Math.round(ip(t, m0 - 0.6, m0 + 1.4, 100, 1000, Easing.out(Easing.cubic)));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #2a1d05 0%, #07080b 70%)" }}>
      {[...Array(7)].map((_, i) => {
        const a = Math.PI * (1.08 + (i / 6) * 0.84);
        return <Star key={i} x={540 + Math.cos(a) * 380} y={760 + Math.sin(a) * 380} p={ip(t, s7 + i * 0.12, s7 + 0.45 + i * 0.12)} />;
      })}
      <div style={txt(320, { top: 470, fontFamily: "Serif", fontWeight: 800, backgroundImage: "linear-gradient(180deg,#FFE7AE,#FFC14D 60%,#B57A16)", WebkitBackgroundClip: "text", color: "transparent", opacity: ip(t, s7, s7 + 0.4) })}>7</div>
      <Fade t={t} at={s7 + 0.4} style={{ left: 0, top: 820, width: 1080 }}>
        <div style={txt(62, { position: "relative" })}>TÍTULOS MUNDIALES DE <span style={{ color: RED }}>F1</span></div>
      </Fade>
      <div style={{ position: "absolute", left: 90, top: 940, width: 900, height: 300, borderRadius: 60, background: "linear-gradient(180deg,#171b24,#0e1118)", border: `2px solid ${GOLD}66`, opacity: ip(t, m0 - 1.0, m0 - 0.5), translate: `0px ${(1 - ip(t, m0 - 1.0, m0 - 0.5)) * 40}px` }}>
        <div style={{ position: "absolute", width: 900, top: 36, textAlign: "center", fontFamily: "BC", fontStyle: "italic", fontSize: 130, color: "#fff" }}>
          ≈ ${val >= 1000 ? "1.000" : val}<span style={{ fontSize: 64, color: GOLD }}> MILLONES</span>
        </div>
        <div style={{ position: "absolute", width: 900, top: 200, textAlign: "center", fontFamily: "BC6", fontStyle: "italic", fontSize: 34, color: "rgba(255,255,255,0.55)" }}>DE DÓLARES EN SU CARRERA · ESTIMACIÓN DE FORBES</div>
      </div>
    </AbsoluteFill>
  );
};

const Ending: React.FC = () => {
  const t = useT();
  const q = (S[5].words.find((w) => w.w.startsWith("¿"))?.s ?? ST[5] + 3.5) - ST[5];
  const t2 = (S[5].words.find((w) => w.w === "Tenía")?.s ?? ST[5] + 1.6) - ST[5] - 0.1;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#120d05,#07080b)" }}>
      <Fog t={t} c={GOLD} />
      <Tire3D t={t} rimColor={GOLD} key1={"#ffb14d"} spin={0.5} y={0.9} scale={0.85} tilt={0.25} />
      <Rise t={t} at={0} y={300} h={68} style={{ color: "rgba(255,255,255,0.75)" }}>NO TENÍA LAS MEJORES LLANTAS</Rise>
      <Rise t={t} at={t2} y={1010} h={88} style={{ color: GOLD }}>TENÍA LAS MAYORES GANAS</Rise>
      <Fade t={t} at={q - 0.2} style={{ left: 140, top: 1150, width: 800 }}>
        <div style={{ borderRadius: 50, background: CREAM, padding: "26px 30px", textAlign: "center", fontFamily: "BC", fontStyle: "italic", fontSize: 58, color: INK, boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>
          ¿Y TÚ, CON QUÉ <span style={{ color: RED }}>EMPEZASTE?</span>
          <div style={{ fontFamily: "BC6", fontSize: 32, color: "#555", marginTop: 8 }}>💬 TE LEO EN LOS COMENTARIOS</div>
        </div>
      </Fade>
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => {
  const t = useT();
  const a = ip(t, 0.1, 0.8), b = ip(t, 0.4, 1.1), c = ip(t, 0.7, 1.2), d = ip(t, 1.0, 1.6);
  return (
    <AbsoluteFill style={{ background: INK }}>
      <Img src={staticFile("mo_white.png")} style={{ position: "absolute", left: 190, top: 300 + (1 - a) * 30, width: 700, opacity: a }} />
      <Img src={staticFile("mascot.png")} style={{ position: "absolute", left: 360, top: 640 + (1 - b) * 30, height: 560, opacity: b }} />
      <div style={{ position: "absolute", left: 330, top: 1195, width: 420, height: 90, borderRadius: 45, background: RED, opacity: c, rotate: "-2deg" }}>
        <div style={{ ...txt(76, { width: 420, top: 8 }) }}>SÍGUELO</div>
      </div>
      <div style={{ opacity: d }}>
        <div style={{ ...txt(24, { top: 1360, width: 400, left: 130, fontFamily: "BC6", color: "rgba(255,255,255,0.5)" }) }}>EQUIPO</div>
        <div style={{ ...txt(24, { top: 1360, width: 400, left: 550, fontFamily: "BC6", color: "rgba(255,255,255,0.5)" }) }}>ACADEMIA</div>
        <Img src={staticFile("perzav_white.png")} style={{ position: "absolute", left: 205, top: 1420, width: 250 }} />
        <Img src={staticFile("willy_white.png")} style={{ position: "absolute", left: 660, top: 1408, height: 185 }} />
      </div>
    </AbsoluteFill>
  );
};

const SCENES = [Hook, Blueprint, Bin, Name, Numbers, Ending, Outro];
const TRANS = [
  crossZoom({ strength: 0.4 }),
  blurSlide({ direction: "from-bottom" }),
  filmBurn({ seed: 4 }),
  dreamyZoom({}),
  fade(),
  fade(),
];

const Captions: React.FC<{ t: number }> = ({ t }) => {
  const si = S.findIndex((s, i) => t >= s.start - 0.05 && (i === S.length - 1 || t < S[i + 1].start - 0.05));
  if (si < 0 || si >= S.length - 1) return null;
  const s = S[si];
  if (t > s.end + 0.3) return null;
  let k = s.words.findIndex((w) => t < w.e);
  if (k < 0) k = s.words.length - 1;
  const c0 = Math.floor(k / 4) * 4;
  return (
    <div style={{ position: "absolute", left: 90, width: 900, top: 1395, textAlign: "center", fontFamily: "BC", fontStyle: "italic", fontSize: 50, lineHeight: 1.1, textShadow: "0 4px 14px rgba(0,0,0,0.95)" }}>
      {s.words.slice(c0, c0 + 4).map((w, i) => (
        <span key={c0 + i} style={{ color: c0 + i === k ? GOLD : "#fff", marginRight: 14 }}>{w.w.toUpperCase()}</span>
      ))}
    </div>
  );
};

export const Story: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  return (
    <AbsoluteFill style={{ background: INK }}>
      <style>{fonts}</style>
      <TransitionSeries>
        {SCENES.map((Sc, i) => {
          const dur = i < SCENES.length - 1 ? BF[i + 1] - BF[i] + TF : TOTF - BF[i];
          return (
            <React.Fragment key={i}>
              <TransitionSeries.Sequence durationInFrames={dur}><Sc /></TransitionSeries.Sequence>
              {i < SCENES.length - 1 ? <TransitionSeries.Transition presentation={TRANS[i]} timing={linearTiming({ durationInFrames: TF })} /> : null}
            </React.Fragment>
          );
        })}
      </TransitionSeries>
      <Sequence from={BF[3] - 4} durationInFrames={55}>
        <AbsoluteFill style={{ opacity: 0.4, mixBlendMode: "screen" }}><LightLeak durationInFrames={55} seed={7} /></AbsoluteFill>
      </Sequence>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.6) 100%)" }} />
      <Captions t={t} />
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 6, width: (1080 * t) / T.total, background: RED }} />
      <AbsoluteFill style={{ background: "#000", opacity: ip(t, T.total - 0.6, T.total) }} />
    </AbsoluteFill>
  );
};
