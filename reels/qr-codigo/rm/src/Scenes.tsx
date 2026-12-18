import React from "react";
import { AbsoluteFill } from "remotion";
import { EXPO, IN, INOUT, W, dur, enterExit, lerp, prog, useSpring, useT } from "./lib";
import { AM, BG, Barcode, Brackets, CD, G, GoBoard, MASKS, MUTED, N, Probe, QR, QRCode, RD, WH, hash } from "./parts";

const MONO = "JetBrains Mono";
export const pill = (bg: string, fg = BG): React.CSSProperties => ({
  position: "absolute", display: "flex", alignItems: "center", gap: 12, padding: "12px 26px", borderRadius: 14,
  background: bg, color: fg, fontFamily: MONO, fontWeight: 800, fontSize: 36, whiteSpace: "nowrap",
  boxShadow: `0 0 0 3px ${BG}, 0 14px 40px rgba(0,0,0,.6)`,
});
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>{children}</svg>
);
/** entrada tipo escáner: se revela de arriba abajo con una línea láser; salida rápida */
const Scan: React.FC<{ t: number; end: number; children: React.ReactNode }> = ({ t, end, children }) => {
  const p = prog(t, 0, 0.45, INOUT), o = prog(t, end - 0.25, 0.23, IN);
  const y = lerp(p, 480, 1400);
  return (
    <AbsoluteFill style={{ opacity: 1 - o, filter: `blur(${o * 8}px)` }}>
      <AbsoluteFill style={{ clipPath: `inset(0px 0px ${1920 - y}px 0px)` }}>{children}</AbsoluteFill>
      {p < 1 && <div style={{ position: "absolute", left: 0, right: 0, top: y - 3, height: 6, background: G, boxShadow: `0 0 30px ${G}, 0 0 80px ${G}` }} />}
    </AbsoluteFill>
  );
};
const Tag: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => (
  <div style={{ ...pill("transparent", G), left: 110, top: 500, fontSize: 30, padding: "6px 16px", border: `3px solid ${G}`, boxShadow: "none",
    opacity: prog(t, 0.1, 0.3), translate: `${lerp(prog(t, 0.1, 0.6), -160, 0)}px 0px` }}>{children}</div>
);
// QR centrado
const QS = 520, QX = 540 - QS / 2, QY = 620;
const c = QS / N;

// ======================= GANCHO =======================
export const Hook: React.FC = () => {
  const t = useT(); const sp = useSpring();
  const V = { arr: W("hook", /^arrancarle$/), ter: W("hook", /^tercio$/), cel: W("hook", /^celular$/), ley: W("hook", /^leyendo$/), pos: W("hook", /^posible$/), fab: W("hook", /^fabrica$/), end: dur("hook") };
  const rip = prog(t, V.arr + 0.15, 0.9, EXPO);
  const fall = prog(t, V.cel, 1.4, IN);
  const lock = prog(t, V.ley - 0.35, 0.4, EXPO);
  const laser = t > V.cel - 0.2 && t < V.ley + 0.1 ? (Math.sin((t - V.cel) * 7) * 0.5 + 0.5) : -1;
  const ok = prog(t, V.ley + 0.15, 0.3);
  const fins = [[0, 0], [N - 7, 0], [0, N - 7]];
  return (
    <Scan t={t} end={V.end}>
      <Svg>
        <g transform={`translate(${QX} ${QY})`}>
          <QRCode id="hk" size={QS} reveal={prog(t, 0, 0.7)} tearOff={rip > 0 ? { dx: rip * 120 + fall * 200, dy: rip * 40 + fall * 900, rot: rip * 14 + fall * 30, op: 1 - fall } : null} />
          {laser >= 0 && <line x1={-40} x2={QS + 40} y1={laser * QS} y2={laser * QS} stroke={RD} strokeWidth="5" style={{ filter: `drop-shadow(0 0 12px ${RD})` }} />}
          {fins.map(([x, y], i) => (
            <rect key={i} x={x * c - lerp(lock, 60, 8)} y={y * c - lerp(lock, 60, 8)} width={7 * c + lerp(lock, 120, 16)} height={7 * c + lerp(lock, 120, 16)} rx={10}
              fill="none" stroke={G} strokeWidth="7" opacity={lock * (1 - prog(t, V.end - 0.6, 0.3))} />
          ))}
        </g>
        <Brackets x={QX - 70} y={QY - 70} w={QS + 140} h={QS + 140} color={WH} op={0.5 * prog(t, 0.2, 0.4)} />
      </Svg>
      <div style={{ ...pill(G), left: 250, top: 1250, fontSize: 40, ...enterExit(t, sp(V.ley + 0.15), V.ley + 0.15, V.fab - 0.3) }}>
        <span style={{ fontSize: 44 }}>✓</span> leído: InventosRac
      </div>
      <div style={{ ...pill(WH), left: 330, top: 1250, ...enterExit(t, sp(V.fab), V.fab) }}>🏭 una fábrica</div>
      <div style={{ ...pill(RD, "#fff"), left: 680, top: 1060, rotate: "8deg", ...enterExit(t, sp(V.ter), V.ter, V.cel) }}>¡RRRAC!</div>
      {ok > 0 && <div style={{ position: "absolute", inset: 0, background: G, opacity: 0.18 * (1 - prog(t, V.ley + 0.15, 0.35)) }} />}
    </Scan>
  );
};

