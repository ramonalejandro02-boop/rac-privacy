import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import KIT from "./kit.json";
import { COVER, S, SCENES, W, norm, prog, serif, useT, IN, lerp, EXPO } from "./lib";
import { Cierre, Hook, R1, R2, R3 } from "./Scenes";
import { BLACK, BLUE, Bag, Crisp, GREEN, PAPER, RED, YEL } from "./parts";
const PILE2: [number, number, number][] = [[80, 420, -20], [160, 425, 15], [250, 418, -5], [300, 400, 30], [110, 380, 40], [200, 385, -30], [270, 360, 10], [140, 340, -12], [220, 330, 25], [90, 320, 5]];
const Pile = () => <g>{PILE2.map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y})`}><Crisp rot={r} s={0.85} /></g>)}</g>;

loadFont({ family: "Nunito", url: staticFile("fonts/Nunito.ttf"), weight: "200 1000" });
loadFont({ family: "JetBrains Mono", url: staticFile("fonts/JetBrainsMono.ttf"), weight: "100 800" });
loadFont({ family: "InstrumentSerif", url: staticFile("fonts/InstrumentSerif-Italic.ttf"), style: "italic" });

const FPS = 30;
const abs = (sid: string, local: number) => COVER + S[sid].start + local;

// ---------- sonidos (kit de earshot) ----------
type Take = { file: string; onset_s: number; peak_s: number; dur_s: number };
const ROLES = (KIT as unknown as { roles: Record<string, { align?: string; takes: Take[] } | null> }).roles;
const used: Record<string, number> = {};
const SFX: { at: number; file: string; vol: number; d: number }[] = [];
const fx = (role: string, tAbs: number, vol = 1) => {
  const r = ROLES[role]!; const k = (used[role] = (used[role] ?? -1) + 1);
  const tk = r.takes[k % r.takes.length];
  SFX.push({ at: Math.max(0, tAbs + 1 / FPS - (r.align === "peak" ? tk.peak_s : tk.onset_s)), file: tk.file, vol, d: tk.dur_s });
};
const sfx = (sid: string, role: string, local: number, vol = 1) => fx(role, abs(sid, local), vol);
sfx("hook", "land", 0.55); sfx("hook", "whoosh.short", W("hook", /^vacias$/) - 0.2, 0.7);
sfx("hook", "hit", W("hook", /^engano$/) - 0.02); sfx("hook", "snap", W("hook", /^aire$/, 1) - 0.05);
sfx("r1", "pop", W("r1", /^nitrogeno$/) - 0.2); sfx("r1", "tick", W("r1", /^ochenta$/) - 0.2, 0.6);
sfx("r1", "pop", W("r1", /^sabor$/) - 0.1); sfx("r1", "pop", W("r1", /^olor$/) - 0.1);
sfx("r2", "pop", W("r2", /^oxigeno$/) - 0.2); sfx("r2", "land.light", W("r2", /^rancio$/));
sfx("r2", "hit", W("r2", /^crujiente$/) - 0.05); sfx("r2", "whoosh.long", W("r2", /^sacan$/) - 0.3, 0.6);
sfx("r3", "land", W("r3", /^aprieta$/) + 0.3); sfx("r3", "pop", W("r3", /^empuja$/) - 0.05);
sfx("r3", "whoosh.long", W("r3", /^colchon$/) - 0.3, 0.6); sfx("r3", "pop", W("r3", /^migajas$/) - 0.3);
sfx("cierre", "hit", W("cierre", /^protegida$/) - 0.05); sfx("cierre", "whoosh.short", W("cierre", /^fabrica$/) - 0.2, 0.6);
for (const s of ["r1", "r2", "r3"]) fx("tock", abs(s, 0.1), 0.8);

// ---------- subtítulos: frases cortas, palabras clave en serif ----------
type Wd = { w: string; t: number; d: number; key: boolean };
const CHUNKS: { words: Wd[]; end: number }[] = [];
for (const s of SCENES) {
  const keys = (s.clave ?? []).map(norm); let g: Wd[] = [];
  s.words.forEach((w, i) => {
    const n = s.words[i + 1]; g.push({ ...w, key: keys.includes(norm(w.w)) });
    const chars = g.reduce((a, x) => a + x.w.length + 1, 0);
    if (!n || /[.,:;?!]$/.test(w.w) || chars > 24 || g.length >= 5 || n.t - (w.t + w.d) > 0.25) { CHUNKS.push({ words: g, end: n ? n.t : s.end }); g = []; }
  });
}
const Captions: React.FC = () => {
  const t = useT() - COVER;
  const c = CHUNKS.find((c) => t >= c.words[0].t - 0.08 && t < c.end - 0.02);
  if (!c) return null;
  return (
    <div style={{ position: "absolute", left: 90, right: 130, top: 290, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 18px",
      fontFamily: "Nunito", fontWeight: 800, fontSize: 64, lineHeight: 1.18, color: BLACK }}>
      {c.words.map((w, j) => {
        const p = prog(t, w.t - 0.05, 0.16);
        const st: React.CSSProperties = { opacity: lerp(p, 0.12, 1), filter: `blur(${(1 - p) * 6}px)`, translate: `0px ${(1 - p) * 10}px`, display: "inline-block" };
        return w.key
          ? <span key={j} style={{ ...st, ...serif, fontSize: 82, color: BLACK, padding: "0 14px 4px", lineHeight: 1.02, scale: `${lerp(p, 1.2, 1)}`, rotate: "-2deg",
              background: `linear-gradient(${YEL}, ${YEL}) 0 80% / ${prog(t, w.t - 0.05, 0.3) * 100}% 62% no-repeat` }}>{w.w.replace(/[.,:;]$/, "")}</span>
          : <span key={j} style={st}>{w.w.replace(/[.,:;]$/, "")}</span>;
      })}
    </div>
  );
};

// ---------- rastreador 01/02/03 ----------
const SLOTS: [string, string][] = [["r1", "Gas"], ["r2", "Oxígeno"], ["r3", "Almohada"]];
const Tracker: React.FC = () => {
  const t = useT();
  const tin = abs("r1", -0.05);
  if (t < tin) return null;
  const starts = SLOTS.map(([s]) => abs(s, 0.1));
  return (
    <div style={{ position: "absolute", left: 110, width: 840, top: 1420, opacity: prog(t, tin, 0.4), translate: `0px ${(1 - prog(t, tin, 0.6)) * 40}px` }}>
      <div style={{ display: "flex", gap: 14 }}>
        {SLOTS.map(([, lbl], i) => {
          const on = t >= starts[i]; const cur = on && (i === 2 || t < starts[i + 1]);
          const pop = prog(t, starts[i], 0.35, EXPO);
          return (
            <div key={i} style={{ flex: 1, display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", borderRadius: 16, background: cur ? YEL : "#fff",
              border: `5px solid ${on ? BLACK : "#CFC6B5"}`, boxShadow: on ? `7px 7px 0 ${BLACK}` : "none", scale: cur ? `${lerp(pop, 1.08, 1)}` : "1" }}>
              <div style={{ fontFamily: "JetBrains Mono", fontWeight: 800, fontSize: 28, color: "#fff", background: on ? BLACK : "#A39A8A", borderRadius: 10, padding: "2px 9px" }}>0{i + 1}</div>
              <div style={{ fontFamily: "Nunito", fontWeight: 900, fontSize: 30, color: on ? BLACK : "#7D7567", whiteSpace: "nowrap" }}>{on ? lbl : "🔒 ···"}</div>
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
        {SLOTS.map((_, i) => (
          <div key={i} style={{ flex: 1, height: 12, borderRadius: 6, background: "#DDD4C3", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${prog(t, starts[i], 0.7) * 100}%`, background: BLACK }} />
          </div>
        ))}
      </div>
    </div>
  );
};

