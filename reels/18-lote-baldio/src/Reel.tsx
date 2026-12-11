// Montaje: plantilla fija (papel + encabezado + tarjeta + subtítulos); solo cambia el contenido.
import React from "react";
import { AbsoluteFill, useCurrentFrame, staticFile, delayRender, continueRender } from "remotion";
import { FPS, at, C } from "./lib";
import { Hook, Caso, Pleito, Lados, Regla, Errar, Solucion, Pasos, Final, Cierre, LOGO } from "./Scenes";
import { Paper, Header, Captions } from "./UI";

const font = new FontFace("Brand", `url(${staticFile("Montserrat.woff2")}) format("woff2")`, { weight: "100 900" });
const h = delayRender("font");
font.load().then((f) => { document.fonts.add(f); continueRender(h); });

const S = (scene: string) => at(scene).t - 0.25;
// [inicio, escena, capítulo, titular]
const SCENES: [number, React.FC<{ t: number }>, number, string][] = [
  [0, Hook, 0, "Un lote abandonado al lado de su casa"],
  [S("caso"), Caso, 0, "Monte, llantas y agua estancada"],
  [S("pleito"), Pleito, 0, "Quemarlo o esperar"],
  [S("lados"), Lados, 0, "Cada uno defiende algo"],
  [S("regla"), Regla, 1, "El lote es del dueño, y también su limpieza"],
  [S("error"), Errar, 2, "Quemar el monte"],
  [S("solucion"), Solucion, 3, "Avisar por escrito y limpiar en orden"],
  [S("pasos"), Pasos, 4, "Tres pasos que funcionan"],
  [S("final"), Final, 4, "Un lote limpio protege a toda la cuadra"],
  [S("cierre"), Cierre, -1, ""],
];

export const Reel: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let i = 0; for (let k = 0; k < SCENES.length; k++) if (t >= SCENES[k][0]) i = k;
  const [t0, Scene, ch, title] = SCENES[i];
  const c0 = SCENES.find((x) => x[2] === ch)![0];
  // el encabezado solo se anima cuando cambia de capítulo o de titular
  const fade = Math.max(0, Math.min(1, (t - (at("cierre").end + 2.6)) / 0.6));
  return (
    <AbsoluteFill style={{ background: C.paper, overflow: "hidden" }}>
      <Paper />
      {ch >= 0 && <Header ch={ch} title={title} t={t} t0={t0} c0={c0} logo={LOGO} />}
      <Scene t={t} />
      {ch >= 0 && <Captions t={t} />}
      <AbsoluteFill style={{ background: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};