// ======================= 01: origen =======================
export const C1: React.FC = () => {
  const t = useT(); const sp = useSpring();
  const V = { jap: W("c1", /^japon$/), mil: W("c1", /^mil$/), cua: W("c1", /^cuatro$/), den: W("c1", /^denso$/), esc: W("c1", /^escaneaban$/), caja: W("c1", /^caja$/),
    pero: W("c1", /^pero$/), vei: W("c1", /^veinte$/), car: W("c1", /^caracteres$/), cie: W("c1", /^cientos$/), go: W("c1", /^go$/), pie: W("c1", /^piedras$/), cuad: W("c1", /^cuadricula$/), end: dur("c1") };
  const yr = Math.round(lerp(prog(t, V.mil - 0.1, V.cua - V.mil + 0.3, INOUT), 1900, 1994));
  const s1 = 1 - prog(t, V.esc - 0.5, 0.3, IN); // fecha
  const s2 = prog(t, V.esc - 0.3, 0.4) * (1 - prog(t, V.pero - 0.1, 0.3, IN)); // cinta
  const s3 = prog(t, V.pero, 0.4) * (1 - prog(t, V.go - 0.4, 0.3, IN)); // capacidad
  const s4 = prog(t, V.go - 0.2, 0.5); // go
  const morph = prog(t, V.cuad - 0.2, 0.9, INOUT);
  const belt = (t - V.esc) * 260;
  const slotsN = Math.round(lerp(prog(t, V.cie - 0.2, 0.9, INOUT), 20, 300));
  return (
    <Scan t={t} end={V.end}>
      <Tag t={t}>01 · EL ORIGEN</Tag>
      {/* fecha */}
      <div style={{ position: "absolute", left: 0, width: 1080, top: 640, textAlign: "center", opacity: s1 }}>
        <div style={{ ...enterExit(t, sp(V.jap - 0.1), V.jap - 0.1), display: "inline-flex", alignItems: "center", gap: 20 }}>
          <svg width="150" height="100"><rect width="150" height="100" rx="8" fill="#fff" /><circle cx="75" cy="50" r="30" fill="#BC002D" /></svg>
          <span style={{ fontFamily: "Nunito", fontWeight: 1000, fontSize: 90, color: WH }}>JAPÓN</span>
        </div>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 230, color: G, lineHeight: 1.1, opacity: prog(t, V.mil - 0.2, 0.3), textShadow: `0 0 40px ${G}66` }}>{yr}</div>
        <div style={{ ...pill(WH), position: "relative", display: "inline-flex", ...enterExit(t, sp(V.den), V.den) }}>Denso Wave · piezas de auto</div>
      </div>
      {/* cinta de cajas con códigos de barras */}
      <div style={{ position: "absolute", inset: 0, opacity: s2 }}>
        <Svg>
          <rect x="60" y="1080" width="960" height="30" rx="15" fill="#1A221F" stroke="#2C3833" strokeWidth="4" />
          {[0, 1, 2, 3, 4].map((i) => {
            const x = ((i * 300 - belt) % 1500 + 1500) % 1500 - 260;
            const near = Math.abs(x + 130 - 540) < 90;
            return (
              <g key={i} transform={`translate(${x} 760)`}>
                <rect width="260" height="320" rx="10" fill="#B98A50" stroke="#6E4E26" strokeWidth="5" />
                <path d="M0 60 H 260" stroke="#6E4E26" strokeWidth="4" />
                {[0, 1, 2].map((k) => <g key={k} transform={`translate(${30 + (k % 2) * 110} ${90 + k * 70}) scale(.36)`}><Barcode w={220} h={110} seed={i * 3 + k} /></g>)}
                {near && <rect x="-6" y="-6" width="272" height="332" rx="12" fill="none" stroke={G} strokeWidth="6" />}
              </g>
            );
          })}
          <g transform="translate(540 600)">
            <path d="M-40 0 h 80 l -16 60 h -48 Z" fill="#2C3833" stroke={WH} strokeWidth="4" />
            <path d={`M0 60 L ${-120 + Math.sin(t * 9) * 40} 420 L ${120 + Math.sin(t * 9) * 40} 420 Z`} fill={RD} opacity=".22" />
            <line x1={-150} x2={150} y1={420} y2={420} stroke={RD} strokeWidth="6" style={{ filter: `drop-shadow(0 0 10px ${RD})` }} />
          </g>
        </Svg>
        <div style={{ ...pill(AM), left: 330, top: 1160, ...enterExit(t, sp(V.esc + 0.5), V.esc + 0.5) }}>decenas por caja 😩</div>
      </div>
      {/* capacidad: 20 → cientos */}
      <div style={{ position: "absolute", inset: 0, opacity: s3 }}>
        <Svg><g transform="translate(240 600) scale(1)"><Barcode w={600} h={170} seed={9} /></g></Svg>
        <div style={{ position: "absolute", left: 140, width: 800, top: 830, display: "flex", flexWrap: "wrap", gap: 6 }}>
          {Array.from({ length: slotsN }, (_, i) => {
            const on = i < 20 ? prog(t, V.vei - 0.4 + i * 0.03, 0.15) : prog(t, V.cie - 0.2 + (i / 300) * 0.8, 0.12);
            return <div key={i} style={{ width: i < 20 ? 34 : 14, height: i < 20 ? 46 : 18, borderRadius: 4, background: i < 20 ? AM : G, opacity: on }} />;
          })}
        </div>
        <div style={{ ...pill(AM), left: 140, top: 1250, ...enterExit(t, sp(V.car), V.car, V.cie - 0.2) }}>≈ 20 caracteres</div>
        <div style={{ ...pill(G), left: 140, top: 1250, ...enterExit(t, sp(V.cie + 0.3), V.cie + 0.3) }}>→ cientos</div>
      </div>
      {/* Go → QR */}
      <div style={{ position: "absolute", inset: 0, opacity: s4 }}>
        <Svg>
          <g opacity={1 - morph} transform={`translate(${290} ${640}) rotate(${(1 - prog(t, V.go - 0.2, 0.8)) * -10} 250 250)`}><GoBoard s={500} stones={prog(t, V.pie - 0.2, 1.2)} /></g>
          <g opacity={morph} transform={`translate(${QX} ${QY + 20})`}><QRCode id="c1" size={QS} reveal={morph} /></g>
        </Svg>
        <div style={{ ...pill(WH), left: 360, top: 1250, ...enterExit(t, sp(V.go), V.go) }}>⚫⚪ el juego Go</div>
      </div>
    </Scan>
  );
};

