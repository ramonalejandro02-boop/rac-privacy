import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, staticFile } from "remotion";
import KIT from "./kit.json";
import ONSETS from "./onsets.json";
import { COVER, EXPO, IN, INOUT, S, SCENES, TOTAL_VOICE, W, lerp, norm, prog, useT } from "./lib";

loadFont({ family: "Nunito", url: staticFile("fonts/Nunito.ttf"), weight: "200 1000" });
loadFont({ family: "JetBrains Mono", url: staticFile("fonts/JetBrainsMono.ttf"), weight: "100 800" });

const FPS = 30;
const INK = "#07090C", CREAM = "#FFF6E8", ORANGE = "#FF6A1A", CYAN = "#3EE0FF", GREEN = "#38E08A", RED = "#FF3B4A", YEL = "#FFD23F";
const MONO = "JetBrains Mono";
const w = (sid: string, rx: RegExp, nth = 0) => S[sid].start + W(sid, rx, nth);
const st = (sid: string) => S[sid].start;
const END = TOTAL_VOICE;

// ---------- golpes reales ----------
// el contacto visible llega ~2 cuadros (60 fps) antes que el sonido en el micrófono
const LAG = 0.033;
const ON = ONSETS as number[];
type Hit = { src: number; who: "A" | "B"; n: number };
const HSRC: Hit[] = ON.map((t, i) => ({ src: t - LAG, who: i % 2 ? "A" : "B", n: i + 1 }));
const COL = { A: ORANGE, B: CYAN } as const;

// ---------- montaje (tiempo de voz -> fuente) ----------
type Seg = { a: number; b: number; src: number; rate: number; push?: number };
const SEGS: Seg[] = [];
{
  const plan: [number, number][] = [ // [fin en voz, velocidad]
    [3.9, 1], [st("c1"), 0.3], [10.36, 1], [12.9, 0.4], [20.7, 1], [24.95, 0.35], [st("c3"), 1], [st("cierre"), 0.75], [END + 0.4, 0.41],
  ];
  let a = -COVER, src = 0;
  for (const [b, rate] of plan) {
    SEGS.push({ a, b, src, rate, push: rate < 1 ? 1 : 0 });
    src += (b - a) * rate; a = b;
  }
}
const toV = (src: number) => {
  for (const s of SEGS) { const v = s.a + (src - s.src) / s.rate; if (v >= s.a && v < s.b) return { v, slow: s.rate < 1 }; }
  return null;
};
const HITS = HSRC.map((h) => ({ ...h, ...toV(h.src)! })).filter((h) => h.v !== undefined);
const segAt = (v: number) => SEGS.find((s) => v >= s.a && v < s.b) ?? SEGS[SEGS.length - 1];
const srcAt = (v: number) => { const s = segAt(v); return s.src + (v - s.a) * s.rate; };

// punto de contacto (poste) a lo largo del plano, en px de 1080x1920
const PK: [number, number, number][] = [[0, 545, 1195], [4, 545, 1205], [8, 525, 1200], [12, 540, 1300], [16, 540, 1310], [20, 515, 1315], [24, 480, 1320], [28, 500, 1410], [33, 488, 1415]];
const hitPt = (src: number): [number, number] => {
  const xs = PK.map((p) => p[0]);
  return [interpolate(src, xs, PK.map((p) => p[1])), interpolate(src, xs, PK.map((p) => p[2]))];
};

