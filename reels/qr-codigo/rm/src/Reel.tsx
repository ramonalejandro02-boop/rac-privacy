import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import KIT from "./kit.json";
import { COVER, EXPO, IN, S, SCENES, W, lerp, norm, prog, useT } from "./lib";
import { Cierre, C1, C2, C3, C4, C5, Hook, pill } from "./Scenes";
import { BG, Brackets, G, MUTED, QRCode, RD, WH } from "./parts";

loadFont({ family: "Nunito", url: staticFile("fonts/Nunito.ttf"), weight: "200 1000" });
loadFont({ family: "JetBrains Mono", url: staticFile("fonts/JetBrainsMono.ttf"), weight: "100 800" });

const FPS = 30;
const abs = (sid: string, local: number) => COVER + S[sid].start + local;
const IDS = ["hook", "c1", "c2", "c3", "c4", "c5", "cierre"];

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
const sfx = (sid: string, role: string, w: RegExp | number, off = 0, vol = 1, nth = 0) => fx(role, abs(sid, (typeof w === "number" ? w : W(sid, w, nth)) + off), vol);
for (const id of IDS.slice(1)) fx("whoosh.short", abs(id, 0.05), 0.5);
sfx("hook", "snap", /^arrancarle$/, 0.15); sfx("hook", "whoosh.short", /^arrancarle$/, 0.2, 0.7); sfx("hook", "click.confirm", /^leyendo$/, 0.15);
sfx("c1", "tick", /^mil$/, -0.1, 0.5); sfx("c1", "land", /^cuatro$/, 0.2); sfx("c1", "pop", /^denso$/);
sfx("c1", "click", /^escaneaban$/, 0.4, 0.6); sfx("c1", "click", /^barras$/, 0, 0.6); sfx("c1", "pop", /^caracteres$/);
sfx("c1", "whoosh.long", /^cientos$/, -0.2, 0.5); sfx("c1", "pop", /^go$/); sfx("c1", "land.light", /^cuadricula$/, -0.1);
sfx("c2", "tick", /^esquinas$/, -0.3, 0.6);
for (const [w, n] of [[/^uno$/, 0], [/^uno$/, 1], [/^tres$/, 1], [/^uno$/, 2], [/^uno$/, 3]] as [RegExp, number][]) sfx("c2", "key", w, -0.1, 0.7, n);
sfx("c2", "pop", /^periodicos$/); sfx("c2", "pop", /^revistas$/); sfx("c2", "pop", /^empaques$/); sfx("c2", "tock", /^nunca$/);
sfx("c2", "click.confirm", /^instante$/, -0.15); sfx("c2", "whoosh.short", /^lado$/, -0.2, 0.5); sfx("c2", "whoosh.short", /^cabeza$/, -0.2, 0.5);
sfx("c3", "tick", /^cuadrito$/, -0.3, 0.5); sfx("c3", "text", /^enlace$/, 0.1, 0.6); sfx("c3", "text", /^convierten$/, 0, 0.5); sfx("c3", "whoosh.long", /^siete$/, -0.5, 0.5);
sfx("c4", "hit", /^truco$/); sfx("c4", "pop", /^extra$/); sfx("c4", "snap", /^reconstruir$/, -0.6); sfx("c4", "bell", /^falta$/, 0, 0.35);
sfx("c4", "pop", /^discos$/); sfx("c4", "pop", /^naves$/); sfx("c4", "land", /^treinta$/, 0.6); sfx("c4", "pop", /^centro$/, -0.3);
sfx("c5", "tock", /^manchas$/); sfx("c5", "tick", /^ocho$/, 0, 0.6); sfx("c5", "whoosh.short", /^ajedrez$/, -0.1, 0.6); sfx("c5", "click.confirm", /^reparte$/);
sfx("cierre", "hit", /^cobrar$/, -0.3); sfx("cierre", "pop", /^menus$/); sfx("cierre", "pop", /^boletos$/); sfx("cierre", "pop", /^pagos$/);
sfx("cierre", "snap", /^rompas$/, -0.2); sfx("cierre", "click.confirm", /^rompas$/, 0.3);

// ---------- subtítulos ----------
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
    <div style={{ position: "absolute", left: 90, right: 130, top: 290, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px 18px",
      fontFamily: "Nunito", fontWeight: 800, fontSize: 64, lineHeight: 1.18, color: WH, textShadow: "0 4px 24px rgba(0,0,0,.8)" }}>
      {c.words.map((w, j) => {
        const p = prog(t, w.t - 0.05, 0.16);
        const st: React.CSSProperties = { opacity: lerp(p, 0.12, 1), filter: `blur(${(1 - p) * 6}px)`, translate: `0px ${(1 - p) * 10}px`, display: "inline-block" };
        const txt = w.w.replace(/[.,:;]$/, "");
        if (!w.key) return <span key={j} style={st}>{txt}</span>;
        // palabra clave: "se decodifica" letra por letra en un bloque verde
        const shown = Math.round(prog(t, w.t - 0.05, 0.3) * txt.length);
        const glyph = "01#█▓";
        const out = txt.split("").map((ch, k) => (k < shown ? ch : glyph[(k + Math.floor(t * 30)) % glyph.length])).join("");
        return <span key={j} style={{ ...st, fontFamily: "JetBrains Mono", fontWeight: 800, fontSize: 66, color: BG, background: G, borderRadius: 8, padding: "2px 14px 6px", boxShadow: `0 0 30px ${G}66` }}>{out}</span>;
      })}
    </div>
  );
};