// ======================= 02: los 3 cuadros =======================
export const C2: React.FC = () => {
  const t = useT(); const sp = useSpring();
  const V = { esq: W("c2", /^esquinas$/), pro: W("c2", /^proporcion$/), u1: W("c2", /^uno$/, 0), u2: W("c2", /^uno$/, 1), tr: W("c2", /^tres$/, 1), u3: W("c2", /^uno$/, 2), u4: W("c2", /^uno$/, 3),
    rev: W("c2", /^reviso$/), per: W("c2", /^periodicos$/), rv: W("c2", /^revistas$/), emp: W("c2", /^empaques$/), nun: W("c2", /^nunca$/), cam: W("c2", /^camara$/), ins: W("c2", /^instante$/), lad: W("c2", /^lado$/), cab: W("c2", /^cabeza$/), end: dur("c2") };
  const hi = prog(t, V.esq - 0.4, 0.5);
  const zoom = prog(t, V.pro - 0.5, 0.7, INOUT) * (1 - prog(t, V.rev - 0.4, 0.5, INOUT));
  const s2 = prog(t, V.rev - 0.2, 0.4) * (1 - prog(t, V.cam - 0.5, 0.3, IN));
  const s3 = prog(t, V.cam - 0.3, 0.4);
  const runs = [[V.u1, 1, BG], [V.u2, 1, WH], [V.tr, 3, BG], [V.u3, 1, WH], [V.u4, 1, BG]] as [number, number, string][];
  const rot = lerp(prog(t, V.lad - 0.2, 0.5, INOUT), 0, 90) + lerp(prog(t, V.cab - 0.2, 0.5, INOUT), 0, 90);
  const lock = (a: number) => prog(t, a, 0.3, EXPO);
  // zoom al localizador superior izquierdo
  const Z = lerp(zoom, 1, 1.9), ox = QX + 3.5 * c, oy = QY + 3.5 * c;
  return (
    <Scan t={t} end={V.end}>
      <Tag t={t}>02 · LAS ESQUINAS</Tag>
      <AbsoluteFill style={{ opacity: 1 - Math.max(s2, s3) }}>
        <AbsoluteFill style={{ clipPath: `inset(${zoom * 380}px ${zoom * 140}px ${zoom * 740}px ${zoom * 140}px round ${zoom * 24}px)` }}>
        <AbsoluteFill style={{ scale: `${Z}`, transformOrigin: `${ox}px ${oy}px`, translate: `${zoom * (540 - ox)}px ${zoom * (760 - oy)}px` }}>
          <Svg>
            <g transform={`translate(${QX} ${QY})`}>
              <QRCode id="c2" size={QS} finderHi={hi} />
              {[[0, 0], [N - 7, 0], [0, N - 7]].map(([x, y], i) => (
                <rect key={i} x={x * c - 10} y={y * c - 10} width={7 * c + 20} height={7 * c + 20} rx={8} fill="none" stroke={G} strokeWidth={6 / Z}
                  opacity={prog(t, V.esq - 0.3 + i * 0.12, 0.25) * (1 - zoom)} />
              ))}
              <line x1={-30} x2={7 * c + 30} y1={3.5 * c} y2={3.5 * c} stroke={RD} strokeWidth={6 / Z} opacity={zoom} style={{ filter: `drop-shadow(0 0 6px ${RD})` }} />
            </g>
          </Svg>
        </AbsoluteFill>
        </AbsoluteFill>
        {/* barra de proporción */}
        <div style={{ position: "absolute", left: 150, width: 780, top: 1250, display: "flex", height: 70, opacity: zoom, border: `4px solid ${WH}`, borderRadius: 10, overflow: "hidden" }}>
          {runs.map(([a, w, col], i) => (
            <div key={i} style={{ flex: w, background: col === BG ? "#000" : WH, opacity: prog(t, a - 0.1, 0.2), position: "relative" }}>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 800, fontSize: 44, color: col === BG ? G : BG }}>{w}</div>
            </div>
          ))}
        </div>
      </AbsoluteFill>
      {/* buscando en impresos */}
      <AbsoluteFill style={{ opacity: s2 }}>
        {[["📰", "periódicos", V.per], ["📖", "revistas", V.rv], ["📦", "empaques", V.emp]].map(([ic, lb, a], i) => (
          <div key={i} style={{ position: "absolute", left: 130 + i * 290, top: 700, width: 240, height: 300, borderRadius: 20, background: "#121917", border: `3px solid #24302B`,
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, ...enterExit(t, sp(a as number), a as number) }}>
            <div style={{ fontSize: 110 }}>{ic}</div>
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: WH }}>{lb}</div>
            <div style={{ position: "absolute", right: -14, top: -14, ...pill(RD, "#fff"), padding: "4px 14px", fontSize: 34, ...enterExit(t, sp(V.nun + i * 0.12), V.nun + i * 0.12) }}>✕</div>
          </div>
        ))}
        <div style={{ ...pill(G), left: 230, top: 1110, ...enterExit(t, sp(V.nun + 0.4), V.nun + 0.4) }}>1:1:3:1:1 casi no existe</div>
      </AbsoluteFill>
      {/* cámara: encuentra el QR girado */}
      <AbsoluteFill style={{ opacity: s3 }}>
        <Svg>
          <g transform={`translate(540 860) rotate(${rot}) translate(${-QS / 2} ${-QS / 2})`}>
            <QRCode id="c2b" size={QS} />
            {[[0, 0], [N - 7, 0], [0, N - 7]].map(([x, y], i) => (
              <rect key={i} x={x * c - 8} y={y * c - 8} width={7 * c + 16} height={7 * c + 16} rx={8} fill="none" stroke={G} strokeWidth={7}
                opacity={Math.max(lock(V.ins - 0.2 + i * 0.07) * (1 - prog(t, V.lad - 0.25, 0.1)), lock(V.lad + 0.35 + i * 0.05) * (1 - prog(t, V.cab - 0.25, 0.1)), lock(V.cab + 0.35 + i * 0.05))} />
            ))}
          </g>
          <Brackets x={200} y={520} w={680} h={680} color={WH} op={0.6} />
        </Svg>
        <div style={{ ...pill(G), left: 320, top: 1250, ...enterExit(t, sp(V.ins), V.ins) }}>✓ al instante</div>
      </AbsoluteFill>
    </Scan>
  );
};