// ---------- sonido ----------
type Take = { file: string; onset_s: number; peak_s: number; dur_s: number };
const ROLES = (KIT as unknown as { roles: Record<string, { align?: string; takes: Take[] } | null> }).roles;
const used: Record<string, number> = {};
const SFX: { at: number; file: string; vol: number; d: number }[] = [];
/** coloca el sonido para que su ataque (o pico) caiga exactamente en v */
const fx = (role: string, v: number, vol = 1) => {
  const r = ROLES[role]!; const k = (used[role] = (used[role] ?? -1) + 1);
  const tk = r.takes[k % r.takes.length];
  SFX.push({ at: COVER + v - (r.align === "peak" ? tk.peak_s : tk.onset_s), file: `sfx/${tk.file}`, vol, d: tk.dur_s });
};
// en cámara lenta el audio original se silencia: golpe real en el cuadro exacto del contacto + cuerpo grave
HITS.filter((h) => h.slow).forEach((h, i) => {
  SFX.push({ at: COVER + h.v - 0.005, file: `hits/h${i % 4}.wav`, vol: 0.6, d: 0.56 });
  fx("hit", h.v, 0.2);
});
for (const s of SEGS) if (s.rate < 1 && s.a > 0) fx("whoosh.short", s.a, 0.3);
fx("pop", w("c1", /^segundo$/) - 0.1, 0.5);
fx("pop", w("c1", /^ochenta$/), 0.6);
fx("pop", w("c2", /^movimiento$/), 0.45); fx("pop", w("c2", /^arrancarlo$/), 0.45);
fx("tock", w("c2", /^atorado$/), 0.5);
fx("pop", w("c3", /^seguridad$/) - 0.05, 0.45);
fx("click.confirm", w("cierre", /^maquina$/) - 0.1, 0.5);

// ---------- helpers visuales ----------
const pill = (bg: string, fg = INK, fs = 44): React.CSSProperties => ({
  position: "absolute", display: "inline-flex", alignItems: "center", gap: 14, padding: "12px 28px", borderRadius: 14,
  background: bg, color: fg, fontFamily: "Nunito", fontWeight: 1000, fontSize: fs, whiteSpace: "nowrap", boxShadow: "0 16px 36px rgba(0,0,0,.5)",
});
const pop = (v: number, a: number, b = 1e9): React.CSSProperties => {
  const p = prog(v, a, 0.45, EXPO), o = prog(v, b, 0.2, IN);
  return { opacity: Math.min(1, p * 2) * (1 - o), scale: `${lerp(p, 0.6, 1) * (1 - o * 0.1)}`, filter: `blur(${(1 - p) * 8 + o * 8}px)` };
};
const center = (top: number): React.CSSProperties => ({ left: 540, top, translate: "-50% 0" });
const last = (v: number) => { let h = null; for (const x of HITS) if (x.v <= v) h = x; return h; };
const envHit = (v: number, k = 9) => HITS.reduce((a, h) => a + (v >= h.v ? Math.exp(-(v - h.v) * k) * (h.slow ? 1.4 : 0.6) : 0), 0);
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- video ----------
const Footage: React.FC = () => {
  const v = useT() - COVER;
  const s = segAt(v);
  const [px, py] = hitPt(srcAt(v));
  const e = envHit(v);
  // en cámara lenta: acercamiento lento hacia el poste
  const push = s.rate < 1 ? prog(v, s.a, Math.min(1.2, s.b - s.a), INOUT) * (1 - prog(v, s.b - 0.25, 0.25)) : 0;
  const z = 1 + push * 0.16 + e * 0.025;
  const sh = Math.min(1, e) * 7;
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: `${px}px ${py}px`, scale: `${z}`, translate: `${Math.sin(v * 70) * sh}px ${Math.cos(v * 61) * sh}px`,
        filter: `contrast(${1.03 + e * 0.04}) saturate(0.96) brightness(${1 + e * 0.05})` }}>
        {SEGS.map((g, i) => {
          const from = Math.round((g.a + COVER) * FPS), dur = Math.round((g.b + COVER) * FPS) - from;
          const durS = dur / FPS;
          return (
            <Sequence key={i} from={from} durationInFrames={dur} name={`clip${i}x${g.rate}`}>
              <OffthreadVideo src={staticFile("clip.mp4")} trimBefore={Math.round(g.src * FPS)} playbackRate={g.rate}
                muted={g.rate !== 1} volume={(f) => 0.24 * Math.min(1, f / 3, (durS * FPS - f) / 3)} style={{ width: 1080, height: 1920 }} />
            </Sequence>
          );
        })}
      </AbsoluteFill>
      {/* barras de cine en cámara lenta */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 70 * push, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 70 * push, background: "#000" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 50%, rgba(0,0,0,.5) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,.15) 30%, rgba(0,0,0,0) 45%)" }} />
    </AbsoluteFill>
  );
};

