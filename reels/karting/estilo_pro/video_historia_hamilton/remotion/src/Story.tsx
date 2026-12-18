import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import T from "./timing.json";

const FPS = 30;
const GOLD = "#FFB547", CREAM = "#F3E9D2", INK = "#06080d", RED = "#E8322F";
const EO = Easing.bezier(0.16, 1, 0.3, 1), EIO = Easing.bezier(0.65, 0, 0.35, 1);
const ip = (t: number, a: number, b: number, x = 0, y = 1, e = EO) =>
  interpolate(t, [a, b], [x, y], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

const S = T.scenes as { start: number; end: number; words: { w: string; s: number; e: number }[] }[];
// scene i is visible from start[i]-0.35 to start[i+1]-0.35
const ST = S.map((s) => s.start - 0.35).concat([T.total]);
ST[0] = 0;
const wt = (si: number, w: string) => { const x = S[si].words.find((q) => q.w.toLowerCase().startsWith(w)); return x ? x.s - ST[si] : 0; };

const fonts = `
@font-face{font-family:BC;src:url(${staticFile("bc_800.ttf")});font-style:italic;font-weight:100 900}
@font-face{font-family:BC6;src:url(${staticFile("bc_600.ttf")});font-style:italic;font-weight:100 900}
@font-face{font-family:Hand;src:url(${staticFile("caveat.woff2")})}
@font-face{font-family:Serif;src:url(${staticFile("playfair.woff2")});font-style:italic;font-weight:800}`;

const txt = (sz: number, extra: React.CSSProperties = {}): React.CSSProperties => ({
  position: "absolute", left: 0, width: 1080, textAlign: "center", fontFamily: "BC", fontStyle: "italic",
  fontSize: sz, color: "#fff", lineHeight: 1, letterSpacing: 1, ...extra,
});
// masked slide-up reveal
const Rise: React.FC<{ t: number; at: number; y: number; children: React.ReactNode; h: number; style?: React.CSSProperties }> = ({ t, at, y, children, h, style }) => {
  const p = ip(t, at, at + 0.55);
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: 1080, height: h * 1.25, overflow: "hidden" }}>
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
const Kart: React.FC<{ x: number; y: number; w: number; rot?: number; o?: number }> = ({ x, y, w, rot = 0, o = 1 }) => (
  <Img src={staticFile("sprite_top.png")} style={{ position: "absolute", left: x - w / 2, top: y - w, width: w, rotate: `${rot}deg`, opacity: o }} />
);