// ======================= 03: unos y ceros =======================
export const C3: React.FC = () => {
  const t = useT(); const sp = useSpring();
  const V = { cua: W("c3", /^cuadrito$/), si: W("c3", /^si$/), no: W("c3", /^no$/), uno: W("c3", /^uno$/), cero: W("c3", /^cero$/), enl: W("c3", /^enlace$/), con: W("c3", /^convierten$/),
    sol: W("c3", /^solo$/), sie: W("c3", /^siete$/), end: dur("c3") };
  const s1 = 1 - prog(t, V.enl - 0.3, 0.3, IN);
  const s2 = prog(t, V.enl - 0.1, 0.4) * (1 - prog(t, V.sol - 0.3, 0.3, IN));
  const s3 = prog(t, V.sol - 0.1, 0.4);
  const bits = prog(t, V.uno - 0.2, 0.6);
  // zoom 8x8 sobre el QR real
  const ZX = 9, ZY = 9, K = 8, cs = 88;
  const word = "Inventos";
  const bin = word.split("").map((ch) => ch.charCodeAt(0).toString(2).padStart(8, "0"));
  const grow = prog(t, V.sie - 0.6, 1.2, INOUT);
  const vN = Math.round(lerp(grow, 25, 177));
  const count = Math.round(lerp(prog(t, V.sie - 0.4, 1.0, INOUT), 0, 7089));
  return (
    <Scan t={t} end={V.end}>
      <Tag t={t}>03 · UNOS Y CEROS</Tag>
      <AbsoluteFill style={{ opacity: s1 }}>
        <Svg>
          {Array.from({ length: K * K }, (_, i) => {
            const x = i % K, y = Math.floor(i / K), on = QR.m[ZY + y][ZX + x] === 1;
            const p = prog(t, V.cua - 0.5 + hash(i) * 0.4, 0.25);
            const fx = 188 + x * cs, fy = 560 + y * cs;
            return (
              <g key={i} opacity={p}>
                <rect x={fx} y={fy} width={cs - 4} height={cs - 4} rx={6} fill={on ? "#000" : WH} stroke={on ? "#2C3833" : "none"} strokeWidth={2} />
                <text x={fx + cs / 2 - 2} y={fy + cs / 2 + 14} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={40} fill={on ? G : BG} opacity={bits}>{on ? 1 : 0}</text>
              </g>
            );
          })}
        </Svg>
        <div style={{ ...pill(WH), left: 200, top: 1290, ...enterExit(t, sp(V.si), V.si) }}>⬜ sí / no ⬛</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: s2 }}>
        <div style={{ position: "absolute", left: 120, width: 840, top: 600, display: "flex", flexDirection: "column", gap: 14 }}>
          {bin.map((b, i) => {
            const a = V.enl + 0.1 + i * 0.22;
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 26, opacity: prog(t, a, 0.2), translate: `${(1 - prog(t, a, 0.4)) * -60}px 0px` }}>
                <div style={{ width: 70, fontFamily: "Nunito", fontWeight: 1000, fontSize: 58, color: WH, textAlign: "center" }}>{word[i]}</div>
                <div style={{ fontFamily: MONO, fontSize: 40, color: MUTED }}>→</div>
                <div style={{ display: "flex", gap: 6 }}>
                  {b.split("").map((d, k) => (
                    <div key={k} style={{ width: 50, height: 50, borderRadius: 6, background: d === "1" ? "#000" : WH, border: `2px solid ${d === "1" ? "#2C3833" : WH}`,
                      fontFamily: MONO, fontWeight: 800, fontSize: 30, color: d === "1" ? G : BG, display: "flex", alignItems: "center", justifyContent: "center",
                      opacity: prog(t, V.con - 0.2 + i * 0.05 + k * 0.02, 0.15) * 0.75 + 0.25 }}>{d}</div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: s3 }}>
        <Svg>
          <g transform="translate(240 560)">
            <rect x="-20" y="-20" width="640" height="640" rx="14" fill={WH} />
            {/* textura fina: muchos módulos */}
            <rect x="0" y="0" width="600" height="600" fill="url(#fine)" opacity={grow} />
            <defs>
              <pattern id="fine" width={600 / 177 * 4} height={600 / 177 * 4} patternUnits="userSpaceOnUse">
                <rect width={600 / 177} height={600 / 177} fill={BG} /><rect x={600 / 177 * 2} y={600 / 177} width={600 / 177 * 2} height={600 / 177} fill={BG} />
                <rect x={600 / 177} y={600 / 177 * 3} width={600 / 177} height={600 / 177} fill={BG} /><rect x={600 / 177 * 3} y={0} width={600 / 177} height={600 / 177 * 2} fill={BG} />
              </pattern>
            </defs>
            <g opacity={1 - grow}><QRCode id="c3" size={600} /></g>
            {[[0, 0], [600 - 7 * 600 / vN, 0], [0, 600 - 7 * 600 / vN]].map(([x, y], i) => (
              <g key={i} transform={`translate(${x} ${y}) scale(${(7 * 600) / vN / 7})`} opacity={grow}>
                <rect width="7" height="7" fill={BG} /><rect x="1" y="1" width="5" height="5" fill={WH} /><rect x="2" y="2" width="3" height="3" fill={BG} />
              </g>
            ))}
          </g>
        </Svg>
        <div style={{ position: "absolute", left: 0, width: 1080, top: 1220, textAlign: "center", ...enterExit(t, sp(V.sie - 0.3), V.sie - 0.3) }}>
          <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 110, color: G, textShadow: `0 0 30px ${G}66` }}>{count.toLocaleString("es-MX")}</span>
          <span style={{ fontFamily: "Nunito", fontWeight: 900, fontSize: 46, color: WH }}> números</span>
        </div>
      </AbsoluteFill>
    </Scan>
  );
};