// ---------- impacto: onda + polvo, en el punto de contacto ----------
const Impacts: React.FC<{ v: number }> = ({ v }) => {
  const els: React.ReactNode[] = [];
  for (const h of HITS) {
    const d = v - h.v;
    if (d < 0 || d > 0.9) continue;
    const [x, y] = hitPt(h.src);
    const s = segAt(h.v);
    const z = 1 + (s.rate < 1 ? 0.16 * prog(h.v, s.a, Math.min(1.2, s.b - s.a), INOUT) : 0);
    const c = COL[h.who];
    const p = prog(d, 0, h.slow ? 0.8 : 0.45, EXPO);
    for (let r = 0; r < 2; r++) {
      const pr = Math.max(0, prog(d, r * 0.07, h.slow ? 0.8 : 0.45, EXPO));
      els.push(<circle key={`${h.n}r${r}`} cx={x} cy={y} r={20 + pr * (h.slow ? 230 : 150) * z} fill="none" stroke={c} strokeWidth={(1 - pr) * 10 + 1} opacity={(1 - pr) * 0.9} />);
    }
    els.push(<circle key={`${h.n}f`} cx={x} cy={y} r={lerp(p, 26, 60)} fill={CREAM} opacity={(1 - prog(d, 0, 0.12)) * 0.85} />);
    const tt = d / (h.slow ? 2.2 : 1);
    for (let i = 0; i < (h.slow ? 16 : 9); i++) {
      const ang = Math.PI * (0.1 + rnd(h.n * 31 + i) * 0.8) * -1 + (h.who === "A" ? 0.35 : -0.35);
      const sp = 260 + rnd(h.n * 7 + i) * 520;
      const px = x + Math.cos(ang) * sp * tt, py = y + Math.sin(ang) * sp * tt + 900 * tt * tt;
      els.push(<circle key={`${h.n}p${i}`} cx={px} cy={py} r={2.5 + rnd(i * 3 + h.n) * 5} fill={i % 3 ? "#E9D8BC" : c} opacity={1 - prog(d, 0.15, h.slow ? 0.75 : 0.5)} />);
    }
  }
  return <svg width={1080} height={1920} style={{ position: "absolute" }}>{els}</svg>;
};