/* ---------------- Scenes (t = local seconds) ---------------- */
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const chips = [["06:00", "☀️"], ["14:00", "⛅"], ["22:00", "🌙"]];
  return (
    <AbsoluteFill>
      <Glow x={540} y={640} r={620} c={GOLD} a={0.3} />
      <div style={txt(74, { top: 290, fontFamily: "BC6" })}>SU PAPÁ TENÍA</div>
      <div style={{ ...txt(470, { top: 330, fontFamily: "Serif", fontWeight: 800, backgroundImage: "linear-gradient(180deg,#FFE2A3 0%,#FFB547 55%,#B9741C 100%)", WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.7))" }) }}>3</div>
      <div style={txt(112, { top: 790 })}>TRABAJOS</div>
      <Rise t={t} at={0.5} y={912} h={70} style={{ color: GOLD }}>A LA VEZ</Rise>
      {chips.map(([h, ic], i) => {
        const p = ip(t, 0.9 + i * 0.25, 1.4 + i * 0.25);
        return (
          <div key={h} style={{ position: "absolute", left: 150 + i * 270, top: 1030, width: 240, height: 96, borderRadius: 48, background: "#141823", border: `2px solid ${GOLD}66`, opacity: p, translate: `0px ${(1 - p) * 40}px` }}>
            <div style={{ position: "absolute", width: 240, top: 22, textAlign: "center", fontFamily: "BC6", fontStyle: "italic", fontSize: 46, color: "#fff" }}>{ic} {h}</div>
          </div>
        );
      })}
      <Fade t={t} at={2.6} style={{ left: 0, top: 1170, width: 1080 }}>
        <div style={txt(44, { position: "relative", fontFamily: "BC6", color: "rgba(255,255,255,0.85)" })}>…PARA QUE ÉL CORRIERA EN KARTS</div>
      </Fade>
      <Kart x={interpolate(t, [2.6, 6], [-120, 1200], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} y={1330} w={110} rot={90} o={ip(t, 2.6, 3)} />
    </AbsoluteFill>
  );
};

const Polaroid: React.FC<{ t: number }> = ({ t }) => {
  const p = ip(t, 0, 0.9);
  const ky = interpolate(t, [0, 7], [560, 330]);
  return (
    <AbsoluteFill>
      <Glow x={540} y={760} r={600} c="#4b7bff" a={0.16} />
      <div style={{ position: "absolute", left: 230, top: 330, width: 620, height: 720, background: CREAM, borderRadius: 14, rotate: `${interpolate(p, [0, 1], [8, -3])}deg`, opacity: p, translate: `0px ${(1 - p) * 80}px`, boxShadow: "0 30px 60px rgba(0,0,0,0.6)" }}>
        <div style={{ position: "absolute", left: 30, top: 30, width: 560, height: 540, overflow: "hidden", borderRadius: 6, background: "#2a2b2f", filter: "sepia(0.55) contrast(0.95)" }}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (<div key={i} style={{ position: "absolute", left: 0, top: i * 80 - 60 + ((t * 120) % 80), width: 26, height: 40, background: i % 2 ? "#c33" : "#eee" }} />))}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (<div key={"d" + i} style={{ position: "absolute", left: 272, top: i * 80 - 60 + ((t * 120) % 80), width: 10, height: 40, background: "rgba(255,255,255,0.35)" }} />))}
          <Kart x={170} y={ky + 140} w={130} />
        </div>
        <div style={{ position: "absolute", left: 0, top: 600, width: 620, textAlign: "center", fontFamily: "Hand", fontSize: 64, color: "#2b2b33", rotate: "-2deg" }}>Inglaterra · 8 años</div>
      </div>
      <Rise t={t} at={0.6} y={1110} h={92}>
        <span>EMPEZÓ CON </span><span style={{ color: GOLD }}>8 AÑOS</span>
      </Rise>
      <Fade t={t} at={2.4} style={{ left: 0, top: 1235, width: 1080 }}>
        <div style={txt(42, { position: "relative", fontFamily: "BC6", color: "rgba(255,255,255,0.8)" })}>SU MECÁNICO: <span style={{ color: GOLD }}>SU PAPÁ</span></div>
      </Fade>
    </AbsoluteFill>
  );
};