// ---------- progreso 01-05 como módulos de QR ----------
const SLOTS: [string, string][] = [["c1", "ORIGEN"], ["c2", "ESQUINAS"], ["c3", "BITS"], ["c4", "EL TRUCO"], ["c5", "MÁSCARA"]];
const Tracker: React.FC = () => {
  const t = useT();
  const tin = abs("c1", -0.05);
  if (t < tin) return null;
  const starts = SLOTS.map(([s]) => abs(s, 0.1));
  let cur = -1; starts.forEach((s, i) => { if (t >= s) cur = i; });
  if (t >= abs("cierre", 0)) cur = 5;
  return (
    <div style={{ position: "absolute", left: 110, width: 860, top: 1430, display: "flex", alignItems: "center", gap: 14, opacity: prog(t, tin, 0.4) }}>
      {SLOTS.map((_, i) => {
        const on = t >= starts[i]; const now = i === cur;
        const pop = prog(t, starts[i], 0.35, EXPO);
        return <div key={i} style={{ width: 62, height: 62, borderRadius: 10, background: on ? (now ? G : WH) : "transparent", border: `4px solid ${on ? (now ? G : WH) : "#2C3833"}`,
          boxShadow: now ? `0 0 26px ${G}` : "none", scale: now ? `${lerp(pop, 1.25, 1)}` : "1", fontFamily: "JetBrains Mono", fontWeight: 800, fontSize: 28,
          color: on ? BG : MUTED, display: "flex", alignItems: "center", justifyContent: "center" }}>0{i + 1}</div>;
      })}
      <div style={{ marginLeft: 14, fontFamily: "JetBrains Mono", fontWeight: 800, fontSize: 34, color: cur >= 5 ? G : WH, whiteSpace: "nowrap" }}>
        {cur >= 5 ? "✓ COMPLETO" : cur >= 0 ? SLOTS[cur][1] : ""}
      </div>
    </div>
  );
};

// ---------- fondo: rejilla de módulos que respira + barrido ----------
const Background: React.FC = () => {
  const t = useT();
  const sweep = ((t * 0.35) % 1) * 2400 - 240;
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(28,245,138,.06) 2px, transparent 2px), linear-gradient(90deg, rgba(28,245,138,.06) 2px, transparent 2px)", backgroundSize: "54px 54px",
        maskImage: "radial-gradient(ellipse at 50% 48%, #000 25%, transparent 72%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: sweep, height: 240, background: "linear-gradient(transparent, rgba(28,245,138,.06), transparent)" }} />
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,.18) 0px, rgba(0,0,0,.18) 2px, transparent 2px, transparent 5px)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 46%, transparent 45%, rgba(0,0,0,.75))" }} />
    </AbsoluteFill>
  );
};

/** fallo digital entre escenas */
const Glitch: React.FC = () => {
  const f = useCurrentFrame();
  const bars = Array.from({ length: 7 }, (_, i) => {
    const y = ((i * 397 + f * 211) % 1700) + 100; const h = 20 + ((i * 53 + f * 31) % 90);
    return <div key={i} style={{ position: "absolute", left: 0, right: 0, top: y, height: h, background: i % 3 === 0 ? G : i % 3 === 1 ? "rgba(255,59,92,.6)" : "rgba(242,245,243,.25)",
      translate: `${((i * 77 + f * 131) % 200) - 100}px 0px`, mixBlendMode: "screen", opacity: 0.55 }} />;
  });
  return <AbsoluteFill style={{ opacity: f < 2 ? 1 : 1 - (f - 2) / 6 }}>{bars}</AbsoluteFill>;
};

// ---------- portada ----------
const Cover: React.FC = () => {
  const t = useT();
  const o = prog(t, COVER - 0.03, 0.25, IN);
  if (o >= 1) return null;
  return (
    <AbsoluteFill style={{ background: BG, opacity: 1 - o }}>
      <div style={{ position: "absolute", left: 40, top: 640, width: 1000, height: 1000, borderRadius: "50%", background: `radial-gradient(closest-side, ${G}44, ${G}10 60%, transparent)` }} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 280, textAlign: "center" }}>
        <div style={{ fontFamily: "Nunito", fontWeight: 1000, fontSize: 100, lineHeight: 1, letterSpacing: -3, color: WH }}>ROTO… Y</div>
        <div style={{ display: "inline-block", marginTop: 20, fontFamily: "JetBrains Mono", fontWeight: 800, fontSize: 130, lineHeight: 1, color: BG, background: G, borderRadius: 18, padding: "8px 34px 14px", boxShadow: `0 0 60px ${G}88` }}>FUNCIONA</div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <g transform="translate(290 760)"><QRCode id="cv" size={500} tearOff={{ dx: 70, dy: 30, rot: 10, op: 1 }} /></g>
        <Brackets x={220} y={690} w={640} h={640} color={G} op={0.9} />
      </svg>
      <div style={{ ...pill(RD, "#fff"), left: 300, top: 1440 }}>¿cómo es posible?</div>
    </AbsoluteFill>
  );
};

export const Reel: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  const sc: [string, React.FC][] = [["hook", Hook], ["c1", C1], ["c2", C2], ["c3", C3], ["c4", C4], ["c5", C5], ["cierre", Cierre]];
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Background />
      {sc.map(([id, C], i) => {
        const from = Math.round(abs(id, 0) * FPS);
        const to = i === sc.length - 1 ? durationInFrames : Math.round(abs(sc[i + 1][0], 0) * FPS);
        return <Sequence key={id} name={id} from={from} durationInFrames={to - from}><C /></Sequence>;
      })}
      {IDS.slice(1).map((id) => <Sequence key={`gl${id}`} name={`glitch-${id}`} from={Math.round(abs(id, 0) * FPS) - 2} durationInFrames={8}><Glitch /></Sequence>)}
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