// ---------- secuenciador de ritmo (dos carriles A/B) ----------
const Sequencer: React.FC<{ v: number }> = ({ v }) => {
  const a0 = 3.3;
  if (v < a0) return null;
  const big = prog(v, w("c3", /^exactamente$/) - 0.2, 0.5) * (1 - prog(v, st("cierre") - 0.1, 0.4));
  const show = prog(v, a0, 0.4) * (1 - prog(v, 20.55, 0.2)) + prog(v, 24.9, 0.3) * (1 - prog(v, w("cierre", /^convierte$/), 0.3));
  if (show <= 0.01) return null;
  const X0 = 150, X1 = 930, PH = 540, SPAN = 2.4; // segundos visibles a cada lado
  const sx = (t: number) => PH + ((t - v) / SPAN) * (X1 - PH);
  const lane = (who: "A" | "B", y: number) => {
    const hs = HITS.filter((h) => h.who === who && Math.abs(h.v - v) < SPAN + 0.3);
    return (
      <g key={who}>
        <line x1={X0} x2={X1} y1={y} y2={y} stroke="rgba(255,255,255,.22)" strokeWidth={3} />
        <text x={X0 - 14} y={y + 12} fill={COL[who]} fontFamily={MONO} fontWeight={800} fontSize={34} textAnchor="end">{who}</text>
        {hs.map((h) => {
          const x = sx(h.v); if (x < X0 - 5 || x > X1 + 5) return null;
          const lit = v >= h.v ? Math.exp(-(v - h.v) * 4) : 0;
          return <rect key={h.n} x={x - 13} y={y - 26 - lit * 8} width={26} height={52 + lit * 16} rx={8} fill={COL[who]} opacity={v >= h.v ? 0.45 + lit * 0.55 : 0.9} style={{ filter: lit > 0.2 ? `drop-shadow(0 0 ${14 * lit}px ${COL[who]})` : undefined }} />;
        })}
      </g>
    );
  };
  const lh = last(v);
  return (
    <div style={{ position: "absolute", left: 0, top: 545, width: 1080, height: 190, opacity: show, transformOrigin: "540px 95px", scale: `${1 + big * 0.12}`, translate: `0 ${big * 40}px` }}>
      <svg width={1080} height={190} style={{ position: "absolute" }}>
        <rect x={X0 - 60} y={8} width={X1 - X0 + 80} height={172} rx={22} fill="rgba(7,9,12,.62)" stroke="rgba(255,255,255,.14)" strokeWidth={2} />
        {lane("A", 62)}
        {lane("B", 128)}
        <line x1={PH} x2={PH} y1={22} y2={168} stroke={CREAM} strokeWidth={4} />
        <path d={`M${PH - 12} 14 L${PH + 12} 14 L${PH} 30 Z`} fill={CREAM} />
      </svg>
      {lh && (
        <div style={{ position: "absolute", right: 120, top: -44, fontFamily: MONO, fontWeight: 800, fontSize: 30, color: CREAM, opacity: 0.9 }}>
          golpe <span style={{ color: COL[lh.who] }}>#{String(lh.n).padStart(2, "0")}</span>
        </div>
      )}
    </div>
  );
};

// ---------- gráficos por escena ----------
const Stopwatch: React.FC<{ v: number; at: number; out: number }> = ({ v, at, out }) => {
  const p = prog(v, at, 0.95, (x) => x);
  const R = 64, C = 2 * Math.PI * R;
  return (
    <div style={{ position: "absolute", ...center(800), display: "flex", alignItems: "center", gap: 22, ...pop(v, at - 0.15, out) }}>
      <svg width={160} height={160}>
        <circle cx={80} cy={80} r={R} fill="rgba(7,9,12,.7)" stroke="rgba(255,255,255,.25)" strokeWidth={10} />
        <circle cx={80} cy={80} r={R} fill="none" stroke={YEL} strokeWidth={10} strokeDasharray={`${p * C} ${C}`} transform="rotate(-90 80 80)" strokeLinecap="round" />
        <line x1={80} y1={80} x2={80 + Math.sin(p * Math.PI * 2) * 48} y2={80 - Math.cos(p * Math.PI * 2) * 48} stroke={CREAM} strokeWidth={6} strokeLinecap="round" />
      </svg>
      <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 84, color: CREAM, textShadow: "0 6px 20px rgba(0,0,0,.7)" }}>{(p * 0.9).toFixed(1)}<span style={{ fontSize: 44 }}> s</span></div>
    </div>
  );
};

