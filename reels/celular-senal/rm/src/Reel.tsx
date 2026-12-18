import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { lightLeak } from "@remotion/effects/light-leak";
import { AbsoluteFill, Sequence, Solid, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import KIT from "./kit.json";
import { AMBER, COVER, HOT, INK, S, SCENES, W, chip, norm, prog, serif, useT, IN, lerp, EXPO } from "./lib";
import { Cierre, Hook, R1, R2, R3 } from "./Scenes";
import { Phone } from "./parts";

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
sfx("hook", "whoosh.short", 0.0, 0.7); sfx("hook", "land.light", W("hook", /^calienta$/) + 0.2);
sfx("hook", "whoosh.short", W("hook", /^rayita$/) - 0.25); sfx("hook", "hit", W("hook", /^gritando$/));
sfx("r1", "pop", W("r1", /^antena$/) - 0.1); sfx("r1", "pop", W("r1", /^kilometros$/));
sfx("r1", "whoosh.long", W("r1", /^cerca$/) - 0.15, 0.6); sfx("r1", "pop", W("r1", /^susurrar$/));
sfx("r2", "whoosh.short", W("r2", /^volumen$/) - 0.1); sfx("r2", "tick", W("r2", /^cien$/) - 0.2, 0.6);
sfx("r2", "land", W("r2", /^cien$/) + 0.75); sfx("r2", "whoosh.long", W("r2", /^buscar$/) - 0.2, 0.6);
sfx("r3", "pop", W("r3", /^energia$/) - 0.1); sfx("r3", "pop", W("r3", /^senal$/));
sfx("r3", "land.light", W("r3", /^calor$/)); sfx("r3", "pop", W("r3", /^rapido$/) - 0.2);
sfx("cierre", "whoosh.short", 0.05); sfx("cierre", "hit", W("cierre", /^trabajando$/) + 0.3);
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
      fontFamily: "Nunito", fontWeight: 800, fontSize: 64, lineHeight: 1.18, color: "#F4F5F7", textShadow: "0 4px 24px rgba(0,0,0,.6)" }}>
      {c.words.map((w, j) => {
        const p = prog(t, w.t - 0.05, 0.16);
        const st: React.CSSProperties = { opacity: lerp(p, 0.12, 1), filter: `blur(${(1 - p) * 6}px)`, translate: `0px ${(1 - p) * 10}px`, display: "inline-block" };
        return w.key
          ? <span key={j} style={{ ...st, ...serif, fontSize: 80, color: AMBER, background: "rgba(255,197,61,.13)", border: "2px solid rgba(255,197,61,.55)", borderRadius: 12, padding: "0 14px 4px", lineHeight: 1.02, scale: `${lerp(p, 1.25, 1)}` }}>{w.w.replace(/[.,:;]$/, "")}</span>
          : <span key={j} style={st}>{w.w.replace(/[.,:;]$/, "")}</span>;
      })}
    </div>
  );
};

// ---------- rastreador 01/02/03 ----------
const SLOTS: [string, string][] = [["r1", "Susurra"], ["r2", "Grita"], ["r3", "Calor"]];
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
            <div key={i} style={{ flex: 1, display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", borderRadius: 20, background: "#141821",
              border: `3px solid ${cur ? AMBER : "rgba(255,255,255,.08)"}`, boxShadow: cur ? "0 0 30px rgba(255,197,61,.45)" : "none", scale: cur ? `${lerp(pop, 1.08, 1)}` : "1" }}>
              <div style={{ fontFamily: "JetBrains Mono", fontWeight: 800, fontSize: 28, color: INK, background: on ? (cur ? AMBER : "#F4F5F7") : "#9AA0AA", borderRadius: 10, padding: "2px 9px" }}>0{i + 1}</div>
              <div style={{ fontFamily: "Nunito", fontWeight: 900, fontSize: 30, color: on ? "#F4F5F7" : "#8B909A", whiteSpace: "nowrap" }}>{on ? lbl : "🔒 ···"}</div>
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
        {SLOTS.map((_, i) => (
          <div key={i} style={{ flex: 1, height: 12, borderRadius: 6, background: "#2A2E37", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${prog(t, starts[i], 0.7) * 100}%`, background: AMBER }} />
          </div>
        ))}
      </div>
    </div>
  );
};

// ---------- fondo vivo ----------
const Background: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: INK }}>
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,.08) 1.6px, transparent 1.8px)", backgroundSize: "36px 36px",
        backgroundPosition: `0px ${(t * 12) % 36}px`, maskImage: "radial-gradient(ellipse at 50% 48%, #000 30%, transparent 75%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 46%, transparent 45%, rgba(0,0,0,.7))" }} />
    </AbsoluteFill>
  );
};

const Leak: React.FC<{ seed: number; hue: number }> = ({ seed, hue }) => {
  const f = useCurrentFrame(); const { durationInFrames, width, height } = useVideoConfig();
  return <Solid width={width} height={height} style={{ opacity: 0.55 }} effects={[lightLeak({ seed, hueShift: hue, progress: interpolate(f, [0, durationInFrames - 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) })]} />;
};

// ---------- portada (primer cuadro) ----------
const Cover: React.FC = () => {
  const t = useT();
  const o = prog(t, COVER - 0.03, 0.25, IN);
  if (o >= 1) return null;
  return (
    <AbsoluteFill style={{ background: INK, opacity: 1 - o }}>
      <div style={{ position: "absolute", left: 40, top: 640, width: 1000, height: 1000, borderRadius: "50%", background: `radial-gradient(closest-side, ${HOT}77, ${HOT}18 60%, transparent)` }} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 290, textAlign: "center" }}>
        <div style={{ fontFamily: "Nunito", fontWeight: 900, fontSize: 104, lineHeight: 1, letterSpacing: -3, color: "#F4F5F7" }}>¿POR QUÉ SE</div>
        <div style={{ display: "inline-block", marginTop: 18, ...serif, fontSize: 170, lineHeight: 0.95, color: AMBER, background: "rgba(255,197,61,.13)", border: "4px solid rgba(255,197,61,.6)", borderRadius: 24, padding: "0 34px 16px", whiteSpace: "nowrap" }}>calienta?</div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <g transform="translate(390 760) scale(1.0)"><Phone bars={1} heat={0.9} batt={0.2} barGlow={1} /></g>
      </svg>
      <div style={{ ...chip(HOT, "#fff"), left: 285, top: 1420 }}>con 1 rayita de señal</div>
    </AbsoluteFill>
  );
};

export const Reel: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  const sc: [string, React.FC][] = [["hook", Hook], ["r1", R1], ["r2", R2], ["r3", R3], ["cierre", Cierre]];
  return (
    <AbsoluteFill style={{ background: INK }}>
      <Background />
      {sc.map(([id, C], i) => {
        const from = Math.round(abs(id, 0) * FPS);
        const to = i === sc.length - 1 ? durationInFrames : Math.round(abs(sc[i + 1][0], 0) * FPS);
        return <Sequence key={id} name={id} from={from} durationInFrames={to - from}><C /></Sequence>;
      })}
      {["r1", "r2", "r3", "cierre"].map((id, i) => (
        <Sequence key={`lk${id}`} name={`leak-${id}`} from={Math.round(abs(id, -0.25) * FPS)} durationInFrames={18}><Leak seed={i + 2} hue={[0, 200, 30, 60][i]} /></Sequence>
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