// ---------- fondo vivo ----------
const Background: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(21,19,15,.05) 2px, transparent 2px), linear-gradient(90deg, rgba(21,19,15,.05) 2px, transparent 2px)", backgroundSize: "60px 60px" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: 0.22, mixBlendMode: "multiply" }}>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed={Math.floor(f / 2) % 50} /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width="1080" height="1920" filter="url(#grain)" />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(120,95,60,.18))" }} />
    </AbsoluteFill>
  );
};

/** cortina de color entre escenas */
const Wipe: React.FC<{ color: string }> = ({ color }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 7], [1920, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: IN });
  const b = interpolate(f, [8, 16], [0, -1920], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EXPO });
  return (
    <AbsoluteFill style={{ translate: `0px ${f < 8 ? a : b}px` }}>
      <AbsoluteFill style={{ background: color, borderTop: `12px solid ${BLACK}`, borderBottom: `12px solid ${BLACK}` }} />
    </AbsoluteFill>
  );
};

// ---------- portada (primer cuadro) ----------
const Cover: React.FC = () => {
  const t = useT();
  const o = prog(t, COVER - 0.03, 0.25, IN);
  if (o >= 1) return null;
  return (
    <AbsoluteFill style={{ background: PAPER, opacity: 1 - o }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(21,19,15,.05) 2px, transparent 2px), linear-gradient(90deg, rgba(21,19,15,.05) 2px, transparent 2px)", backgroundSize: "60px 60px" }} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 280, textAlign: "center" }}>
        <div style={{ fontFamily: "Nunito", fontWeight: 1000, fontSize: 108, lineHeight: 1, letterSpacing: -4, color: BLACK }}>¿POR QUÉ VIENE</div>
        <div style={{ display: "inline-block", marginTop: 22, ...serif, fontSize: 160, lineHeight: 0.95, color: BLACK, background: YEL, border: `7px solid ${BLACK}`, boxShadow: `12px 12px 0 ${BLACK}`, borderRadius: 22, padding: "0 34px 16px", whiteSpace: "nowrap", rotate: "-3deg" }}>medio vacía?</div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <g transform="translate(330 760) scale(1.15)"><Bag xray={0.85} id="cv"><Pile /></Bag></g>
        <path d="M790 830 h 34 v 270 h -34" stroke={RED} strokeWidth="11" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </AbsoluteFill>
  );
};