const C1: React.FC<{ v: number }> = ({ v }) => {
  const sg = w("c1", /^segundo$/), su = w("c1", /^sube$/), ba = w("c1", /^baja$/), cu = w("c1", /^cuarenta$/), oc = w("c1", /^ochenta$/);
  const per = HITS.filter((h) => h.v >= oc - 0.2 && h.v < st("c2"));
  const beat = per.reduce((a, h) => a + (v >= h.v ? Math.exp(-(v - h.v) * 8) : 0), 0);
  const s4 = SEGS[3];
  return (
    <>
      <Stopwatch v={v} at={sg - 0.2} out={9.75} />
      {v >= s4.a && v < s4.b && (
        <>
          <div style={{ ...pill(ORANGE, INK, 48), left: 140, top: 820, ...pop(v, su - 0.15, s4.b - 0.15) }}>A ↑ sube</div>
          <div style={{ ...pill(CYAN, INK, 48), right: 140, top: 820, ...pop(v, ba - 0.35, s4.b - 0.15) }}>B ↓ baja</div>
        </>
      )}
      <div style={{ position: "absolute", left: 150, right: 150, top: 800, display: "flex", justifyContent: "space-between", ...pop(v, cu - 0.1, oc - 0.25) }}>
        <div style={{ ...pill("rgba(7,9,12,.75)", ORANGE, 46), position: "relative", border: `3px solid ${ORANGE}` }}>A ≈ 40/min</div>
        <div style={{ ...pill("rgba(7,9,12,.75)", CYAN, 46), position: "relative", border: `3px solid ${CYAN}` }}>B ≈ 40/min</div>
      </div>
      <div style={{ position: "absolute", ...center(780), textAlign: "center", ...pop(v, oc - 0.05) }}>
        <div style={{ fontFamily: "Nunito", fontWeight: 1000, fontSize: 170, lineHeight: 1, color: YEL, WebkitTextStroke: `8px ${INK}`, paintOrder: "stroke", scale: `${1 + beat * 0.06}` }}>
          {Math.round(lerp(prog(v, oc - 0.1, 0.6), 40, 85))}
        </div>
        <div style={{ ...pill(CREAM, INK, 40), position: "relative" }}>golpes por minuto juntos</div>
      </div>
    </>
  );
};

const C2: React.FC<{ v: number }> = ({ v }) => {
  const sg = w("c2", /^seguidos$/), mv = w("c2", /^movimiento$/), ar = w("c2", /^arrancarlo$/), sp = w("c2", /^sin$/), at = w("c2", /^atorado$/);
  const card = prog(v, 20.75, 0.4) * (1 - prog(v, 24.9, 0.25));
  const bar = (label: string, val: number, p: number, c: string, sub: string) => (
    <div style={{ marginBottom: 26 }}>
      <div style={{ fontFamily: "Nunito", fontWeight: 1000, fontSize: 40, color: CREAM, display: "flex", justifyContent: "space-between" }}>
        <span>{label}</span><span style={{ color: c, fontFamily: MONO, fontSize: 34 }}>{sub}</span>
      </div>
      <div style={{ height: 44, marginTop: 8, borderRadius: 12, background: "rgba(255,255,255,.12)", overflow: "hidden" }}>
        <div style={{ width: `${val * p * 100}%`, height: "100%", background: c, borderRadius: 12 }} />
      </div>
    </div>
  );
  return (
    <>
      <div style={{ ...pill(GREEN, INK, 48), ...center(800), ...pop(v, sg - 0.05, 20.6) }}>golpe tras golpe, sin parar</div>
      {card > 0.01 && (
        <div style={{ position: "absolute", left: 140, width: 800, top: 760, padding: "30px 36px 10px", borderRadius: 26, background: "rgba(7,9,12,.78)", border: "2px solid rgba(255,255,255,.15)",
          opacity: card, scale: `${lerp(card, 0.9, 1)}`, boxShadow: "0 30px 60px rgba(0,0,0,.5)" }}>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: YEL, marginBottom: 18 }}>FUERZA NECESARIA</div>
          {bar("seguir en movimiento", 0.45, prog(v, mv - 0.1, 0.7), GREEN, "menos")}
          {bar("arrancar desde quieto", 0.95, prog(v, ar - 0.1, 0.8), RED, "más")}
        </div>
      )}
      <div style={{ ...pill(GREEN, INK, 48), ...center(800), ...pop(v, sp - 0.05, at - 0.15) }}>✓ sin pausas</div>
      <div style={{ ...pill(RED, CREAM, 48), ...center(800), ...pop(v, at - 0.1, st("c3") - 0.1) }}>pausa = se atora ✕</div>
    </>
  );
};