// ======================= 04: el truco =======================
export const C4: React.FC = () => {
  const t = useT(); const sp = useSpring();
  const V = { tru: W("c4", /^truco$/), sola: W("c4", /^sola$/), ext: W("c4", /^extra$/), mat: W("c4", /^matematicas$/), rec: W("c4", /^reconstruir$/), fal: W("c4", /^falta$/),
    dis: W("c4", /^discos$/), nav: W("c4", /^naves$/), niv: W("c4", /^nivel$/), tre: W("c4", /^treinta$/), fun: W("c4", /^funcionando$/), logo: W("c4", /^logo$/), cen: W("c4", /^centro$/), end: dur("c4") };
  const extra = prog(t, V.ext - 0.3, 0.8);
  const s1 = 1 - prog(t, V.dis - 0.4, 0.3, IN);
  const s2 = prog(t, V.dis - 0.2, 0.4) * (1 - prog(t, V.niv - 0.3, 0.3, IN));
  const s3 = prog(t, V.niv - 0.1, 0.4) * (1 - prog(t, V.logo - 0.5, 0.3, IN));
  const s4 = prog(t, V.logo - 0.3, 0.4);
  const ripped = t > V.rec - 0.6;
  const rebuild = prog(t, V.rec + 0.2, 1.4);
  const meter = prog(t, V.tre - 0.4, 1.0, INOUT);
  const formulas = ["g(x) = ∏ (x − αⁱ)", "r(x) = m(x)·x²⁸ mod g(x)", "α⁸ = α⁴+α³+α²+1", "s₁ = r(α¹)"];
  return (
    <Scan t={t} end={V.end}>
      <Tag t={t}>04 · EL TRUCO</Tag>
      <AbsoluteFill style={{ opacity: s1 }}>
        <Svg>
          <g transform={`translate(${QX} ${QY})`}>
            <QRCode id="c4" size={QS} hideTear={ripped && rebuild === 0} rebuild={rebuild}
              color={(x, y, on) => (on && extra > 0 && hash(y * N + x + 50) < 0.6 * extra && !(x < 8 && y < 8) && !(x > N - 9 && y < 8) && !(x < 8 && y > N - 9) ? AM : null)} />
          </g>
        </Svg>
        {formulas.map((f, i) => (
          <div key={i} style={{ position: "absolute", left: [110, 560, 140, 590][i], top: [560, 600, 1150, 1180][i], fontFamily: MONO, fontWeight: 800, fontSize: 30, color: AM,
            opacity: prog(t, V.mat - 0.3 + i * 0.12, 0.3) * (1 - prog(t, V.rec - 0.4, 0.3)) * 0.85, translate: `0px ${Math.sin(t * 2 + i) * 6}px`,
            background: "rgba(5,8,7,.8)", padding: "4px 10px", borderRadius: 8 }}>{f}</div>
        ))}
        <div style={{ ...pill(AM), left: 200, top: 1260, ...enterExit(t, sp(V.ext), V.ext, V.mat - 0.3) }}>+ datos de respaldo</div>
        <div style={{ ...pill(RD, "#fff"), left: 300, top: 1260, ...enterExit(t, sp(V.rec - 0.5), V.rec - 0.5, V.rec + 0.3) }}>falta un trozo…</div>
        <div style={{ ...pill(G), left: 300, top: 1260, ...enterExit(t, sp(V.fal), V.fal) }}>⟳ se reconstruye</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: s2 }}>
        <Svg>
          <g transform="translate(320 860)" style={enterExit(t, sp(V.dis), V.dis)}><CD r={180} rot={t * 120} /></g>
          <g transform="translate(780 880) scale(1.3)" style={enterExit(t, sp(V.nav), V.nav)}><g transform={`rotate(${Math.sin(t) * 6})`}><Probe /></g></g>
        </Svg>
        <div style={{ ...pill(WH), left: 180, top: 1130, fontSize: 32, ...enterExit(t, sp(V.dis + 0.2), V.dis + 0.2) }}>💿 CD</div>
        <div style={{ ...pill(WH), left: 640, top: 1130, fontSize: 32, ...enterExit(t, sp(V.nav + 0.2), V.nav + 0.2) }}>🛰️ naves</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: s3 }}>
        <div style={{ position: "absolute", left: 150, width: 780, top: 680 }}>
          {[["L", 7], ["M", 15], ["Q", 25], ["H", 30]].map(([lv, pc], i) => {
            const p = prog(t, V.niv + i * 0.15, 0.3) * (i === 3 ? 1 : 1);
            const w = (pc as number) / 30 * (i === 3 ? meter : prog(t, V.niv + i * 0.15, 0.5));
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 26, opacity: p }}>
                <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 48, color: i === 3 ? G : MUTED, width: 60 }}>{lv}</div>
                <div style={{ flex: 1, height: 52, borderRadius: 12, background: "#141B18", overflow: "hidden" }}>
                  <div style={{ width: `${w * 100}%`, height: "100%", borderRadius: 12, background: i === 3 ? G : "#3B4A44", boxShadow: i === 3 ? `0 0 30px ${G}` : "none" }} />
                </div>
                <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 44, color: i === 3 ? G : MUTED, width: 140, textAlign: "right" }}>{i === 3 ? Math.round(meter * 30) : pc}%</div>
              </div>
            );
          })}
        </div>
        <div style={{ ...pill(G), left: 250, top: 1180, ...enterExit(t, sp(V.fun), V.fun) }}>✓ y sigue funcionando</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: s4 }}>
        <Svg><g transform={`translate(${QX} ${QY})`}><QRCode id="c4b" size={QS} logo={prog(t, V.cen - 0.3, 0.5, EXPO)} /></g></Svg>
        <div style={{ ...pill(G), left: 320, top: 1250, ...enterExit(t, sp(V.cen + 0.2), V.cen + 0.2) }}>✓ se sigue leyendo</div>
      </AbsoluteFill>
    </Scan>
  );
};