const Person: React.FC<{ x: number; base: number; h: number; c: string }> = ({ x, base, h, c }) => {
  const head = h * 0.13;
  return (
    <svg style={{ position: "absolute", left: x - h * 0.3, top: base - h, overflow: "visible" }} width={h * 0.6} height={h}>
      <circle cx={h * 0.3} cy={head} r={head} fill={c} stroke="#FFCF87" strokeOpacity={0.55} strokeWidth={3} />
      <path d={`M ${h * 0.06} ${h} L ${h * 0.08} ${h * 0.42} Q ${h * 0.1} ${h * 0.29} ${h * 0.3} ${h * 0.28} Q ${h * 0.5} ${h * 0.29} ${h * 0.52} ${h * 0.42} L ${h * 0.54} ${h} Z`} fill={c} stroke="#FFCF87" strokeOpacity={0.55} strokeWidth={3} />
    </svg>
  );
};
const Awards: React.FC<{ t: number }> = ({ t }) => {
  const quote = "“Un día voy a correr para usted.”";
  const q0 = wt(2, "dijo") + 0.3;
  const n = Math.floor(ip(t, q0, q0 + 2.0, 0, quote.length, Easing.linear));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 140, top: 260, width: 800, height: 1100, background: "linear-gradient(180deg, rgba(255,215,140,0.0), rgba(255,215,140,0.16))", clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0 100%)", opacity: ip(t, 0, 0.8) }} />
      {[...Array(14)].map((_, i) => (<div key={i} style={{ position: "absolute", left: 420 + ((i * 53) % 240), top: 1100 - ((t * (20 + (i % 5) * 6) + i * 70) % 700), width: 5, height: 5, borderRadius: 3, background: "#FFE2A3", opacity: 0.35 * ip(t, 0.3, 1.2) }} />))}
      <Fade t={t} at={0} style={{ left: 0, top: 300, width: 1080 }}>
        <div style={txt(44, { position: "relative", fontFamily: "BC6", color: GOLD, letterSpacing: 6 })}>LONDRES · 1995</div>
      </Fade>
      <div style={{ position: "absolute", left: 160, top: 1140, width: 760, height: 40, borderRadius: "50%", background: "rgba(255,215,140,0.18)" }} />
      <Fade t={t} at={0.2} d={0.9} dy={0}><Person x={640} base={1160} h={520} c="#1d222e" /></Fade>
      <Fade t={t} at={0.5} d={0.9} dy={0}><Person x={410} base={1160} h={300} c="#2c3346" /></Fade>
      <Fade t={t} at={0.9} style={{ left: 600, top: 1180 }}><div style={{ fontFamily: "BC6", fontStyle: "italic", fontSize: 30, color: "rgba(255,255,255,0.6)", width: 300, textAlign: "center", marginLeft: -110 }}>RON DENNIS<br />JEFE DE McLAREN</div></Fade>
      <Fade t={t} at={0.9} style={{ left: 330, top: 1180 }}><div style={{ fontFamily: "BC6", fontStyle: "italic", fontSize: 30, color: "rgba(255,255,255,0.6)", width: 160, textAlign: "center" }}>NIÑO<br />DE 10 AÑOS</div></Fade>
      <div style={{ position: "absolute", left: 120, top: 420, width: 840, minHeight: 200, borderRadius: 60, background: CREAM, opacity: ip(t, q0 - 0.5, q0), scale: ip(t, q0 - 0.5, q0, 0.92, 1), boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>
        <div style={{ padding: "40px 50px", fontFamily: "Hand", fontSize: 76, lineHeight: 1.05, color: "#1d1f27", textAlign: "center" }}>
          {quote.slice(0, n)}<span style={{ opacity: 0 }}>{quote.slice(n)}</span>
        </div>
        <div style={{ position: "absolute", left: 300, bottom: -40, width: 0, height: 0, borderLeft: "30px solid transparent", borderRight: "30px solid transparent", borderTop: `46px solid ${CREAM}` }} />
      </div>
    </AbsoluteFill>
  );
};

const Autograph: React.FC<{ t: number }> = ({ t }) => {
  const w0 = wt(3, "llámame");
  const w = ip(t, w0, w0 + 1.6, 0, 1, Easing.inOut(Easing.sin));
  const sig = ip(t, w0 + 1.6, w0 + 2.4, 0, 1, EIO);
  const z = interpolate(t, [0, 5], [1, 1.06]);
  return (
    <AbsoluteFill style={{ scale: z }}>
      <Glow x={540} y={800} r={650} c="#ffcf87" a={0.18} />
      <div style={{ position: "absolute", left: 140, top: 380, width: 800, height: 760, background: "linear-gradient(160deg,#f7efdc,#e8dcc0)", borderRadius: 18, rotate: "-4deg", boxShadow: "0 40px 80px rgba(0,0,0,0.6)", opacity: ip(t, 0, 0.7), translate: `0px ${(1 - ip(t, 0, 0.7)) * 60}px` }}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (<div key={i} style={{ position: "absolute", left: 50, right: 50, top: 150 + i * 72, height: 2, background: "rgba(70,90,160,0.22)" }} />))}
        <div style={{ position: "absolute", left: 90, top: 36, width: 2, height: 700, background: "rgba(220,60,60,0.3)" }} />
        <div style={{ position: "absolute", left: 120, top: 170, width: 620, clipPath: `inset(0 ${100 - w * 100}% 0 0)`, fontFamily: "Hand", fontSize: 112, lineHeight: 1.12, color: "#1f2a6b" }}>
          Llámame en<br />nueve años.
        </div>
        <svg style={{ position: "absolute", left: 330, top: 470 }} width={380} height={170}>
          <path d="M10 120 C 40 20, 70 20, 80 100 S 120 150, 150 70 S 190 30, 200 110 C 210 150, 250 60, 270 80 S 320 130, 370 60" fill="none" stroke="#1f2a6b" strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - sig} />
        </svg>
        <div style={{ position: "absolute", left: 440, top: 640, fontFamily: "Hand", fontSize: 46, color: "rgba(31,42,107,0.8)", opacity: ip(t, w0 + 2.2, w0 + 2.7) }}>— R. Dennis</div>
      </div>
    </AbsoluteFill>
  );
};