const C3: React.FC<{ v: number }> = ({ v }) => {
  const sg = w("c3", /^seguridad$/), ex = w("c3", /^exactamente$/), co = w("c3", /^compas$/);
  return (
    <>
      <div style={{ ...pill(YEL, INK, 52), ...center(840), ...pop(v, sg - 0.1, ex - 0.25) }}>EL RITMO = SEGURIDAD</div>
      <div style={{ ...pill("rgba(7,9,12,.8)", CREAM, 44), border: "3px solid rgba(255,255,255,.3)", ...center(840), ...pop(v, ex + 0.6, co - 0.2) }}>
        <span style={{ color: ORANGE }}>A</span> y <span style={{ color: CYAN }}>B</span> nunca coinciden
      </div>
      <div style={{ ...pill(YEL, INK, 52), ...center(840), ...pop(v, co - 0.1, st("cierre") - 0.1) }}>MISMO COMPÁS</div>
    </>
  );
};

const Gear: React.FC<{ cx: number; cy: number; r: number; teeth: number; rot: number; c: string; label: string }> = ({ cx, cy, r, teeth, rot, c, label }) => {
  const pts: string[] = [];
  for (let i = 0; i < teeth * 4; i++) {
    const a = (i / (teeth * 4)) * Math.PI * 2 + rot;
    const rr = i % 4 < 2 ? r : r * 0.82;
    pts.push(`${cx + Math.cos(a) * rr},${cy + Math.sin(a) * rr}`);
  }
  return (
    <g>
      <polygon points={pts.join(" ")} fill={c} stroke={INK} strokeWidth={5} />
      <circle cx={cx} cy={cy} r={r * 0.42} fill={INK} />
      <text x={cx} y={cy + 22} fill={c} fontFamily={MONO} fontWeight={800} fontSize={60} textAnchor="middle">{label}</text>
    </g>
  );
};

const Cierre: React.FC<{ v: number }> = ({ v }) => {
  const he = w("cierre", /^herreros$/), ma = w("cierre", /^maquina$/), mn = w("cierre", /^manana$/), dp = w("cierre", /^dos$/);
  const g = prog(v, dp - 0.3, 0.5) * (1 - prog(v, mn + 0.3, 0.4));
  const rot = (v - dp) * 1.6;
  return (
    <>
      <div style={{ ...pill("rgba(7,9,12,.8)", CREAM, 46), border: `3px solid ${YEL}`, ...center(800), ...pop(v, he - 0.1, dp - 0.35) }}>
        herrero <span style={{ color: YEL }}>+</span> ayudante
      </div>
      {g > 0.01 && (
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: g }}>
          <g transform={`translate(0 ${lerp(g, 40, 0)})`}>
            <Gear cx={420} cy={720} r={130} teeth={10} rot={rot} c={ORANGE} label="A" />
            <Gear cx={652} cy={720} r={130} teeth={10} rot={-rot + Math.PI / 10} c={CYAN} label="B" />
          </g>
        </svg>
      )}
      <div style={{ ...pill(YEL, INK, 52), ...center(900), ...pop(v, ma - 0.1, mn + 0.3) }}>2 personas = 1 máquina</div>
    </>
  );
};

