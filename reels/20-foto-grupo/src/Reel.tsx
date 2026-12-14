// Montaje pop cómic: portada en el primer cuadro, luego viñetas con titular cinético y subtítulos.
import React from "react";
import { AbsoluteFill, useCurrentFrame, staticFile, delayRender, continueRender } from "remotion";
import { FPS, at, C, lin } from "./lib";
import { Portada, Hook, Caso, Pleito, Lados, Regla, Errar, Solucion, Pasos, Final, Cierre } from "./Scenes";
import { PopBg, Sticker, PopTitle, Captions } from "./UI";

const font = new FontFace("Brand", `url(${staticFile("Montserrat.woff2")}) format("woff2")`, { weight: "100 900" });
const h = delayRender("font");
font.load().then((f) => { document.fonts.add(f); continueRender(h); });

const S = (scene: string) => at(scene).t - 0.2;
// [inicio, escena, capítulo, titular, color de fondo]
const SCENES: [number, React.FC<{ t: number }>, number, string, string][] = [
  [0, Hook, 0, "Una foto en el grupo *de* *la* *colonia*", C.bg],
  [S("caso"), Caso, 0, "La noche del robo", C.bg],
  [S("pleito"), Pleito, 0, "Alertar o *acusar*", C.bg],
  [S("lados"), Lados, 0, "El daño *no* *se* *borra*", C.bg],
  [S("regla"), Regla, 1, "Lo que dice *la* *regla*", C.bg],
  [S("error"), Errar, 2, "Reenviar *sin* *verificar*", C.bg],
  [S("solucion"), Solucion, 3, "Lo *correcto*", C.bg],
  [S("pasos"), Pasos, 4, "Tres pasos que *funcionan*", C.bg],
  [S("final"), Final, 4, "Limpiar un nombre *tarda* *años*", C.bg],
  [S("cierre"), Cierre, -1, "", C.bg],
];
const COVER = 0.3; // segundos de portada al inicio

export const Reel: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let i = 0; for (let k = 0; k < SCENES.length; k++) if (t >= SCENES[k][0]) i = k;
  const [t0, Scene, ch, title, bg] = SCENES[i];
  const c0 = SCENES.find((x) => x[2] === ch)![0];
  const fade = Math.max(0, Math.min(1, (t - (at("cierre").end + 2.4)) / 0.6));
  const cover = 1 - lin(t, COVER, COVER + 0.2);
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      <PopBg t={t} col={bg} />
      {ch >= 0 && <Sticker ch={ch} t={t} c0={Math.max(c0, COVER)} logo={staticFile("conafeph-logo.png")} />}
      {ch >= 0 && <PopTitle key={title} text={title} t={t} t0={Math.max(t0, COVER) + 0.05} />}
      <Scene t={t} />
      {ch >= 0 && <Captions t={t} />}
      {cover > 0 && <AbsoluteFill style={{ opacity: cover }}><Portada t={t} /></AbsoluteFill>}
      <AbsoluteFill style={{ background: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};