const Calendar: React.FC<{ t: number }> = ({ t }) => {
  const yrs = [1996, 1997, 1998, 1999, 2000, 2001, 2002, 2003, 2004];
  const f0 = wt(4, "fich") - 0.15;
  const stamp = ip(t, f0, f0 + 0.4, 0, 1, EIO);
  return (
    <AbsoluteFill>
      <Rise t={t} at={0} y={300} h={78}>
        <span>NO HICIERON FALTA </span><span style={{ color: GOLD }}>9</span>
      </Rise>
      {yrs.map((y, i) => {
        const col = i % 3, row = Math.floor(i / 3);
        const p = ip(t, 0.2 + i * 0.06, 0.6 + i * 0.06);
        const a3 = wt(4, "3");
        const done = i < 3 && t > a3 + i * 0.3;
        const dim = i >= 3 ? ip(t, f0, f0 + 0.6, 1, 0.25) : 1;
        return (
          <div key={y} style={{ position: "absolute", left: 150 + col * 270, top: 460 + row * 200, width: 240, height: 170, borderRadius: 30, background: done ? (i === 2 ? GOLD : "#2a3040") : "#141823", border: "2px solid rgba(255,255,255,0.12)", opacity: p * dim, translate: `0px ${(1 - p) * 30}px` }}>
            <div style={{ position: "absolute", width: 240, top: 52, textAlign: "center", fontFamily: "BC", fontStyle: "italic", fontSize: 64, color: done && i === 2 ? INK : "#fff" }}>{y}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 640, top: 600, opacity: stamp, scale: interpolate(stamp, [0, 1], [1.25, 1]), rotate: "-12deg" }}>
        <div style={{ border: `8px solid ${RED}`, borderRadius: 24, padding: "10px 30px", fontFamily: "BC", fontStyle: "italic", fontSize: 76, color: RED, background: "rgba(6,8,13,0.85)" }}>¡FICHADO!</div>
      </div>
      <Fade t={t} at={f0 + 0.3} style={{ left: 0, top: 1110, width: 1080 }}>
        <div style={txt(58, { position: "relative" })}>A LOS 13 AÑOS · <span style={{ color: GOLD }}>McLAREN</span></div>
      </Fade>
    </AbsoluteFill>
  );
};

const Laurel: React.FC<{ x: number; y: number; p: number }> = ({ x, y, p }) => (
  <svg style={{ position: "absolute", left: x - 50, top: y - 60, opacity: p, translate: `0px ${(1 - p) * 30}px` }} width={100} height={120} viewBox="0 0 100 120">
    <path d="M30 20 h40 v20 a20 20 0 0 1 -40 0 Z" fill={GOLD} />
    <path d="M30 26 h-12 a10 12 0 0 0 12 18 M70 26 h12 a10 12 0 0 1 -12 18" stroke={GOLD} strokeWidth={5} fill="none" />
    <rect x={45} y={58} width={10} height={22} fill={GOLD} />
    <rect x={30} y={80} width={40} height={12} rx={4} fill={GOLD} />
  </svg>
);
const Reveal: React.FC<{ t: number }> = ({ t }) => {
  const l0 = wt(5, "lewis"), s7 = wt(5, "7"), m0 = wt(5, "500");
  const money = Math.round(ip(t, m0 - 0.8, m0 + 1.4, 120, 500, Easing.out(Easing.cubic)));
  const name = "LEWIS HAMILTON";
  return (
    <AbsoluteFill>
      <Glow x={540} y={700} r={700} c={GOLD} a={ip(t, 0, 1.2, 0, 0.3)} />
      <Fade t={t} at={0} style={{ left: 0, top: 300, width: 1080 }}>
        <div style={txt(44, { position: "relative", fontFamily: "BC6", color: "rgba(255,255,255,0.75)", letterSpacing: 4 })}>ESE NIÑO ERA</div>
      </Fade>
      <div style={{ position: "absolute", top: 370, left: 0, width: 1080, textAlign: "center", fontFamily: "Serif", fontStyle: "italic", fontWeight: 800, fontSize: 88, whiteSpace: "nowrap", color: GOLD, textShadow: "0 8px 30px rgba(0,0,0,0.6)" }}>
        {name.split("").map((c, i) => (
          <span key={i} style={{ display: "inline-block", opacity: ip(t, l0 + i * 0.04, l0 + 0.5 + i * 0.04), translate: `0px ${(1 - ip(t, l0 + i * 0.04, l0 + 0.5 + i * 0.04)) * 40}px` }}>{c === " " ? "\u00a0" : c}</span>
        ))}
      </div>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (<Laurel key={i} x={180 + i * 120} y={640} p={ip(t, s7 + i * 0.12, s7 + 0.4 + i * 0.12)} />))}
      <Fade t={t} at={s7 + 0.6} style={{ left: 0, top: 730, width: 1080 }}>
        <div style={txt(52, { position: "relative" })}>7 TÍTULOS MUNDIALES DE <span style={{ color: GOLD }}>F1</span></div>
      </Fade>
      <div style={{ position: "absolute", left: 90, top: 870, width: 900, height: 300, borderRadius: 60, background: "linear-gradient(180deg,#151a24,#0d1017)", border: `2px solid ${GOLD}55`, opacity: ip(t, m0 - 0.8, m0 - 0.3) }}>
        <div style={{ position: "absolute", width: 900, top: 40, textAlign: "center", fontFamily: "BC", fontStyle: "italic", fontSize: 140, color: "#fff" }}>
          +${money}<span style={{ fontSize: 80, color: GOLD }}> MILLONES</span>
        </div>
        <div style={{ position: "absolute", width: 900, top: 210, textAlign: "center", fontFamily: "BC6", fontStyle: "italic", fontSize: 34, color: "rgba(255,255,255,0.55)" }}>DE DÓLARES GANADOS EN F1 · ESTIMACIÓN</div>
      </div>
    </AbsoluteFill>
  );
};