// ======================= 05: máscaras =======================
export const C5: React.FC = () => {
  const t = useT(); const sp = useSpring();
  const V = { man: W("c5", /^manchas$/), cam: W("c5", /^camara$/), conf: W("c5", /^confundiria$/), och: W("c5", /^ocho$/), aje: W("c5", /^ajedrez$/), rep: W("c5", /^reparte$/), end: dur("c5") };
  const G0 = 16, cs = 34;
  const blob = (x: number, y: number) => (x - 6) ** 2 + (y - 7) ** 2 < 22 || (x - 11) ** 2 + (y - 10) ** 2 < 10;
  const apply = prog(t, V.aje - 0.1, 0.6);
  const s1 = 1 - prog(t, V.och - 0.4, 0.3, IN) + prog(t, V.aje - 0.4, 0.3);
  const s2 = prog(t, V.och - 0.2, 0.3) * (1 - prog(t, V.aje - 0.4, 0.3, IN));
  const cells = [];
  for (let y = 0; y < G0; y++) for (let x = 0; x < G0; x++) {
    const base = blob(x, y) || hash(y * G0 + x + 400) < 0.12;
    const m = MASKS[0](y, x);
    const on = apply > hash(y * G0 + x) ? base !== m : base;
    cells.push(<rect key={`${x}-${y}`} x={x * cs} y={y * cs} width={cs - 2} height={cs - 2} fill={on ? BG : WH} />);
  }
  return (
    <Scan t={t} end={V.end}>
      <Tag t={t}>05 · LA MÁSCARA</Tag>
      <AbsoluteFill style={{ opacity: Math.min(1, s1) }}>
        <Svg>
          <g transform={`translate(${540 - (G0 * cs) / 2} 600)`} style={enterExit(t, sp(0.1), 0.1)}>
            <rect x="-16" y="-16" width={G0 * cs + 30} height={G0 * cs + 30} rx="12" fill={WH} />{cells}
            <circle cx={6.5 * cs} cy={7.5 * cs} r={6 * cs} fill="none" stroke={RD} strokeWidth="8" strokeDasharray="20 14" opacity={prog(t, V.man, 0.3) * (1 - apply)} />
          </g>
        </Svg>
        <div style={{ ...pill(RD, "#fff"), left: 260, top: 1250, ...enterExit(t, sp(V.conf - 0.2), V.conf - 0.2, V.och - 0.4) }}>📷 ¿? se confunde</div>
        <div style={{ ...pill(G), left: 230, top: 1250, ...enterExit(t, sp(V.rep), V.rep) }}>✓ cuadritos repartidos</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: s2 }}>
        <Svg>
          {MASKS.map((f, k) => {
            const gx = 130 + (k % 4) * 210, gy = 640 + Math.floor(k / 4) * 260, n = 12, s = 15;
            const p = prog(t, V.och - 0.1 + k * 0.1, 0.25);
            const sel = k === 0 && t > V.aje - 0.8;
            return (
              <g key={k} transform={`translate(${gx} ${gy})`} opacity={p}>
                <rect x="-8" y="-8" width={n * s + 16} height={n * s + 16} rx="8" fill={WH} stroke={sel ? G : "none"} strokeWidth="8" />
                {Array.from({ length: n * n }, (_, i) => f(Math.floor(i / n), i % n) ? <rect key={i} x={(i % n) * s} y={Math.floor(i / n) * s} width={s} height={s} fill={BG} /> : null)}
                <text x={(n * s) / 2} y={n * s + 52} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={30} fill={sel ? G : MUTED}>{k}</text>
              </g>
            );
          })}
        </Svg>
        <div style={{ ...pill(WH), left: 330, top: 1240, ...enterExit(t, sp(V.och + 0.4), V.och + 0.4) }}>8 patrones</div>
      </AbsoluteFill>
    </Scan>
  );
};