export const Reel: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  const sc: [string, React.FC][] = [["hook", Hook], ["r1", R1], ["r2", R2], ["r3", R3], ["cierre", Cierre]];
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Background />
      {sc.map(([id, C], i) => {
        const from = Math.round(abs(id, 0) * FPS);
        const to = i === sc.length - 1 ? durationInFrames : Math.round(abs(sc[i + 1][0], 0) * FPS);
        return <Sequence key={id} name={id} from={from} durationInFrames={to - from}><C /></Sequence>;
      })}
      {["r1", "r2", "r3", "cierre"].map((id, i) => (
        <Sequence key={`wp${id}`} name={`wipe-${id}`} from={Math.round(abs(id, 0) * FPS) - 8} durationInFrames={17}><Wipe color={[BLUE, RED, GREEN, YEL][i]} /></Sequence>
      ))}
      <Captions />
      <Tracker />
      <Cover />
      <Sequence name="voz" from={Math.round(COVER * FPS)}><Audio src={staticFile("voz.wav")} /></Sequence>
      {SFX.map((s, i) => (
        <Sequence key={`fx${i}`} name={`fx-${s.file}`} from={Math.round(s.at * FPS)} durationInFrames={Math.ceil(s.d * FPS) + 2}>
          <Audio src={staticFile(`sfx/${s.file}`)} volume={0.5 * s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