const Ending: React.FC<{ t: number }> = ({ t }) => {
  const road = (t * 140) % 160;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 340, top: 0, width: 400, height: 1920, background: "linear-gradient(90deg,#0b0d12,#151821,#0b0d12)", opacity: 0.9 }} />
      {[...Array(14)].map((_, i) => (<div key={i} style={{ position: "absolute", left: 535, top: i * 160 - 160 + road, width: 10, height: 80, background: "rgba(255,255,255,0.18)" }} />))}
      <Glow x={540} y={1000} r={560} c={GOLD} a={0.28} />
      <Kart x={540} y={1180} w={170} />
      <Rise t={t} at={0} y={330} h={88}>TODO EMPEZÓ</Rise>
      <Rise t={t} at={0.35} y={440} h={88}><span style={{ color: GOLD }}>EN UN KART</span></Rise>
      <Fade t={t} at={wt(6, "¿quién") - 0.2} style={{ left: 120, top: 640, width: 840 }}>
        <div style={{ borderRadius: 50, background: CREAM, padding: "34px 40px", textAlign: "center", fontFamily: "BC", fontStyle: "italic", fontSize: 64, color: INK, lineHeight: 1.05, boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>
          ¿QUIÉN CREYÓ EN TI <span style={{ color: RED }}>PRIMERO?</span>
          <div style={{ fontFamily: "BC6", fontSize: 34, color: "#555", marginTop: 12 }}>💬 TE LEO EN LOS COMENTARIOS</div>
        </div>
      </Fade>
    </AbsoluteFill>
  );
};