// ======================= CIERRE =======================
export const Cierre: React.FC = () => {
  const t = useT(); const sp = useSpring();
  const V = { cob: W("cierre", /^cobrar$/), men: W("cierre", /^menus$/), bol: W("cierre", /^boletos$/), pag: W("cierre", /^pagos$/), mun: W("cierre", /^mundo$/), dib: W("cierre", /^dibujo$/),
    jue: W("cierre", /^juego$/), rom: W("cierre", /^rompas$/), mn: W("cierre", /^manana$/), end: dur("cierre") };
  const s1 = 1 - prog(t, V.men - 0.4, 0.3, IN);
  const s2 = prog(t, V.men - 0.2, 0.4) * (1 - prog(t, V.dib - 0.4, 0.3, IN));
  const s3 = prog(t, V.dib - 0.2, 0.4);
  const lift = prog(t, V.mn - 0.45, 0.6, INOUT);
  const dots = Array.from({ length: 26 }, (_, i) => {
    const a = hash(i + 11) * Math.PI * 2, r = Math.sqrt(hash(i + 31)) * 230;
    const p = prog(t, V.pag + 0.1 + hash(i + 5) * 0.8, 0.2);
    return <g key={i} transform={`translate(${540 + r * Math.cos(a)} ${860 + r * Math.sin(a) * 0.95}) scale(${p})`}><rect x="-12" y="-12" width="24" height="24" rx="4" fill={G} style={{ filter: `drop-shadow(0 0 8px ${G})` }} /></g>;
  });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: s1 }}>
        <div style={{ position: "absolute", left: 0, width: 1080, top: 700, textAlign: "center", ...enterExit(t, sp(V.cob - 0.3), V.cob - 0.3) }}>
          <div style={{ display: "inline-block", fontFamily: MONO, fontWeight: 800, fontSize: 220, color: G, textShadow: `0 0 50px ${G}88`, rotate: "-4deg" }}>$0</div>
          <div style={{ fontFamily: "Nunito", fontWeight: 900, fontSize: 54, color: WH }}>libre para todos</div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: s2 }}>
        <Svg>
          <circle cx="540" cy="860" r="260" fill="#0D1613" stroke="#24302B" strokeWidth="4" />
          <ellipse cx="540" cy="860" rx="120" ry="260" fill="none" stroke="#24302B" strokeWidth="3" /><path d="M280 860 H 800 M320 730 H 760 M320 990 H 760" stroke="#24302B" strokeWidth="3" />
          {dots}
        </Svg>
        {[["🍽️ menús", V.men, 120, 560], ["🎟️ boletos", V.bol, 700, 600], ["💳 pagos", V.pag, 380, 1170]].map(([lb, a, x, y], i) => (
          <div key={i} style={{ ...pill(WH), left: x as number, top: y as number, ...enterExit(t, sp(a as number), a as number) }}>{lb}</div>
        ))}
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: s3, translate: `0px ${-lift * 240}px`, scale: `${1 - lift * 0.3}` }}>
        <Svg>
          <g transform={`translate(${QX} ${QY + 20})`}>
            <QRCode id="ci" size={QS} reveal={prog(t, V.dib - 0.2, 0.6)} tearOff={t > V.rom - 0.2 ? { dx: prog(t, V.rom - 0.2, 0.8) * 140, dy: prog(t, V.rom - 0.2, 0.8) * 70, rot: prog(t, V.rom - 0.2, 0.8) * 16, op: 1 } : null} />
          </g>
        </Svg>
        <div style={{ ...pill(G), left: 360, top: 1240, ...enterExit(t, sp(V.rom + 0.3), V.rom + 0.3, V.mn - 0.4) }}>✓ y aún se lee</div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 1050, textAlign: "center", ...enterExit(t, sp(V.mn), V.mn) }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 120, color: G, lineHeight: 1, textShadow: `0 0 40px ${G}66` }}>mañana,</div>
        <div style={{ fontFamily: "Nunito", fontWeight: 900, fontSize: 46, color: WH, marginTop: 10 }}>otra cosa que ves todos los días</div>
      </div>
    </AbsoluteFill>
  );
};