const Hook: React.FC<{ v: number }> = ({ v }) => {
  const tu = w("hook", /^turnos$/), ma = w("hook", /^mazos$/);
  return (
    <>
      <div style={{ position: "absolute", left: 140, right: 140, top: 820, display: "flex", justifyContent: "space-between", ...pop(v, ma - 0.05, 3.2) }}>
        <div style={{ ...pill(ORANGE, INK, 64), position: "relative" }}>A</div>
        <div style={{ ...pill(CYAN, INK, 64), position: "relative" }}>B</div>
      </div>
      <div style={{ ...pill(YEL, INK, 56), ...center(820), ...pop(v, tu - 0.15) }}>¿POR TURNOS?</div>
    </>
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
    if (!n || /[.,:;?!]$/.test(x.w) || chars > 22 || g.length >= 4 || n.t - (x.t + x.d) > 0.25) { CHUNKS.push({ words: g, end: n ? n.t : s.end }); g = []; }
  });
}
const Captions: React.FC<{ v: number }> = ({ v }) => {
  const c = CHUNKS.find((c) => v >= c.words[0].t - 0.08 && v < c.end - 0.02);
  if (!c) return null;
  const p = prog(v, c.words[0].t - 0.08, 0.25);
  return (
    <div style={{ position: "absolute", left: 120, right: 120, top: 300, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 18px", translate: `0 ${lerp(p, 20, 0)}px`, opacity: Math.min(1, p * 2) }}>
      {c.words.map((x, j) => {
        const on = v >= x.t - 0.04, q = prog(v, x.t - 0.04, 0.2);
        const base: React.CSSProperties = { fontFamily: "Nunito", fontWeight: 1000, fontSize: 72, lineHeight: 1.15, opacity: on ? 1 : 0.35, scale: `${lerp(q, 0.9, 1)}`,
          color: CREAM, WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke", textShadow: "0 6px 0 rgba(0,0,0,.55)" };
        if (x.key && on) return <span key={j} style={{ ...base, WebkitTextStroke: "0px", textShadow: "none", color: INK, background: YEL, borderRadius: 12, padding: "0 14px 4px", rotate: `${lerp(q, -6, -2)}deg` }}>{x.w.replace(/[.,:;?¿]/g, "")}</span>;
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
      <Img src={staticFile("img/cover.jpg")} style={{ width: 1080, height: 1920, filter: "contrast(1.04) saturate(0.96) brightness(.85)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.85) 0%, rgba(0,0,0,.35) 38%, rgba(0,0,0,0) 55%)" }} />
      <div style={{ position: "absolute", left: 120, right: 120, top: 300, textAlign: "center" }}>
        <div style={{ fontFamily: "Nunito", fontWeight: 1000, fontSize: 112, lineHeight: 1, color: CREAM, letterSpacing: -2 }}>DOS MAZOS,</div>
        <div style={{ display: "inline-block", marginTop: 18, fontFamily: "Nunito", fontWeight: 1000, fontSize: 112, lineHeight: 1, color: INK, background: YEL, borderRadius: 18, padding: "6px 30px 14px", rotate: "-2deg" }}>UN RITMO</div>
        <div style={{ marginTop: 34 }}><span style={{ ...pill(ORANGE, INK, 48), position: "relative" }}>¿por qué por turnos?</span></div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <circle cx={545} cy={1200} r={90} fill="none" stroke={YEL} strokeWidth={10} />
      </svg>
    </AbsoluteFill>
  );
};

const Graphics: React.FC = () => {
  const v = useT() - COVER;
  return (
    <AbsoluteFill>
      <Impacts v={v} />
      <Sequencer v={v} />
      {v < st("c1") && <Hook v={v} />}
      {v >= st("c1") && v < st("c2") && <C1 v={v} />}
      {v >= st("c2") && v < st("c3") && <C2 v={v} />}
      {v >= st("c3") && v < st("cierre") && <C3 v={v} />}
      {v >= st("cierre") && <Cierre v={v} />}
      <Captions v={v} />
    </AbsoluteFill>
  );
};

export const Reel: React.FC = () => (
  <AbsoluteFill style={{ background: INK }}>
    <Footage />
    <Graphics />
    <Cover />
    <Sequence name="voz" from={Math.round(COVER * FPS)}><Audio src={staticFile("voz.wav")} volume={0.7} /></Sequence>
    {SFX.map((s, i) => (
      <Sequence key={`fx${i}`} name={`fx-${s.file}`} from={Math.max(0, Math.round(s.at * FPS))} durationInFrames={Math.ceil(s.d * FPS) + 2}>
        <Audio src={staticFile(s.file)} volume={Math.min(1, s.vol) * 0.7} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