const Outro: React.FC<{ t: number }> = ({ t }) => {
  const a = ip(t, 0.1, 0.8), b = ip(t, 0.4, 1.1), c = ip(t, 0.7, 1.2), d = ip(t, 1.0, 1.6);
  return (
    <AbsoluteFill>
      <Img src={staticFile("mo_white.png")} style={{ position: "absolute", left: 190, top: 300 + (1 - a) * 30, width: 700, opacity: a }} />
      <Img src={staticFile("mascot.png")} style={{ position: "absolute", left: 540 - 180, top: 640 + (1 - b) * 30, height: 560, opacity: b }} />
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

const SCENES = [Hook, Polaroid, Awards, Autograph, Calendar, Reveal, Ending, Outro];

const Captions: React.FC<{ t: number; si: number }> = ({ t, si }) => {
  if (si >= 7) return null;
  const s = S[si];
  if (!s || t < s.start - 0.05 || t > s.end + 0.3) return null;
  const ws = s.words;
  let k = ws.findIndex((w) => t < w.e);
  if (k < 0) k = ws.length - 1;
  const c0 = Math.floor(k / 4) * 4;
  const chunk = ws.slice(c0, c0 + 4);
  return (
    <div style={{ position: "absolute", left: 90, width: 900, top: 1385, textAlign: "center", fontFamily: "BC", fontStyle: "italic", fontSize: 50, lineHeight: 1.1, textShadow: "0 4px 14px rgba(0,0,0,0.9)" }}>
      {chunk.map((w, i) => (
        <span key={c0 + i} style={{ color: c0 + i === k ? GOLD : "#fff", marginRight: 14 }}>{w.w.toUpperCase()}</span>
      ))}
    </div>
  );
};

export const Story: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  let si = 0;
  for (let i = 0; i < SCENES.length; i++) if (t >= ST[i]) si = i;
  const layers: React.ReactNode[] = [];
  for (let i = Math.max(0, si - 1); i <= si; i++) {
    const Sc = SCENES[i];
    const lt = t - ST[i];
    const inP = i === 0 ? 1 : ip(t, ST[i], ST[i] + 0.5, 0, 1, EIO);
    const out = i < si ? ip(t, ST[si], ST[si] + 0.45, 1, 0, EIO) : 1;
    if (out <= 0) continue;
    layers.push(
      <AbsoluteFill key={i} style={{ opacity: Math.min(inP, out), translate: `0px ${i < si ? (1 - out) * -60 : (1 - inP) * 60}px`, filter: i < si && out < 1 ? `blur(${(1 - out) * 8}px)` : undefined }}>
        <Sc t={lt} />
      </AbsoluteFill>
    );
  }
  const capScene = S.findIndex((s, i) => t >= s.start - 0.05 && (i === S.length - 1 || t < S[i + 1].start - 0.05));
  return (
    <AbsoluteFill style={{ background: INK }}>
      <style>{fonts}</style>
      {[...Array(18)].map((_, i) => {
        const r = (i * 9301 + 49297) % 233280 / 233280, r2 = (i * 4271 + 1301) % 1000 / 1000;
        const y = 1920 - ((t * (18 + r * 22) + r2 * 1920) % 2100);
        return <div key={"b" + i} style={{ position: "absolute", left: r * 1080, top: y, width: 10 + r2 * 22, height: 10 + r2 * 22, borderRadius: "50%", background: GOLD, opacity: 0.06 + r * 0.08, filter: "blur(3px)" }} />;
      })}
      {layers}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.65) 100%)" }} />
      <Captions t={t} si={capScene} />
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 6, width: (1080 * t) / T.total, background: GOLD }} />
      <AbsoluteFill style={{ background: "#000", opacity: ip(t, T.total - 0.6, T.total) }} />
    </AbsoluteFill>
  );
};

export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: INK }}>
    <style>{fonts}</style>
    <Glow x={540} y={760} r={720} c={GOLD} a={0.38} />
    <div style={txt(84, { top: 300, fontFamily: "BC" })}>SU PAPÁ TUVO</div>
    <div style={{ ...txt(520, { top: 350, fontFamily: "Serif", fontWeight: 800, backgroundImage: "linear-gradient(180deg,#FFE2A3 0%,#FFB547 55%,#B9741C 100%)", WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.8))" }) }}>3</div>
    <div style={txt(130, { top: 850, textShadow: "0 10px 30px rgba(0,0,0,0.8)" })}>TRABAJOS</div>
    <div style={txt(56, { top: 1000, color: GOLD, fontFamily: "BC6" })}>PARA QUE ÉL CORRIERA EN KARTS</div>
    <div style={{ position: "absolute", left: 130, top: 1110, width: 470, height: 230, background: "linear-gradient(160deg,#f7efdc,#e8dcc0)", borderRadius: 14, rotate: "-6deg", boxShadow: "0 20px 50px rgba(0,0,0,0.7)" }}>
      <div style={{ position: "absolute", left: 30, top: 30, fontFamily: "Hand", fontSize: 72, lineHeight: 1.05, color: "#1f2a6b" }}>Llámame en<br />9 años.</div>
    </div>
    <Kart x={790} y={1380} w={200} rot={-12} />
    <div style={{ position: "absolute", left: 330, top: 1450, rotate: "-4deg", background: RED, borderRadius: 40, padding: "14px 28px", fontFamily: "BC", fontStyle: "italic", fontSize: 44, color: "#fff", border: "5px solid #fff" }}>HISTORIA REAL</div>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.6) 100%)" }} />
  </AbsoluteFill>
);
